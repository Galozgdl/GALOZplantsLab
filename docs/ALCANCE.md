# 🌿 Alcance de GALOZ Plants Lab

**Fecha de corte:** 6 de diciembre de 2026
**Propósito:** mostrar las plantas del laboratorio en sus tres etapas, recibir solicitudes de cotización por WhatsApp y llevar un inventario sencillo que capturan los administradores.

## 🚦 Estado por función

| Función | Estado | Qué incluye o qué falta |
| --- | --- | --- |
| Portada con logo oficial | **En `main`** | Logo oficial sin alterar, Monstera White Monster animada (cae, flota, cambia de etapa con el scroll: terminada → in vitro → aclimatada → terminada), partículas, color de fondo por capítulo. |
| Qué cultivamos | **En `main`** | Solo 4 especies: Philodendron, Monstera, Alocasia, Anthurium. Sin carnívoras, tillandsias ni aroides. |
| Catálogo | **En `main`** | 24 plantas × 3 etapas = 72 productos. Pestañas por etapa y búsqueda. Cada tarjeta: ilustración en código + fotos reales. Precio mostrado como **"Cotizar"**. Insignia de inventario. |
| Ilustraciones | **En `main`** | SVG procedural por especie y etapa (frasco, maceta chica, maceta de barro). No son fotos ni imágenes de internet. |
| Galería del proceso | **En `main`** | 67 fotos reales filtrables por etapa y por planta, con visor ampliado. |
| Cotización por WhatsApp | **En `main`** | Carrito "Mi cotización" → formulario con **todos los campos obligatorios** (nombre, teléfono, correo, dirección, fecha, referencias, forma de pago) → mensaje con folio al 33 1039 5341. |
| Pago electrónico | **Parcial** | El cliente elige Clip o Mercado Pago; el link de cobro se manda por WhatsApp. Si se configura un link fijo en `SITIO.pagos[].link`, aparece botón "Pagar". Sin cobro dentro del sitio. |
| Redes sociales | **En `main`** | Instagram y Facebook en el pie de página. |
| Zonas de entrega | **Ejemplo** | 5 zonas de GDL con polígonos, costos y mínimos de ejemplo. Falta la información real. |
| Servicios | **Por confirmar** | "Diseño de espacios" y "talleres" fueron ejemplos; el propietario no los ha confirmado. |
| Inventario y /admin | **Código listo, sin conectar** | Login con Google (Supabase), tabla planta/etapa/estatus/cantidad, solo correos autorizados editan. SQL probado en Postgres local. Falta el proyecto de Supabase del propietario y probar el login real. |

## 🛠️ Arquitectura

SPA estática (Vite + React 19 + Tailwind 4 + motion) publicada en GoDaddy cPanel. Supabase es opcional: sin él, el sitio usa los datos locales de `src/data`. Detalle en [`ARQUITECTURA.md`](ARQUITECTURA.md).

**Entornos:** producción = `main` subido a `public_html` de GoDaddy por el propietario. No hay entorno de pruebas aparte; se revisa con `npm run preview`.
