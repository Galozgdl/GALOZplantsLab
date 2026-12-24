# GALOZ Plants Lab — tareas pendientes

Lista de partida del 6 de diciembre de 2026, con estado del inventario actualizado el 11 de diciembre.

## Instrucciones para la IA que ejecute estas tareas

1. Lee antes `SYSTEM_PROMPT.md`, `AGENTS.md` y `docs/SEGUIMIENTO_DESPLIEGUE.md`.
2. Trabaja en `dev`. No hagas merge a `main` sin aprobación del propietario.
3. **No implementes ni inventes nada** de la sección «Requiere decisión del propietario». Si una tarea depende de una de esas decisiones, deja el mecanismo configurable con el valor actual.
4. Antes de entregar: `npm test` y `npm run build` en verde, revisión en escritorio y celular. Si agregas comportamiento, agrega su prueba en `tests/`.
5. Al terminar, agrega una entrada al principio de `docs/SEGUIMIENTO_DESPLIEGUE.md` y marca aquí la tarea.

## Requiere acción del propietario

- [x] **Inventario:** proyecto y lectura pública del inventario conectados en el sitio; restricción del panel implementada en la base. No guardar configuración ni datos de cuenta en Git.
- [ ] **Google:** completar la configuración pública de autenticación y validar el acceso autorizado de punta a punta.
- [ ] **Subir el zip** a `public_html` de GoDaddy después de cada publicación en `main`.

## Requiere decisión del propietario

- [ ] Zonas de entrega reales: colonias/municipios, costo de envío y pedido mínimo (hoy son ejemplos en `src/data/zonas.js`).
- [ ] Confirmar o quitar los servicios de ejemplo "diseño de espacios" y "talleres" (`src/components/Servicios.jsx`).
- [ ] Links fijos de cobro de Clip y Mercado Pago, si los hay (`SITIO.pagos[].link` en `src/config.js`).
- [ ] Precios reales por etapa, si algún día se quieren publicar en lugar de "Cotizar" (campo `precio` en `src/data/plantas.js` o tabla `productos`).
- [ ] Confirmar las etapas que Claude asignó a cada foto según lo que se ve (`scripts/mapa-fotos.json`).
- [ ] Fotos de plantas terminadas con fondo recortado, si se quieren más realistas que las ilustraciones.

## Técnicas (cuando Supabase esté conectado)

- [ ] Validar orden de fotos por planta/etapa en rama aislada: migración/RLS en CI y prueba física de Safari; verificación Chromium 390/1280 px con API ficticia completada; aplicar SQL y publicar solo con aprobación. Conservar ilustración, fotos y pagos pausados.

- [ ] Probar el login de Google de punta a punta en el panel de inventario con cuentas autorizadas de prueba; comprobar que una cuenta sin permiso no pueda editar.
- [ ] Decidir si el catálogo debe ocultar o marcar etapas sin inventario (hoy solo muestra insignia donde hay fila).
- [ ] Opcional: guardar cotizaciones en la tabla `pedidos` (`supabase/schema.sql`, RPC `crear_pedido`) para tener historial.
