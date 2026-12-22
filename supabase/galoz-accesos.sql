-- GALOZ: el titular administra accesos de Google sin compartir permisos de Supabase.
-- Aplicar solo después de comprobar que el correo titular está en public.admins.
begin;
do $guard$
begin
  if not exists (select 1 from public.admins where email='galozgdl@gmail.com') then
    raise exception 'No está autorizado el correo titular de GALOZ';
  end if;
end $guard$;
create schema galoz_privado;
revoke all on schema galoz_privado from public, anon, authenticated;
grant usage on schema galoz_privado to authenticated;

alter table public.admins add column nivel text not null default 'editor'
  check (nivel in ('editor','consulta','suspendido'));
alter table public.admins add column actualizado timestamptz not null default now();
alter table public.admins enable row level security;
revoke all on public.admins from public, anon, authenticated;
grant select (email,nivel,actualizado), insert (email,nivel), update (nivel)
  on public.admins to authenticated;

create function galoz_privado.mi_nivel() returns text
language sql stable security definer set search_path = ''
as $$
  select coalesce((
    select case when a.email = 'galozgdl@gmail.com' then 'titular' else a.nivel end
    from public.admins a
    where a.email = lower(auth.jwt() ->> 'email')
      and auth.uid() is not null
      and auth.jwt() -> 'app_metadata' ->> 'provider' = 'google'
      -- provider describe el alta; AMR exige OAuth en esta sesión.
      -- Preflight de despliegue: Google debe ser el único proveedor OAuth activo.
      and coalesce((auth.jwt() -> 'amr') @> '[{"method":"oauth"}]'::jsonb,false)
      and not coalesce(auth.jwt() ->> 'is_anonymous' = 'true', false)
  ), 'sin-acceso')
$$;
revoke all on function galoz_privado.mi_nivel() from public, anon, authenticated;
grant execute on function galoz_privado.mi_nivel() to authenticated;

create function public.galoz_mi_nivel() returns text
language sql stable security invoker set search_path = ''
as $$ select galoz_privado.mi_nivel() $$;
revoke all on function public.galoz_mi_nivel() from public, anon, authenticated;
grant execute on function public.galoz_mi_nivel() to authenticated;

-- Mantiene el nombre para las políticas RLS vigentes y para el panel anterior.
create or replace function public.es_admin() returns boolean
language plpgsql stable security invoker set search_path = ''
as $galoz_admin$
begin
  -- No resolver el esquema privado para anon, incluso al planificar la consulta.
  if current_user <> 'authenticated' then return false; end if;
  return galoz_privado.mi_nivel() in ('titular','editor');
end
$galoz_admin$;
revoke all on function public.es_admin() from public, anon, authenticated;
grant execute on function public.es_admin() to anon, authenticated;

drop policy if exists "admins se ven a sí mismos" on public.admins;
create policy galoz_titular_lista on public.admins for select to authenticated
  using ((select galoz_privado.mi_nivel()) = 'titular');
create policy galoz_titular_autoriza on public.admins for insert to authenticated
  with check ((select galoz_privado.mi_nivel()) = 'titular'
    and email <> 'galozgdl@gmail.com'
    and length(email) between 5 and 254
    and email ~ '^[^[:space:]@]+@[^[:space:]@.]+([.][^[:space:]@.]+)+$'
    and nivel in ('editor','consulta'));
create policy galoz_titular_edita on public.admins for update to authenticated
  using ((select galoz_privado.mi_nivel()) = 'titular' and email <> 'galozgdl@gmail.com')
  with check ((select galoz_privado.mi_nivel()) = 'titular' and email <> 'galozgdl@gmail.com');

create function galoz_privado.tocar_permiso() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  new.actualizado := now();
  return new;
end
$$;
revoke all on function galoz_privado.tocar_permiso() from public, anon, authenticated;
create trigger galoz_actualizar_permiso before update of nivel on public.admins
  for each row execute function galoz_privado.tocar_permiso();
commit;
