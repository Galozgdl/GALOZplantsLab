<p align="center">
  <img src="brand/logo/galoz-logo-oficial.png" alt="GALOZ Plants Lab" width="640">
</p>

# GALOZ Plants Lab

Repositorio del proyecto GALOZ Plants Lab, laboratorio de plantas raras: Philodendron, Monstera, Alocasia y Anthurium, propagadas in vitro.

## Página web

Sitio de una sola página con la misma estructura que GARHEL: historia de portada, catálogo con pedido, servicios, mapa de zonas de entrega, cómo pedir y preguntas frecuentes. El pedido se guarda en Supabase (si está configurado) y se envía por WhatsApp con folio.

Por ahora cada planta se muestra con **bloques de color** en lugar de fotos.

```bash
npm install
cp .env.example .env   # pon el número de WhatsApp y, si quieres, Supabase
npm run dev            # http://localhost:5173
npm run build          # genera dist/ para Netlify
```

| Carpeta | Qué hay |
|---|---|
| `src/components/` | Secciones de la página |
| `src/data/plantas.js` | Catálogo local (precios de ejemplo) |
| `src/data/zonas.js` | Zonas de entrega (polígonos y costos de ejemplo) |
| `src/config.js` | Nombre, ciudad, horario, teléfonos |
| `supabase/schema.sql` | Tablas `productos`, `zonas`, `pedidos` y la función `crear_pedido` |

Pendiente antes de publicar: número de WhatsApp, precios y existencias reales, zonas y costos de envío reales, teléfonos y redes.

## Contenido

- [`brand/`](brand/): identidad gráfica (logo en todas sus versiones, paleta, tipografía y reglas de uso).
  - [Guía de marca](brand/README.md)
  - [Guía visual](brand/guia-de-marca.html)
  - [Tokens de color y tipografía](brand/tokens/)

## Paleta rápida

| Verde selva | Terracota | Papel herbario |
|---|---|---|
| `#273720` | `#8B3A1F` | `#F3EEE7` |

## Inventario (panel /admin con login de Google)

1. En Supabase > SQL Editor corre `supabase/inventario.sql` (antes cambia `admin1@gmail.com` por los correos de los administradores).
2. En Supabase > Authentication > Providers activa **Google** con el Client ID y Client Secret de Google Cloud.
3. En Google Cloud, en el cliente OAuth, agrega como URI de redirección autorizado `https://<tu-proyecto>.supabase.co/auth/v1/callback`.
4. En Supabase > Authentication > URL Configuration pon la URL del sitio y agrega `https://<tu-dominio>/admin` en Redirect URLs.
5. Compila con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en `.env` y sube el zip.

Sin Supabase, el catálogo muestra el inventario inicial: todas las plantas en proceso, in vitro.
