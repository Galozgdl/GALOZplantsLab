-- Aplicar después de fichas-fotos-catalogo.sql, antes de activar el cliente JPEG.
-- No borra archivos ni abre acceso adicional a ningún rol.
begin;
alter table public.fotos_catalogo drop constraint fotos_catalogo_check;
alter table public.fotos_catalogo add constraint fotos_catalogo_check check (
  (origen = 'subida' and ruta ~ ('^' || planta || '/' || etapa || '/[a-f0-9-]{36}[.](webp|jpg)$'))
  or (origen = 'base' and ruta ~ ('^/img/plantas/' || planta || '-' || etapa || '-[1-9][0-9]*[.]webp$'))
);
alter policy galoz_fotos_storage_admin_subir on storage.objects
  with check (bucket_id = 'galoz-fotos-catalogo' and (select public.es_admin()) and
    name ~ '^[a-z0-9][-a-z0-9]{0,149}/(in-vitro|aclimatada|terminada)/[a-f0-9-]{36}[.](webp|jpg)$');
update storage.buckets
  set allowed_mime_types = array['image/webp','image/jpeg']
  where id = 'galoz-fotos-catalogo' and not public and file_size_limit = 2097152;
do $guard$ begin
  if not exists (select 1 from storage.buckets where id = 'galoz-fotos-catalogo'
      and not public and file_size_limit = 2097152
      and allowed_mime_types = array['image/webp','image/jpeg']) then
    raise exception 'El bucket de fotos no cumple la configuración esperada';
  end if;
end $guard$;
commit;
