\set ON_ERROR_STOP on
begin;
insert into public.admins(email) values ('galozgdl@gmail.com'),('editor-prueba@example.test');
commit;
\ir galoz-accesos.sql
begin;
set local role anon;
do $$ begin
  if public.es_admin() then raise exception 'anon sí puede editar'; end if;
  if has_table_privilege('public.admins','TRUNCATE') then raise exception 'anon puede truncar'; end if;
end $$;
reset role;
set local role authenticated;
do $qa$
declare
  titular jsonb := '{"sub":"00000000-0000-4000-8000-000000000001","email":"galozgdl@gmail.com","app_metadata":{"provider":"google"},"amr":[{"method":"oauth"}]}';
  editor jsonb := '{"sub":"00000000-0000-4000-8000-000000000002","email":"editor-prueba@example.test","app_metadata":{"provider":"google"},"amr":[{"method":"oauth"}]}';
  externo jsonb := '{"sub":"00000000-0000-4000-8000-000000000003","email":"consulta@example.test","app_metadata":{"provider":"google"},"amr":[{"method":"oauth"}]}';
  n integer;
begin
  perform set_config('request.jwt.claims', externo::text, true);
  if public.galoz_mi_nivel()<>'sin-acceso' or public.es_admin() or exists (select email from public.admins) then raise exception 'Cuenta externa obtuvo permiso'; end if;
  if not exists(select planta from public.inventario) then raise exception 'Se rompió lectura pública'; end if;
  update public.inventario set cantidad=cantidad; get diagnostics n=row_count;
  if n<>0 then raise exception 'Cuenta externa modificó inventario'; end if;

  perform set_config('request.jwt.claims', editor::text,true);
  if public.galoz_mi_nivel()<>'editor' or not public.es_admin() then raise exception 'Editor existente perdió su permiso'; end if;
  update public.inventario set cantidad=cantidad; get diagnostics n=row_count;
  if n=0 then raise exception 'Editor existente no puede editar'; end if;
  if exists (select email from public.admins) then raise exception 'Editor puede listar correos'; end if;
  begin
    insert into public.admins(email,nivel) values('no-permitido@example.test','editor');
    raise exception 'Editor puede otorgar acceso';
  exception when insufficient_privilege then null; end;

  perform set_config('request.jwt.claims',(titular || '{"app_metadata":{"provider":"email"}}')::text,true);
  if public.galoz_mi_nivel()<>'sin-acceso' then raise exception 'El email sin Google fue aceptado'; end if;
  perform set_config('request.jwt.claims',(titular || '{"amr":[{"method":"password"}]}')::text,true);
  if public.galoz_mi_nivel()<>'sin-acceso' then raise exception 'Contraseña aceptada en cuenta originalmente Google'; end if;
  perform set_config('request.jwt.claims',(titular || '{"amr":[]}')::text,true);
  if public.galoz_mi_nivel()<>'sin-acceso' then raise exception 'Método de sesión desconocido aceptado'; end if;
  perform set_config('request.jwt.claims',(titular || '{"is_anonymous":true}')::text,true);
  if public.galoz_mi_nivel()<>'sin-acceso' then raise exception 'Sesión anónima aceptada'; end if;

  perform set_config('request.jwt.claims',titular::text,true);
  if public.galoz_mi_nivel()<>'titular' or not public.es_admin() or not exists (select email from public.admins where email='editor-prueba@example.test') then raise exception 'Titular no puede administrar'; end if;
  update public.admins set nivel='suspendido' where email='galozgdl@gmail.com'; get diagnostics n=row_count;
  if n<>0 then raise exception 'El titular puede suspenderse'; end if;
  begin
    delete from public.admins where email='galozgdl@gmail.com';
    raise exception 'El titular pudo borrarse';
  exception when insufficient_privilege then null; end;
  insert into public.admins(email,nivel) values ('consulta@example.test','consulta');

  perform set_config('request.jwt.claims',externo::text,true);
  if public.galoz_mi_nivel()<>'consulta' or public.es_admin() then raise exception 'Consulta obtuvo escritura'; end if;
  update public.inventario set cantidad=cantidad; get diagnostics n=row_count;
  if n<>0 then raise exception 'Consulta escribió inventario'; end if;

  perform set_config('request.jwt.claims',titular::text,true);
  update public.admins set nivel='editor' where email='consulta@example.test'; get diagnostics n=row_count;
  if n<>1 then raise exception 'No se actualizó el permiso'; end if;
  perform set_config('request.jwt.claims',externo::text,true);
  if not public.es_admin() then raise exception 'Ascenso de editor no se reflejó'; end if;
  perform set_config('request.jwt.claims',titular::text,true);
  update public.admins set nivel='suspendido' where email='consulta@example.test';
  perform set_config('request.jwt.claims',externo::text,true);
  if public.galoz_mi_nivel()<>'suspendido' or public.es_admin() then raise exception 'La sesión previa conserva escritura'; end if;
  update public.inventario set cantidad=cantidad; get diagnostics n=row_count;
  if n<>0 then raise exception 'Suspendido escribió inventario'; end if;
  raise notice 'PASS: Google requerido, roles por correo, titular protegido, sesión suspendida sin escritura';
end $qa$;
rollback;
