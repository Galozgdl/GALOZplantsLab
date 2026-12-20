-- Solo aplicar a una base desechable hasta verificar el contrato de Clip.
begin;
create schema if not exists galoz_cobros;
revoke all on schema galoz_cobros from public, anon, authenticated;
grant usage on schema galoz_cobros to service_role;
create table if not exists galoz_cobros.operadores (
  usuario uuid primary key
);
create table if not exists galoz_cobros.cotizaciones (
  id uuid primary key,
  operador uuid not null references galoz_cobros.operadores(usuario),
  solicitud jsonb not null,
  total int not null check (total > 0),
  estado text not null default 'reservada' check (estado in ('reservada','creando','enlace','pagada','cancelada','revision')),
  clip_id text unique,
  clip_url text,
  creada timestamptz not null default clock_timestamp()
);
create table if not exists galoz_cobros.partidas (
  cotizacion uuid not null references galoz_cobros.cotizaciones(id),
  lote uuid not null references public.inventario(id),
  unidades int not null check (unidades > 0),
  precio int not null check (precio > 0),
  primary key (cotizacion, lote)
);
alter table galoz_cobros.operadores enable row level security;
alter table galoz_cobros.cotizaciones enable row level security;
alter table galoz_cobros.partidas enable row level security;
grant select on galoz_cobros.operadores to service_role;
grant select, insert, update on galoz_cobros.cotizaciones to service_role;
grant select, insert, delete on galoz_cobros.partidas to service_role;

grant select on public.inventario, public.precios_catalogo, public.fichas_catalogo to service_role;
grant update on public.inventario to service_role;
grant update (precio_centavos) on public.precios_catalogo to service_role;
alter table public.inventario add column if not exists reservado_clip integer not null default 0
  check (reservado_clip >= 0 and reservado_clip <= cantidad);
create or replace function galoz_cobros.proteger_lote() returns trigger
language plpgsql set search_path = '' as $$
begin
  if TG_OP = 'INSERT' then
    if new.reservado_clip <> 0 then raise exception 'reserva_no_editable'; end if;
    return new;
  end if;
  if TG_OP = 'DELETE' then
    if old.reservado_clip <> 0 then raise exception 'lote_reservado'; end if;
    return old;
  end if;
  if new.reservado_clip <> old.reservado_clip and current_user not in ('service_role','postgres') then
    raise exception 'reserva_no_editable';
  end if;
  if old.reservado_clip > 0 and (new.planta, new.etapa, new.estado) is distinct from (old.planta, old.etapa, old.estado) then
    -- La venta que consume el último ejemplar actualiza solo el estado.
    if not (current_user in ('service_role','postgres') and (new.planta,new.etapa)=(old.planta,old.etapa)
      and new.cantidad=0 and new.reservado_clip=0 and new.estado='agotado') then
      raise exception 'lote_reservado';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists proteger_reservas_clip on public.inventario;
create trigger proteger_reservas_clip before insert or update or delete on public.inventario
  for each row execute function galoz_cobros.proteger_lote();

create or replace function public.galoz_reservar_clip(
  p_operador uuid, p_id uuid, p_items jsonb, p_entrega text, p_envio integer
) returns jsonb language plpgsql set search_path = '' as $$
declare
  pedido galoz_cobros.cotizaciones%rowtype;
  parte record;
  lote record;
  pendientes int;
  a_tomar int;
  precio int;
  v_total bigint;
  v_solicitud jsonb;
begin
  if not exists(select 1 from galoz_cobros.operadores where usuario=p_operador) then
    raise exception 'operador_no_autorizado';
  end if;
  if p_id is null or p_entrega is null or p_envio is null or p_entrega not in ('recoleccion','entrega_confirmada')
    or p_envio not between 0 and 99999999 or (p_entrega='recoleccion' and p_envio <> 0)
    or p_items is null or jsonb_typeof(p_items) <> 'array' then raise exception 'cotizacion_invalida'; end if;
  if jsonb_array_length(p_items) not between 1 and 25 or exists(
    select 1 from jsonb_to_recordset(p_items) as x(planta text, etapa text, cantidad int)
    where planta is null or planta !~ '^[a-z0-9][-a-z0-9]{0,149}$' or etapa is null
      or etapa not in ('in-vitro','aclimatada','terminada') or cantidad is null or cantidad not between 1 and 1000
  ) then raise exception 'partidas_invalidas'; end if;

  v_solicitud := jsonb_build_object('partidas',p_items,'entrega',p_entrega,'envio_centavos',p_envio);
  perform pg_advisory_xact_lock(hashtextextended(p_id::text, 901));
  select * into pedido from galoz_cobros.cotizaciones where id=p_id;
  if found then
    if pedido.operador <> p_operador or pedido.solicitud <> v_solicitud then raise exception 'revision_no_coincide'; end if;
    return jsonb_build_object('id',pedido.id,'total_centavos',pedido.total,'estado',pedido.estado);
  end if;
  v_total := p_envio;
  insert into galoz_cobros.cotizaciones(id,operador,solicitud,total) values (p_id,p_operador,v_solicitud,1);
  for parte in
    select planta,etapa,sum(cantidad)::int as cantidad
    from jsonb_to_recordset(p_items) as x(planta text,etapa text,cantidad int)
    group by planta,etapa order by planta collate "C",etapa collate "C"
  loop
    if exists(select 1 from public.fichas_catalogo where planta=parte.planta and archivada) then
      raise exception 'ficha_retirada';
    end if;
    select precio_centavos into precio from public.precios_catalogo
      where planta=parte.planta and etapa=parte.etapa for share;
    if precio is null then raise exception 'precio_pendiente'; end if;
    pendientes := parte.cantidad;
    for lote in select id,cantidad,reservado_clip from public.inventario
      where planta=parte.planta and etapa=parte.etapa and estado='disponible' and cantidad>reservado_clip
      order by id for update
    loop
      a_tomar := least(pendientes,lote.cantidad-lote.reservado_clip);
      if a_tomar > 0 then
        update public.inventario set reservado_clip=reservado_clip+a_tomar where id=lote.id;
        insert into galoz_cobros.partidas values(p_id,lote.id,a_tomar,precio);
        pendientes := pendientes-a_tomar;
      end if;
      exit when pendientes=0;
    end loop;
    if pendientes <> 0 then raise exception 'inventario_insuficiente'; end if;
    v_total := v_total + precio::bigint * parte.cantidad;
    if v_total > 999999999 then raise exception 'importe_fuera_de_rango'; end if;
  end loop;
  if v_total < 100 then raise exception 'importe_fuera_de_rango'; end if;
  update galoz_cobros.cotizaciones set total=v_total::int
    where id=p_id;
  return jsonb_build_object('id',p_id,'total_centavos',v_total,'estado','reservada');
