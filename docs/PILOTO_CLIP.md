# GALOZ: piloto de Clip e inventario reservado

Solo pruebas. No se ha habilitado Clip en GALOZ ni se acepta dinero en esta versión.

1. Usar un Supabase exclusivamente desechable con las tablas de inventario, precios y fichas del proyecto. Ejecutar `supabase/piloto-clip.sql` y habilitar en `galoz_cobros.operadores` solo UUID de cuentas ficticias verificadas. Administrar inventario no concede permiso de cobro.
2. Desplegar allí `galoz-clip`; activar `GALOZ_CLIP_MODE=simulacion`, indicar el origen exacto del frontend de pruebas en `GALOZ_CLIP_ORIGIN` y el URL exacto de Supabase de pruebas en `GALOZ_CLIP_QA_DB`. La función bloquea explícitamente el proyecto productivo. El frontend de pruebas debe apuntar solo al Supabase desechable y compilar con `VITE_GALOZ_CLIP_PILOTO=simulacion`. La función no tiene transporte para dinero real.
3. En Administración → Cotizaciones con Clip, confirmar etapa, cantidades y entrega o recolección. La base fija el precio por etapa, toma reserva atómica y genera el folio. El administrador puede cancelar y liberar antes de generar un enlace. El enlace simulado usa un dominio que no existe y no se abre. Simular la confirmación descontará únicamente los lotes reservados.
4. Si una solicitud del proveedor queda incierta, conservar la reserva. No liberar por reloj ni repetir el POST. Capturar estados independientes de entrega y contracargo antes de vender al público.

## Compatibilidad confirmada en el panel de la cuenta · 20 de diciembre de 2026

El panel de desarrolladores de la cuenta indica que las credenciales de pruebas funcionan **únicamente con Checkout Transparente**. No acredita Sandbox para Checkout Redireccionado, que es la modalidad implementada. No se crearon claves ni se generaron enlaces o transacciones. Mantener GALOZ en simulación y no usar credenciales productivas para este piloto. Confirmar con Clip si existe un entorno compatible para Checkout Redireccionado antes de habilitar el transporte de pruebas con esta cuenta. Checkout Transparente es otra integración y no valida el flujo redireccionado.

## Antes de activar ventas reales

- Confirmar que la cuenta de Clip tiene acceso a Checkout y a su entorno de pruebas. Validar el dominio y campos que devuelve la versión de API habilitada para esa cuenta. Las claves van solo como secretos del servidor.
- El modo `sandbox` ya incluye un transporte de prueba: cambiar ambas banderas a `sandbox` solo en QA, configurar `CLIP_SANDBOX_KEY` (prefijo obligatorio `test_`) y `CLIP_SANDBOX_SECRET` en los secretos del servidor. Abrir únicamente una URL dev-pago.payclip.com; usar una tarjeta de prueba de Clip. La liga se muestra únicamente si GET confirma la vigencia corta solicitada, el monto y la referencia. Si Clip usa su vigencia predeterminada, no se muestra y el lote se conserva para revisión. El operador pulsa Verificar pago de prueba; GET debe confirmar el recibo, estado, moneda e importe. No hay modo producción.
- Resolver enlace de acceso para el comprador (token opaco separado de la referencia de pago), conciliar webhook con GET autenticado, validar monto/moneda, identidad y estado, y probar reordenamiento, expiración definitiva y conciliación. No abrir el cobro por un regreso del navegador, una simple notificación ni con un URL estático.
- Verificar exclusión de fichas archivadas entre reserva y compra, pruebas de concurrencia contra cambios manuales, caducidad segura antes de liberar, entrega real y permisos independientes. Requerir aprobación para migrar y publicar.
- Revisión en móvil e inventario restringido: una cotización parcialmente disponible no cobra ni reserva parcialmente. Stock físico y unidades reservadas se contabilizan separadamente.

Fuentes: [Clip Checkout](https://developer.clip.mx/guides/checkout-redireccionado), [estados y contrato](https://developer.clip.mx/reference/introduccion-a-clip-checkout), [notificaciones](https://developer.clip.mx/reference/checkout-webhook).
