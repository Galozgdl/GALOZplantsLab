-- GALOZ Plants Lab · esquema de Supabase
-- Corre este archivo en el SQL Editor de tu proyecto de Supabase.
-- El sitio funciona sin esto (usa src/data); al llenar estas tablas, las usa en su lugar.

create extension if not exists "pgcrypto";

create table if not exists productos (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  planta text not null,
  etapa text not null check (etapa in ('in-vitro','aclimatada','terminada')),
  fotos jsonb not null default '[]',
  sub text,
  nombre text not null,
  cientifico text,
  "desc" text,
  precio numeric(10,2) check (precio >= 0),          -- null = por definir
  precio_mayoreo numeric(10,2) check (precio_mayoreo >= 0),
  mayoreo_min int not null default 0,
  color text not null default '#5F6447',
  color2 text not null default '#B3B794',
  forma text not null default 'hoja',
  etiqueta text,
  luz text,
  riego text,
  img text,
  existencias int,
  activo boolean not null default true,
  orden int not null default 0
);

create table if not exists zonas (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  nombre text not null,
  centro jsonb not null,      -- [lat, lng]
  poligono jsonb not null,    -- [[lat, lng], ...]
  envio numeric(10,2) not null default 0,
  minimo numeric(10,2) not null default 0,
  dias text,
  color text not null default '#273720',
  orden int not null default 0
);

create table if not exists pedidos (
  id uuid primary key default gen_random_uuid(),
  folio text unique not null,
  creado timestamptz not null default now(),
  nombre text not null,
  telefono text not null,
  email text not null,
  zona_id uuid references zonas(id),
  direccion text,
  fecha date,
  notas text,
  subtotal numeric(10,2) not null,
  envio numeric(10,2) not null,
  total numeric(10,2) not null,
  estado text not null default 'nuevo'
);

create table if not exists pedido_items (
  pedido_id uuid references pedidos(id) on delete cascade,
  producto_id uuid references productos(id),
  cantidad int not null check (cantidad > 0),
  precio_unitario numeric(10,2),   -- null = precio por confirmar
  primary key (pedido_id, producto_id)
);

-- Lectura pública del catálogo; los pedidos solo entran por la función.
alter table productos enable row level security;
alter table zonas enable row level security;
alter table pedidos enable row level security;
alter table pedido_items enable row level security;

drop policy if exists "catalogo publico" on productos;
create policy "catalogo publico" on productos for select using (activo);
drop policy if exists "zonas publicas" on zonas;
create policy "zonas publicas" on zonas for select using (true);

-- Crea el pedido calculando los precios en el servidor (no confía en el navegador).
create or replace function crear_pedido(
  p_nombre text, p_telefono text, p_email text, p_zona uuid,
  p_direccion text, p_fecha date, p_notas text, p_items jsonb
) returns json
language plpgsql security definer set search_path = public as $$
declare
  v_zona zonas%rowtype;
  v_pedido uuid;
  v_folio text;
  v_subtotal numeric := 0;
  v_sin_precio int := 0;
  it jsonb;
  pr productos%rowtype;
  qty int;
  unit numeric;
begin
  if coalesce(trim(p_nombre), '') = '' then raise exception 'El nombre es requerido'; end if;
  if length(regexp_replace(coalesce(p_telefono, ''), '\D', '', 'g')) < 10 then raise exception 'Teléfono inválido'; end if;
  if p_email !~ '^\S+@\S+\.\S+$' then raise exception 'Correo no válido'; end if;
  if p_items is null or jsonb_array_length(p_items) = 0 then raise exception 'El pedido está vacío'; end if;

  select * into v_zona from zonas where id = p_zona;
  if not found then raise exception 'Zona inválida'; end if;

  v_folio := 'GZ-' || to_char(now() at time zone 'America/Mexico_City', 'YYMMDD') || '-' || upper(substr(md5(random()::text), 1, 4));
  insert into pedidos (folio, nombre, telefono, email, zona_id, direccion, fecha, notas, subtotal, envio, total)
  values (v_folio, trim(p_nombre), p_telefono, p_email, p_zona, p_direccion, p_fecha, p_notas, 0, v_zona.envio, 0)
  returning id into v_pedido;

  for it in select * from jsonb_array_elements(p_items) loop
    select * into pr from productos where id = (it->>'producto_id')::uuid and activo;
    if not found then raise exception 'Producto no disponible'; end if;
    qty := (it->>'cantidad')::int;
    if qty is null or qty <= 0 then raise exception 'Cantidad inválida'; end if;
    if pr.existencias is not null and qty > pr.existencias then
      raise exception 'Solo hay % disponibles de %', pr.existencias, pr.nombre;
    end if;
    unit := case when pr.precio is null then null
                 when pr.mayoreo_min > 0 and qty >= pr.mayoreo_min and pr.precio_mayoreo is not null then pr.precio_mayoreo
                 else pr.precio end;
    insert into pedido_items values (v_pedido, pr.id, qty, unit);
    if unit is null then v_sin_precio := v_sin_precio + 1; else v_subtotal := v_subtotal + unit * qty; end if;
  end loop;

  if v_sin_precio = 0 and v_subtotal < v_zona.minimo then raise exception 'El pedido mínimo para % es de $%', v_zona.nombre, v_zona.minimo; end if;

  update pedidos set subtotal = v_subtotal, total = v_subtotal + v_zona.envio where id = v_pedido;
  return json_build_object('folio', v_folio, 'total', v_subtotal + v_zona.envio);
end $$;

grant execute on function crear_pedido(text, text, text, uuid, text, date, text, jsonb) to anon;
