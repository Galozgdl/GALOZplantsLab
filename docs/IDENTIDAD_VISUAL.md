# GALOZ Plants Lab — Identidad visual

**Estado:** logo oficial aprobado por el propietario (6 de diciembre de 2026). Guía completa en [`brand/README.md`](../brand/README.md) y [`brand/guia-de-marca.html`](../brand/guia-de-marca.html).

## 1. Logo oficial — decisión del propietario

El propietario declaró su ilustración como **logo oficial** y pidió usarla sin alterarla. El 6 de diciembre volvió a enviarla para restaurarla en la portada.

**Maestro:** `public/brand/galoz-logo-oficial.png` (copia en `brand/logo/`), 1024 × 559 px, 1 029 115 bytes, SHA-256 **`664a643ce1a791dea1e898b6ef4465e29fc60b368c6b6c456b34f186bcae9f2c`** (coincide con el archivo reenviado por el propietario).

- La portada lo muestra con `mix-blend-multiply` y una máscara radial que solo desvanece el borde del papel; la ilustración no se recolorea ni se redibuja.
- El dibujo del logo incluye plantas carnívoras y tillandsias. Es la imagen oficial y se conserva así; lo que se retiró son las menciones en los **textos** del sitio.
- Monograma, wordmark y horizontal (`public/brand/*.svg`) son adaptaciones para tamaños chicos (encabezado, favicon, pie), nunca reemplazos.

## 2. Color

| Token | Hex | Uso |
|---|---|---|
| selva | `#273720` | Principal: títulos, botones oscuros |
| terracota | `#8B3A1F` | Acento: botón primario, énfasis |
| papel | `#F3EEE7` | Fondo |
| musgo | `#5F6447` | Texto secundario |
| corteza | `#4D321A` | Hover, detalles |
| tinta | `#2A2411` | Texto fuerte, overlays |
| arcilla | `#B69C74` | Apoyo |
| salvia | `#B3B794` | Decorativo |
| terracota claro | `#D9A07F` | Etiquetas sobre oscuro |

Definidos en `src/index.css` (`@theme`) y `brand/tokens/`.

## 3. Tipografía

Cormorant Garamond (títulos, itálicas de énfasis) y Montserrat (texto; etiquetas en mayúsculas con 0.14–0.3em de tracking). Se cargan con `@fontsource-variable`.

## 4. Ilustraciones de plantas ("paletas")

Igual que el sitio de referencia GARHEL mueve su producto, GALOZ mueve una planta dibujada en código. `src/components/Ilustracion.jsx` genera un SVG por especie (forma de hoja, color, variegación) y etapa (frasco, maceta chica negra, maceta de barro). No usa fotos de internet. La planta principal es la Monstera deliciosa White Monster (`PLANTA_PRINCIPAL` en `src/data/plantas.js`).
