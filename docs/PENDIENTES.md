# GALOZ Plants Lab — tareas pendientes

Lista verificada el 6 de diciembre de 2026 contra `main`.

## Instrucciones para la IA que ejecute estas tareas

1. Lee antes `SYSTEM_PROMPT.md`, `AGENTS.md` y `docs/SEGUIMIENTO_DESPLIEGUE.md`.
2. Trabaja en `dev`. No hagas merge a `main` sin aprobación del propietario.
3. **No implementes ni inventes nada** de la sección «Requiere decisión del propietario». Si una tarea depende de una de esas decisiones, deja el mecanismo configurable con el valor actual.
4. Antes de entregar: `npm test` y `npm run build` en verde, revisión en escritorio y celular. Si agregas comportamiento, agrega su prueba en `tests/`.
5. Al terminar, agrega una entrada al principio de `docs/SEGUIMIENTO_DESPLIEGUE.md` y marca aquí la tarea.

## Requiere acción del propietario

- [ ] **Supabase:** crear proyecto gratuito, correr `supabase/inventario.sql` con los correos reales de administradores, activar Google y entregar `Project URL` + `anon key`. Hay un prompt listo para un agente en `docs/PROMPT_SUPABASE.md`.
- [ ] **Correos de Gmail** de los administradores del inventario.
- [ ] **Dominio** del sitio (para Redirect URLs y verificar la publicación).
- [ ] **Subir el zip** a `public_html` de GoDaddy después de cada publicación en `main`.

## Requiere decisión del propietario

- [ ] Zonas de entrega reales: colonias/municipios, costo de envío y pedido mínimo (hoy son ejemplos en `src/data/zonas.js`).
- [ ] Confirmar o quitar los servicios de ejemplo "diseño de espacios" y "talleres" (`src/components/Servicios.jsx`).
- [ ] Links fijos de cobro de Clip y Mercado Pago, si los hay (`SITIO.pagos[].link` en `src/config.js`).
- [ ] Precios reales por etapa, si algún día se quieren publicar en lugar de "Cotizar" (campo `precio` en `src/data/plantas.js` o tabla `productos`).
- [ ] Confirmar las etapas que Claude asignó a cada foto según lo que se ve (`scripts/mapa-fotos.json`).
- [ ] Fotos de plantas terminadas con fondo recortado, si se quieren más realistas que las ilustraciones.

## Técnicas (cuando Supabase esté conectado)

- [ ] Compilar con `.env` real, publicar y probar el login de Google de punta a punta en `/admin` con un correo autorizado y uno no autorizado.
- [ ] Decidir si el catálogo debe ocultar o marcar etapas sin inventario (hoy solo muestra insignia donde hay fila).
- [ ] Opcional: guardar cotizaciones en la tabla `pedidos` (`supabase/schema.sql`, RPC `crear_pedido`) para tener historial.
