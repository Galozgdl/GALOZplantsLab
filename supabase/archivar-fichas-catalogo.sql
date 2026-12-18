-- Aplicar antes de publicar el frontend que muestra Eliminar/Restaurar.
begin;
alter table public.fichas_catalogo add column if not exists archivada boolean not null default false;
grant insert (archivada), update (archivada) on public.fichas_catalogo to authenticated;
-- Se conservan las políticas de edición de es_admin() y las filas de precios/existencias.
-- Las fichas archivadas son marcadores públicos necesarios para retirar también las plantas base.
drop policy if exists galoz_fotos_storage_lectura on storage.objects;
create policy galoz_fotos_storage_lectura on storage.objects for select to anon, authenticated
  using (bucket_id = 'galoz-fotos-catalogo' and exists (
    select 1 from public.fotos_catalogo f where f.ruta = storage.objects.name and f.origen = 'subida' and not f.oculta
      and not exists (select 1 from public.fichas_catalogo p where p.planta = f.planta and p.archivada)));
commit;