end $$;

-- Exclusivamente para el backend que verificó la sesión y la operación con el proveedor.
create or replace function public.galoz_transicion_clip(
  p_id uuid, p_evento text, p_clip_id text default null, p_clip_url text default null,
  p_centavos integer default null, p_moneda text default null, p_operador uuid default null
) returns jsonb language plpgsql set search_path = '' as $$
declare
  c galoz_cobros.cotizaciones%rowtype;
  siguiente text;
  lote record;
begin
  select * into c from galoz_cobros.cotizaciones where id=p_id for update;
  if not found then raise exception 'cotizacion_no_encontrada'; end if;
  if p_evento in ('crear','cancelar_sin_enlace','consultar') and
    (p_operador is distinct from c.operador or not exists(select 1 from galoz_cobros.operadores where usuario=p_operador))
    then raise exception 'operador_no_autorizado'; end if;
  if p_evento='consultar' then
    return jsonb_build_object('id',c.id,'total_centavos',c.total,'estado',c.estado,'url',c.clip_url,'clip_id',c.clip_id);
  elsif p_evento='crear' and c.estado='reservada' then
    siguiente := 'creando';
  elsif p_evento='enlace' and c.estado='creando' and p_clip_id is not null and p_clip_url like 'https://%' then
    siguiente := 'enlace';
    c.clip_id := p_clip_id;
    c.clip_url := p_clip_url;
  elsif p_evento='revision' and c.estado='creando' then
    siguiente := 'revision';
    c.clip_id := coalesce(p_clip_id,c.clip_id); -- Conserva las unidades si la solicitud pudo haber llegado a Clip.
  elsif p_evento='cancelar_sin_enlace' and c.estado='reservada' then
    siguiente := 'cancelada';
    for lote in select r.lote,r.unidades from galoz_cobros.partidas r where r.cotizacion=p_id order by r.lote loop
      update public.inventario set reservado_clip=reservado_clip-lote.unidades where id=lote.lote;
    end loop;
    delete from galoz_cobros.partidas where cotizacion=p_id;
  elsif p_evento='cobro_verificado' and c.estado in ('enlace','pagada')
    and p_clip_id=c.clip_id and p_centavos=c.total and p_moneda='MXN' then
    siguiente := 'pagada';
    if c.estado <> 'pagada' then
      for lote in select r.lote,r.unidades from galoz_cobros.partidas r where r.cotizacion=p_id order by r.lote loop
        update public.inventario set cantidad=cantidad-lote.unidades, reservado_clip=reservado_clip-lote.unidades,
          estado=case when cantidad=lote.unidades then 'agotado' else estado end where id=lote.lote;
      end loop;
    end if;
  else
    raise exception 'transicion_no_permitida';
  end if;
  update galoz_cobros.cotizaciones set estado=siguiente,clip_id=c.clip_id,clip_url=c.clip_url where id=p_id;
  return jsonb_build_object('id',c.id,'total_centavos',c.total,'estado',siguiente,'url',c.clip_url);
end $$;

revoke all on function public.galoz_reservar_clip(uuid,uuid,jsonb,text,integer) from public,anon,authenticated;
revoke all on function public.galoz_transicion_clip(uuid,text,text,text,integer,text,uuid) from public,anon,authenticated;
grant execute on function public.galoz_reservar_clip(uuid,uuid,jsonb,text,integer) to service_role;
grant execute on function public.galoz_transicion_clip(uuid,text,text,text,integer,text,uuid) to service_role;
commit;
