-- Migración aditiva. Aplicar después de la configuración segura del inventario.
-- No escribe en inventario, admins ni productos. No carga precios iniciales.
begin;
create table public.precios_catalogo (
  planta text not null check (planta ~ '^[a-z0-9][-a-z0-9]{0,149}$'),
  etapa text not null check (etapa in ('in-vitro','aclimatada','terminada')),
  precio_centavos integer check (precio_centavos between 1 and 999999999),
  primary key (planta, etapa)
);
alter table public.precios_catalogo enable row level security;
revoke all on public.precios_catalogo from public, anon, authenticated;
grant select on public.precios_catalogo to anon, authenticated;
grant insert (planta, etapa, precio_centavos), update (precio_centavos)
  on public.precios_catalogo to authenticated;
create policy precios_publicos on public.precios_catalogo
  for select to anon, authenticated using (true);
create policy precios_admin_alta on public.precios_catalogo
  for insert to authenticated with check ((select public.es_admin()));
create policy precios_admin_cambio on public.precios_catalogo
  for update to authenticated using ((select public.es_admin()))
  with check ((select public.es_admin()));
commit;
