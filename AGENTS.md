# GALOZ Plants Lab: trabajo compartido

- Antes de analizar, editar o ejecutar Git, leer y seguir `SYSTEM_PROMPT.md`, directiva oficial de arquitectura vigente.
- Para retomar el proyecto, leer en este orden: `docs/SEGUIMIENTO_DESPLIEGUE.md` (último estado), `docs/ALCANCE.md` (qué hay), `docs/PENDIENTES.md` (qué falta), `docs/ARQUITECTURA.md` (cómo está hecho) y `docs/PROMPT_CONTINUIDAD.md` (prompt listo para otra IA).
- Arquitectura vigente: `dev` para trabajo y validación; `main` es producción y solo se actualiza con aprobación del propietario. Validar en `dev` no autoriza publicar en GoDaddy.
- El propietario escribe en español de México y da instrucciones paso a paso: cuando diga "espera", no construyas por adelantado.
- Al terminar cada cambio, actualizar `docs/SEGUIMIENTO_DESPLIEGUE.md` y, si aplica, `docs/ALCANCE.md` y `docs/PENDIENTES.md`. Sin secretos.
- Validación mínima antes de entregar: `npm test` y `npm run build` en verde, y revisión visual en escritorio y celular.
