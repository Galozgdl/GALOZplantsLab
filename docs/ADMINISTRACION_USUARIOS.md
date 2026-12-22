# Administración de usuarios de GALOZ

Google confirma la identidad. Supabase comprueba el correo autorizado, el proveedor original Google y que la sesión sea OAuth en cada operación de escritura. El catálogo y la cotización pública no cambian.

- **Titular:** edita el inventario y controla Usuarios y permisos. El panel no permite suspender, degradar ni borrar al titular.
- **Editor:** edita inventario, fichas, fotos y precios; no puede consultar o cambiar la lista de accesos.
- **Solo consulta:** consulta existencias, sin escritura.
- **Suspendido:** no entra al panel ni puede escribir con una sesión que ya tenía. El catálogo público sigue accesible.

En **Administración → Usuarios y permisos**, el titular autoriza el correo exacto, elige un nivel y guarda. No se crean usuarios ni se envían invitaciones. La persona inicia sesión con ese correo de Google. Para una corrección de correo, autoriza el nuevo y luego suspende el anterior. Suspender conserva el correo en la lista y es reversible. Los permisos existentes se conservan como Editor; el titular se protege por separado.

## Orden de despliegue

1. Verificar, sin mostrar correos o secretos, que el titular sigue autorizado y que Google es el único proveedor OAuth activo. `app_metadata.provider` es el proveedor de alta y `amr` identifica el método OAuth, no el proveedor concreto. Si se habilita otro proveedor OAuth, no desplegar sin comprobar el proveedor de cada sesión del lado servidor. No alterar OAuth como parte de esta publicación.
2. Validar la migración `supabase/galoz-accesos.sql` en Supabase aislado mediante el flujo de CI. No ejecutar `pruebas-galoz-accesos.sql` en producción: es una prueba con usuarios ficticios.
3. Aplicar la migración de accesos antes de activar el nuevo frontend. Mantiene `es_admin()` para el frontend anterior; no se modifican existencias ni fotos.
4. Publicar frontend desde main, con la misma configuración de inventario y pagos pausados. Verificar con cuentas autorizadas y una cuenta de prueba sin permiso antes de entregar. Los resultados de CI no sustituyen la prueba real de inicio de sesión con Google.
