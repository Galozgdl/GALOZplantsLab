-- El catálogo no selecciona columnas de auditoría. La autorización para escribir
-- sigue dependiendo de las políticas RLS existentes + el control de identidad.
BEGIN;
CREATE OR REPLACE FUNCTION public.es_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT COALESCE(auth.jwt() -> 'app_metadata' ->> 'provider' = 'google', false)
     AND NOT COALESCE(auth.jwt() ->> 'is_anonymous' = 'true', false)
     AND EXISTS (
       SELECT FROM public.admins
       WHERE email = lower(auth.jwt() ->> 'email')
     );
$$;
REVOKE EXECUTE ON FUNCTION public.es_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.es_admin() TO authenticated;
GRANT SELECT (planta, etapa, estado, cantidad)
  ON TABLE public.inventario TO anon;
GRANT SELECT (id, planta, nombre, etapa, estado, cantidad)
  ON TABLE public.inventario TO authenticated;
GRANT INSERT (planta, nombre, etapa, estado, cantidad),
      UPDATE (etapa, estado, cantidad)
  ON TABLE public.inventario TO authenticated;
COMMIT;
