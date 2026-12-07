# GALOZ Plants Lab — Arquitectura y mapa del código

## Stack

Vite 8 · React 19 · Tailwind CSS 4 (`@tailwindcss/vite`, tokens en `src/index.css`) · motion 15 (`motion/react`) · react-leaflet 5 (mapa de zonas, OpenStreetMap) · @supabase/supabase-js (opcional) · canvas-confetti. Sin router: `src/main.jsx` decide entre la página pública y `/admin` por `location.pathname`.

Hosting: GoDaddy cPanel, archivos estáticos. `public/.htaccess` fuerza HTTPS y manda toda ruta que no sea archivo a `index.html`. (`netlify.toml` queda como alternativa.)

## Página pública (`src/App.jsx`, en orden)

| Sección | Archivo | Notas |
|---|---|---|
| Encabezado | `components/Header.jsx` | `NAV` (catálogo, galería, servicios, zonas, cómo pedir, preguntas); se oculta al bajar; botón "Mi cotización". |
| Portada + capítulos | `components/Historia.jsx` | Logo oficial, cargador, `Escenario` (planta fija animada por scroll: `STOPS`, poses escritorio/celular, cambio de etapa por opacidad, meneo por velocidad), `Particulas`, `CAPITULOS` (01 Qué cultivamos, 02 In vitro, 03 Aclimatación, 04 Planta terminada), cierre. |
| Catálogo | `components/Catalogo.jsx` | Pestañas por etapa, búsqueda, `Tarjeta` (ilustración + fotos, insignia de etapa e inventario, "Cotizar", Agregar/Cantidad). |
| Galería | `components/Galeria.jsx` | Todas las fotos reales; filtros por etapa y planta; visor con teclado. |
| Servicios, Zonas, Cómo pedir, Preguntas, Pie | `Servicios.jsx`, `Zonas.jsx` + `ZonasMapa.jsx`, `ComoPedir.jsx`, `Faq.jsx`, `Footer.jsx` | Pie con redes, WhatsApp y formas de pago. |
| Carrito y cotización | `components/Carrito.jsx`, `components/Checkout.jsx` | Carrito → zona → formulario (validación `validar()`: todo obligatorio) → `lib/pedido.js` arma el mensaje y abre WhatsApp. |

Componentes base en `components/ui.jsx` (`Boton`, `Kicker`, `Titulo` con `*énfasis*`, `Icono`, `cx`).

## Datos

- `src/data/plantas.js` — `ETAPAS`, `PLANTAS_BASE` (24 plantas: slug, nombre, científico, etiqueta, fondo, `ilustracion`, `fotos` = número de fotos por etapa), `PLANTA_PRINCIPAL`, `PLANTAS` (72 productos, `precio: null` = "Cotizar").
- `src/data/inventario.js` — `ESTADOS`, `INVENTARIO_INICIAL` (todo en proceso, in vitro), `textoInventario()`.
- `src/data/zonas.js` — zonas de ejemplo.
- `src/config.js` — `SITIO`: WhatsApp (`523310395341`), teléfonos, redes, `pagos` (Clip, Mercado Pago, `link` opcional).
- `src/context/Catalogo.jsx` — carga productos/zonas e inventario desde Supabase si hay llaves; si no, usa los locales. Respeta `precio` nulo.
- `src/context/Carrito.jsx` — líneas, zona, apertura de checkout; persistencia local.

### Agregar una planta

1. Agrega un objeto a `PLANTAS_BASE` con `slug` único, colores e `ilustracion` (`hoja`: corazon, sagitada, escamas, deliciosa, platano, flama, fuego, ovalada, lanceolada, violin; `varieg`: null, blanca, marmol, galaxia, fuego, rayas-rosa, rosa-menta; `forma` opcional: zz, ficus).
2. Fotos: agrega sus números en `scripts/mapa-fotos.json` y corre `python3 scripts/convertir-fotos.py scripts/mapa-fotos.json public/img/plantas` (regenera todas; las originales están en los archivos del proyecto). Pon el conteo en `fotos`.
3. `npm test` verifica que cada foto exista. Si hay Supabase, agrega su fila en `inventario` desde `/admin`.

## Ilustraciones (`components/Ilustracion.jsx`)

SVG 400×500 generado con semilla fija (`mulberry32`). `contorno()` da la silueta por tipo de hoja; `cortes()` las rajas/agujeros de Monstera; `venas()`; `variegacion()`; `Hoja` aplica máscara y brillo; `componer()` arma la planta según etapa (`in-vitro` dentro de `Frasco`, `aclimatada` en maceta negra, `terminada` en barro; `especial()` para ZZ y Ficus).

## Inventario y administración

- `supabase/inventario.sql` — tablas `admins(email)` e `inventario(planta, nombre, etapa, estado, cantidad, actualizado, actualizado_por)`, función `es_admin()` (security definer, compara el correo del JWT), RLS: lectura pública; insertar/editar/borrar solo admins. Semilla de 24 filas (solo si está vacía). Repetible.
- `src/admin/Admin.jsx` — `/admin`: sin llaves muestra aviso; sin sesión, botón "Entrar con Google" (`signInWithOAuth`, regresa a `/admin`); con sesión verifica `rpc('es_admin')`; tabla editable y alta de filas.
- `supabase/schema.sql` — esquema opcional de catálogo/zonas/pedidos con RPC `crear_pedido` (precio calculado en servidor). Hoy el catálogo sale de `src/data`.

## Cotización por WhatsApp (`lib/pedido.js`)

Si hay Supabase y la zona es UUID, intenta `crear_pedido` para folio de BD; si no, folio local `GZ-AAMMDD-XXXX`. El mensaje incluye líneas con etapa ("a cotizar"), envío, total, datos del cliente, referencias, fecha y forma de pago, y se abre `wa.me/523310395341`.

## Pruebas y CI

`tests/catalogo.test.mjs` (node --test): 72 productos con id único, planta principal, fotos existentes, "Cotizar", inventario inicial y `textoInventario`. `.github/workflows/ci.yml`: `npm ci`, `npm test`, `npm run build` y verificación de que no reaparezcan las menciones retiradas.
