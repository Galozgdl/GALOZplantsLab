-- GALOZ Plants Lab · inventario con acceso de administradores (login con Google)
-- Córrelo completo en Supabase > SQL Editor. Se puede correr más de una vez.

-- 1) Administradores: correos de Google que pueden editar el inventario
create table if not exists admins (
  email text primary key check (email = lower(email))
);

-- CAMBIA ESTOS CORREOS por los de los administradores reales
insert into admins (email) values
  ('admin1@gmail.com')
on conflict do nothing;

-- ¿La persona con sesión iniciada es administradora?
create or replace function es_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where email = lower(auth.jwt() ->> 'email'));
$$;
grant execute on function es_admin() to anon, authenticated;

-- 2) Inventario: planta, etapa (in vitro → terminada), estatus y cantidad
create table if not exists inventario (
  id uuid primary key default gen_random_uuid(),
  planta text not null,                 -- slug de la planta en el sitio
  nombre text not null,
  etapa text not null default 'in-vitro' check (etapa in ('in-vitro','aclimatada','terminada')),
  estado text not null default 'en-proceso' check (estado in ('en-proceso','disponible','agotado')),
  cantidad int not null default 0 check (cantidad >= 0),
  actualizado timestamptz not null default now(),
  actualizado_por text
);

create or replace function tocar_inventario() returns trigger language plpgsql as $$
begin new.actualizado = now(); return new; end $$;
drop trigger if exists inventario_actualizado on inventario;
create trigger inventario_actualizado before update on inventario for each row execute function tocar_inventario();

-- 3) Seguridad: todos pueden ver el inventario; solo administradores lo cambian
alter table admins enable row level security;
alter table inventario enable row level security;

drop policy if exists "admins se ven a sí mismos" on admins;
create policy "admins se ven a sí mismos" on admins for select to authenticated using (email = lower(auth.jwt() ->> 'email'));

drop policy if exists "inventario público" on inventario;
create policy "inventario público" on inventario for select using (true);
drop policy if exists "admins insertan" on inventario;
create policy "admins insertan" on inventario for insert to authenticated with check (es_admin());
drop policy if exists "admins actualizan" on inventario;
create policy "admins actualizan" on inventario for update to authenticated using (es_admin()) with check (es_admin());
drop policy if exists "admins borran" on inventario;
create policy "admins borran" on inventario for delete to authenticated using (es_admin());

-- 4) Inventario inicial: todas las plantas en proceso, in vitro (solo si la tabla está vacía)
insert into inventario (planta, nombre, etapa, estado, cantidad)
select * from (values
  ('monstera-deliciosa-white-monster', 'Monstera deliciosa White Monster', 'in-vitro', 'en-proceso', 0),
  ('monstera-deliciosa-vietciosa', 'Monstera deliciosa Vietciosa', 'in-vitro', 'en-proceso', 0),
  ('monstera-burle-marx-flame', 'Monstera Burle Marx Flame', 'in-vitro', 'en-proceso', 0),
  ('monstera-devil-monster', 'Monstera Devil Monster', 'in-vitro', 'en-proceso', 0),
  ('monstera-bulbasaur', 'Monstera Bulbasaur', 'in-vitro', 'en-proceso', 0),
  ('monstera-lechleriana', 'Monstera lechleriana variegada', 'in-vitro', 'en-proceso', 0),
  ('alocasia-simpo-albo', 'Alocasia Simpo Albo', 'in-vitro', 'en-proceso', 0),
  ('alocasia-dragon-scale-albo', 'Alocasia Dragon Scale Albo', 'in-vitro', 'en-proceso', 0),
  ('alocasia-dragon-scale', 'Alocasia Dragon Scale', 'in-vitro', 'en-proceso', 0),
  ('alocasia-odora-batik', 'Alocasia Odora Batik', 'in-vitro', 'en-proceso', 0),
  ('alocasia-polly-pink-mint', 'Alocasia Polly Pink Mint', 'in-vitro', 'en-proceso', 0),
  ('alocasia-venom', 'Alocasia Venom', 'in-vitro', 'en-proceso', 0),
  ('alocasia-black-velvet-pink', 'Alocasia Black Velvet Pink', 'in-vitro', 'en-proceso', 0),
  ('alocasia-balloon-heart-pink', 'Alocasia Balloon Heart Pink', 'in-vitro', 'en-proceso', 0),
  ('alocasia-ninja-white-lava', 'Alocasia Ninja White Lava variegada', 'in-vitro', 'en-proceso', 0),
  ('alocasia-black-satin-stardust', 'Alocasia Black Satin Stardust', 'in-vitro', 'en-proceso', 0),
  ('alocasia-teletubbies', 'Alocasia Teletubbies', 'in-vitro', 'en-proceso', 0),
  ('alocasia-variegada', 'Alocasia variegada', 'in-vitro', 'en-proceso', 0),
  ('philodendron-pink-princess-galaxy', 'Philodendron Pink Princess Galaxy', 'in-vitro', 'en-proceso', 0),
  ('philodendron-ring-of-fire', 'Philodendron Ring of Fire', 'in-vitro', 'en-proceso', 0),
  ('musa-nono-pink', 'Plátano Musa Nono Pink', 'in-vitro', 'en-proceso', 0),
  ('zamioculcas-zz-variegata', 'ZZ variegata', 'in-vitro', 'en-proceso', 0),
  ('hoya-australis-lisa', 'Hoya australis Lisa', 'in-vitro', 'en-proceso', 0),
  ('ficus-pandurata-variegata', 'Ficus pandurata variegada', 'in-vitro', 'en-proceso', 0)
) v(planta, nombre, etapa, estado, cantidad)
where not exists (select 1 from inventario);
