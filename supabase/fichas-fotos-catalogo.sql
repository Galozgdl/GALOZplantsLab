-- Catálogo editable, sin reescribir inventario ni los recursos originales.
-- Requiere la versión segura de public.es_admin() del inventario.
begin;
create table public.fichas_catalogo (
  planta text primary key check (planta ~ '^[a-z0-9][-a-z0-9]{0,149}$'),
  nombre text not null check (char_length(btrim(nombre)) between 2 and 120),
  cientifico text not null default '' check (char_length(cientifico) <= 150),
  etiqueta text not null default '' check (char_length(etiqueta) <= 50),
  nueva boolean not null default true,
  revision integer not null default 1 check (revision >= 1)
);
create table public.fotos_catalogo (
  planta text not null check (planta ~ '^[a-z0-9][-a-z0-9]{0,149}$'),
  etapa text not null check (etapa in ('in-vitro','aclimatada','terminada')),
  ruta text primary key,
  origen text not null check (origen in ('subida','base')),
  oculta boolean not null default true,
  check (
    (origen = 'subida' and ruta ~ ('^' || planta || '/' || etapa || '/[a-f0-9-]{36}[.]webp$'))
    or
    (origen = 'base' and ruta ~ ('^/img/plantas/' || planta || '-' || etapa || '-[1-9][0-9]*[.]webp$'))
  )
);
alter table public.fichas_catalogo enable row level security;
alter table public.fotos_catalogo enable row level security;
revoke all on public.fichas_catalogo, public.fotos_catalogo from public, anon, authenticated;
grant select on public.fichas_catalogo, public.fotos_catalogo to anon, authenticated;
grant insert (planta,nombre,cientifico,etiqueta,nueva), update (nombre,cientifico,etiqueta,revision)
  on public.fichas_catalogo to authenticated;
grant insert (planta,etapa,ruta,origen,oculta), update (oculta) on public.fotos_catalogo to authenticated;
create policy galoz_fichas_lectura on public.fichas_catalogo for select to anon, authenticated using (true);
create policy galoz_fichas_alta on public.fichas_catalogo for insert to authenticated with check ((select public.es_admin()));
create policy galoz_fichas_editar on public.fichas_catalogo for update to authenticated
  using ((select public.es_admin())) with check ((select public.es_admin()));
-- Las fichas de excepción de las fotos originales son necesarias para ocultarlas.
create policy galoz_fotos_catalogo_visible on public.fotos_catalogo for select to anon, authenticated
  using (origen = 'base' or not oculta);
create policy galoz_fotos_admin_lectura on public.fotos_catalogo for select to authenticated
  using ((select public.es_admin()));
create policy galoz_fotos_alta on public.fotos_catalogo for insert to authenticated
  with check ((select public.es_admin()));
create policy galoz_fotos_editar on public.fotos_catalogo for update to authenticated
  using ((select public.es_admin())) with check ((select public.es_admin()));
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('galoz-fotos-catalogo','galoz-fotos-catalogo',false,2097152,array['image/webp']);
create policy galoz_fotos_storage_lectura on storage.objects for select to anon, authenticated
  using (bucket_id = 'galoz-fotos-catalogo' and exists (
    select 1 from public.fotos_catalogo f where f.ruta = storage.objects.name and f.origen = 'subida' and not f.oculta));
create policy galoz_fotos_storage_admin_lectura on storage.objects for select to authenticated
  using (bucket_id = 'galoz-fotos-catalogo' and (select public.es_admin()));
create policy galoz_fotos_storage_admin_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'galoz-fotos-catalogo' and (select public.es_admin()) and
    name ~ '^[a-z0-9][-a-z0-9]{0,149}/(in-vitro|aclimatada|terminada)/[a-f0-9-]{36}[.]webp$');
commit;
