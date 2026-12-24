\set ON_ERROR_STOP on
\ir orden-fotos-catalogo.sql
\ir orden-fotos-catalogo.sql
begin;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000002","email":"editor-prueba@example.test","app_metadata":{"provider":"google"},"amr":[{"method":"oauth"}]}',true);
insert into public.orden_fotos_catalogo(planta,etapa,orden) values ('prueba-orden','in-vitro',array['foto.jpg','ilustracion']);
do $$ declare n integer; begin
  update public.orden_fotos_catalogo set orden=array['ilustracion','foto.jpg'], revision=2 where planta='prueba-orden' and revision=1;
  get diagnostics n=row_count;
  if n<>1 then raise exception 'Editor no pudo ordenar'; end if;
  begin
    update public.orden_fotos_catalogo set orden=array['foto.jpg'] where planta='prueba-orden';
    raise exception 'Se permitió quitar ilustración';
  exception when check_violation then null; end;
  update public.orden_fotos_catalogo set orden=array['foto.jpg','ilustracion'] where planta='prueba-orden' and revision=1;
  get diagnostics n=row_count;
  if n<>0 then raise exception 'Revisión obsoleta pudo ordenar'; end if;
end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000003","email":"no-permitido@example.test","app_metadata":{"provider":"google"},"amr":[{"method":"oauth"}]}',true);
do $$ declare n integer; begin
  update public.orden_fotos_catalogo set orden=array['foto.jpg','ilustracion'] where planta='prueba-orden';
  get diagnostics n=row_count;
  if n<>0 then raise exception 'Externo pudo ordenar'; end if;
  begin
    insert into public.orden_fotos_catalogo(planta,etapa,orden) values ('no-permitido','in-vitro',array['ilustracion']);
    raise exception 'Externo insertó orden';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
set local role anon;
do $$ begin
  if not exists(select 1 from public.orden_fotos_catalogo where planta='prueba-orden' and revision=2) then raise exception 'No está disponible el orden público'; end if;
  if has_table_privilege('public.orden_fotos_catalogo','INSERT,UPDATE,DELETE') then raise exception 'Anon tiene permisos de escritura'; end if;
end $$;
rollback;
