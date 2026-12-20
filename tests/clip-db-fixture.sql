-- Exclusivamente para una base CI recién creada.
create role anon;
create role authenticated;
create role service_role bypassrls;
grant usage on schema public to anon,authenticated,service_role;
create table public.inventario(
  id uuid primary key default gen_random_uuid(), planta text not null, etapa text not null,
  estado text not null, cantidad int not null check(cantidad>=0)
);
create table public.precios_catalogo(planta text, etapa text, precio_centavos int, primary key(planta,etapa));
create table public.fichas_catalogo(planta text primary key, archivada boolean not null);
grant select, update, insert, delete on public.inventario to authenticated;
insert into inventario(planta,etapa,estado,cantidad) values
 ('monstera-qa','aclimatada','disponible',1), ('monstera-qa','in-vitro','en-proceso',3);
insert into precios_catalogo values ('monstera-qa','aclimatada',35105), ('monstera-qa','in-vitro',6000);
