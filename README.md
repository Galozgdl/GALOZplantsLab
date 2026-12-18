# GALOZ Plants Lab

Sitio web de GALOZ Plants Lab, laboratorio de cultivo in vitro en Guadalajara. Vende Philodendron, Monstera, Alocasia y Anthurium en tres etapas: **in vitro**, **plántula aclimatada** y **planta terminada**. Los clientes arman una **cotización** y la envían por WhatsApp; el pago es electrónico con Clip o Mercado Pago.

> **Para agentes de IA:** lee primero [`SYSTEM_PROMPT.md`](SYSTEM_PROMPT.md) y [`AGENTS.md`](AGENTS.md). El estado vigente está en [`docs/SEGUIMIENTO_DESPLIEGUE.md`](docs/SEGUIMIENTO_DESPLIEGUE.md).

## Documentación

| Documento | Para qué |
|---|---|
| [`SYSTEM_PROMPT.md`](SYSTEM_PROMPT.md) | Reglas de ramas y publicación (obligatorio) |
| [`AGENTS.md`](AGENTS.md) | Reglas de trabajo compartido |
| [`docs/ALCANCE.md`](docs/ALCANCE.md) | Qué hace el sitio hoy, función por función |
| [`docs/PENDIENTES.md`](docs/PENDIENTES.md) | Tareas abiertas y decisiones del propietario |
| [`docs/SEGUIMIENTO_DESPLIEGUE.md`](docs/SEGUIMIENTO_DESPLIEGUE.md) | Bitácora de cambios y publicaciones |
| [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md) | Mapa del código y cómo extenderlo |
| [`docs/IDENTIDAD_VISUAL.md`](docs/IDENTIDAD_VISUAL.md) | Logo oficial, colores, tipografía, ilustraciones |
| [`docs/PROMPT_CONTINUIDAD.md`](docs/PROMPT_CONTINUIDAD.md) | Prompt listo para que otra IA continúe |
| [`brand/`](brand/) | Identidad gráfica completa (logo, tokens, guía) |

## Estructura

```
├── SYSTEM_PROMPT.md, AGENTS.md   reglas para agentes
├── docs/                         documentación y evidencias (capturas)
├── brand/                        identidad gráfica: logo oficial, adaptaciones, tokens
├── public/                       archivos estáticos (.htaccess, logo, fotos en img/plantas)
├── src/
│   ├── main.jsx                  entrada; /admin carga el panel de inventario
│   ├── App.jsx                   página pública (orden de secciones)
│   ├── components/               secciones e Ilustracion.jsx (plantas dibujadas en código)
│   ├── admin/Admin.jsx           panel de inventario con login de Google
│   ├── context/                  catálogo/inventario y carrito
│   ├── data/                     plantas, inventario inicial, zonas
│   ├── lib/                      precios, pedido por WhatsApp, Supabase
│   └── config.js                 WhatsApp, redes, formas de pago
├── supabase/                     schema.sql (catálogo/pedidos) e inventario.sql (inventario + admins)
├── scripts/                      conversión de fotos y mapa foto → planta → etapa
├── tests/                        pruebas (node --test)
└── .github/workflows/ci.yml      validación en cada push a dev/main
```

## Requisitos

Node 22+ y npm. Para inventario: un proyecto de Supabase (plan gratuito) con login de Google.

## Desarrollo

```bash
npm ci
cp .env.example .env      # opcional: llaves públicas de Supabase
npm run dev               # http://localhost:5173  (panel: /admin)
npm test                  # pruebas
npm run build             # compila a dist/
npm run preview           # revisa la versión compilada
```

Sin `.env` el sitio funciona con los datos locales de `src/data` (inventario inicial: todo "en proceso", in vitro). `/admin` muestra "Falta conectar la base de datos".

## Publicar en GoDaddy (cPanel)

1. Desde `main` actualizado: `npm ci && npm test && npm run build`.
2. Comprime **el contenido** de `dist/` (incluye `.htaccess`): `cd dist && zip -r ../galoz-web-cpanel.zip . .htaccess`.
3. En cPanel > Administrador de archivos > `public_html`: respalda lo actual, sube el zip, extráelo y reemplaza.
4. Verifica: la portada carga con HTTPS, `/admin` abre (el `.htaccess` redirige las rutas a `index.html`) y un pedido de prueba abre WhatsApp.

Las llaves de Supabase se incrustan al compilar: si cambian, hay que recompilar y volver a subir el zip.

## Inventario (panel /admin con login de Google)

