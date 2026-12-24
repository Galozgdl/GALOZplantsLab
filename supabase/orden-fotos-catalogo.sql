-- Aditivo: solo orden por planta y etapa. Conserva las fotos, inventario y permisos existentes.
-- Requiere public.es_admin() actual (titular/editor Google).
begin;
create table if not exists public.orden_fotos_catalogo (
  planta text not null check (planta ~ '^[a-z0-9][-a-z0-9]{0,149}$'),
  etapa text not null check (etapa in ('in-vitro','aclimatada','terminada')),
  orden text[] not null default array['ilustracion']::text[],
  revision integer not null default 1 check (revision >= 1),
  primary key (planta,etapa),
  check (cardinality(orden) between 1 and 500 and
    array_position(orden,'ilustracion') is not null and array_position(orden,null) is null)
);
alter table public.orden_fotos_catalogo enable row level security;
revoke all on public.orden_fotos_catalogo from public, anon, authenticated;
grant select on public.orden_fotos_catalogo to anon, authenticated;
grant insert (planta,etapa,orden), update (orden,revision) on public.orden_fotos_catalogo to authenticated;
drop policy if exists galoz_orden_fotos_lectura on public.orden_fotos_catalogo;
create policy galoz_orden_fotos_lectura on public.orden_fotos_catalogo for select to anon, authenticated using (true);
drop policy if exists galoz_orden_fotos_alta on public.orden_fotos_catalogo;
create policy galoz_orden_fotos_alta on public.orden_fotos_catalogo for insert to authenticated with check ((select public.es_admin()));
drop policy if exists galoz_orden_fotos_editar on public.orden_fotos_catalogo;
create policy galoz_orden_fotos_editar on public.orden_fotos_catalogo for update to authenticated
  using ((select public.es_admin())) with check ((select public.es_admin()));
commit;