1. En Supabase > SQL Editor corre `supabase/inventario.sql` (antes cambia `admin1@gmail.com` por los correos de los administradores). Es repetible y no borra datos.
2. En Supabase > Authentication > Providers activa **Google** con el Client ID y Client Secret de Google Cloud.
3. En Google Cloud, en el cliente OAuth, agrega como URI de redirección autorizado `https://<tu-proyecto>.supabase.co/auth/v1/callback`.
4. En Supabase > Authentication > URL Configuration pon la URL del sitio y agrega `https://<tu-dominio>/admin` en Redirect URLs.
5. Compila con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en `.env` y sube el zip.

Seguridad: lectura pública del inventario; insertar, editar y borrar solo para correos en la tabla `admins` (RLS + función `es_admin()`).

## Contacto del negocio

WhatsApp de pedidos 33 1039 5341 · Instagram y Facebook @GalozPlantsLab (ver `src/config.js`).

### Precios por etapa

En administración, abre **Precios por etapa** y selecciona una planta. Cada etapa
tiene su importe unitario en MXN; guardar vacío muestra **Cotizar**. No modifica
el estado, la cantidad ni los lotes. Solo los administradores ya autorizados
pueden escribir; el escaparate solo lee planta, etapa y precio. Un importe
administrado no hereda un descuento por mayoreo anterior.

En una base de pruebas con permisos equivalentes, ejecutar una sola vez
`supabase/precios-catalogo.sql` **después** de configurar el inventario y la
función `public.es_admin()`. No reejecutar el archivo de semilla ni copiar el
inventario. Comprobar lectura visitante, escritura admin, rechazo no-admin,
guardado vacío y aislamiento por planta/etapa. Luego compilar y probar con base
Vite `/GalozPlantsLab/` y las variables públicas `VITE_GALOZ_INVENTARIO_*`.
No activar en producción hasta autorizar el despliegue, respaldar el sitio
y verificar la migración; revertir el bundle conserva los precios en la tabla.

La tarifa actualizada se usa en catálogo, carrito y texto de WhatsApp al volver
al catálogo o recargarlo. Si no se puede leer la tabla de tarifas, se muestra
Cotizar para no usar importes desactualizados. El RPC legado de pedidos, si está
configurado en otra base, no recalcula las líneas con tarifas administradas:
esas solicitudes usan el flujo de cotización por WhatsApp, sin registrar un
pedido legado con un importe distinto. La confirmación comercial sigue en
WhatsApp; la interfaz no procesa un cobro.

### Plantas y fotos administrables

En **Administración → Plantas y fotos** puedes editar el nombre, nombre
científico y etiqueta de una planta existente o elegir **Agregar una planta
nueva…**. Las nuevas aparecen en las tres etapas y en los selectores de precios
e inventario. El identificador de las plantas existentes no cambia, por lo que
sus precios, lotes y cantidades permanecen asociados. El alta no crea
existencias: se registran por separado en Inventario.

Por cada etapa se pueden subir JPG, PNG o WebP de hasta 8 MB; el navegador
reprocesa la imagen como WebP, sin los metadatos del original. **Quitar** oculta
la foto del catálogo y la galería sin borrar el archivo; **Volver a mostrar**
revierte ese cambio. Las subidas usan un bucket privado. Al ocultar una subida
no pueden emitirse nuevos enlaces públicos; enlaces previamente firmados
pueden funcionar hasta 15 minutos. Las fotos incluidas en el sitio tienen una
URL estática preexistente y ocultarlas no elimina esa URL. No subir imágenes
con datos personales o ajenos al catálogo.

Antes de publicar, aplicar una vez en Supabase de pruebas
`supabase/fichas-fotos-catalogo.sql` después de configurar el inventario seguro.
Confirmar con visitante, usuario autenticado sin permisos y administrador
que no hay políticas amplias de Storage que amplíen estos permisos. Verificar
alta, edición sin cambio de identificador, subida y retirada/restauración en
tarjeta y galería desde una pestaña nueva. Ocultar una foto incluida y abrir
una pestaña privada con la consulta de fotos demorada, fallida (o incompleta)
y luego recuperada: durante la espera la tarjeta conserva su ilustración y la
galería informa el estado; la foto oculta nunca debe aparecer. En una pestaña
con una lectura previa, los fallos transitorios no deben deshacer una
exclusión ya conocida. Al restaurar y recargar, la foto reaparece. Comprobar
aparte que ocultar una subida detiene la emisión de nuevos enlaces anónimos.
Los archivos huérfanos de una
subida sin ficha quedan privados y requieren revisión operativa. Respaldar las
tablas y el bucket por separado para recuperarlos. No tocar inventario,
catálogo publicado ni datos reales para probar este cambio.
