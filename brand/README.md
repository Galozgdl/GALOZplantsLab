# Guía de identidad gráfica · GALOZ Plants Lab

Esta guía parte del logo ilustrado original (`logo/galoz-logo-ilustrado-original.png`). Toma sus colores, su tipografía y su tono para que todo lo que publique GALOZ se vea como la misma marca.

Para verla de forma visual, abre [`guia-de-marca.html`](guia-de-marca.html) en el navegador.

## Personalidad

GALOZ es un laboratorio de plantas raras: aroides, carnívoras, tillandsias y propagación en vidrio. La marca mezcla dos mundos.

- **Botánico y artesanal:** ilustración tipo grabado, papel de herbario, tonos de tierra.
- **Científico y cuidadoso:** matraces, orden, nombres correctos de las especies.

Tono de voz: cercano, curioso y preciso. Habla como alguien que sabe mucho de plantas y lo comparte sin presumir.

## Logo

| Versión | Archivo | Cuándo usarla |
|---|---|---|
| Logo ilustrado | `logo/galoz-logo-ilustrado-original.png` | Pieza principal: portada de web, empaques, carteles, etiquetas grandes. Mínimo 600 px de ancho. |
| Recorte ilustrado | `logo/galoz-logo-ilustrado-recorte.png` | Formatos verticales o cuadrados, como portada de Instagram o etiqueta de maceta. |
| Wordmark | `logo/galoz-wordmark.svg` | Cuando la ilustración no se lee: encabezados, facturas, firmas de correo, tamaños chicos. |
| Wordmark horizontal | `logo/galoz-horizontal.svg` | Barras de navegación y espacios bajos y anchos. |
| Monograma | `logo/galoz-monograma.svg` | Avatar de redes, favicon, sellos, stickers. |
| Negativo | `logo/*-negativo.svg` | Sobre fondo verde selva o fotos oscuras. |
| Una tinta | `logo/galoz-wordmark-mono.svg` | Sellos de goma, grabado láser, impresión a un color. |

Los PNG listos para usar están en `png/` (monograma en 32, 180, 512 y 1024 px).

### Reglas

- Deja alrededor del logo un margen libre igual a la altura de la letra **G**.
- Tamaño mínimo del wordmark: 120 px de ancho en pantalla o 30 mm impreso. Por debajo de eso usa el monograma.
- Sobre fotos, coloca el logo en una zona limpia o usa la versión negativa.
- No cambies los colores, no estires el logo, no le pongas sombras ni contornos y no lo pongas sobre fondos saturados.
- El logo ilustrado va siempre sobre papel herbario o blanco cálido, nunca sobre verde oscuro.

## Color

| Nombre | HEX | Uso | Contraste sobre papel |
|---|---|---|---|
| Verde selva | `#273720` | Color principal: GALOZ, títulos, fondos oscuros | 11.0 : 1 |
| Terracota | `#8B3A1F` | Acento: PLANTS LAB, botones, enlaces | 6.7 : 1 |
| Papel herbario | `#F3EEE7` | Fondo principal en lugar del blanco | — |
| Verde musgo | `#5F6447` | Texto secundario, iconos | 5.4 : 1 |
| Corteza | `#4D321A` | Texto cálido alterno | 10.2 : 1 |
| Tinta | `#2A2411` | Texto largo, una tinta | 13.4 : 1 |
| Arcilla | `#B69C74` | Solo decorativo | 2.3 : 1 |
| Salvia | `#B3B794` | Solo decorativo | 1.8 : 1 |
| Terracota claro | `#D9A07F` | Acento sobre verde selva | 5.6 : 1 sobre verde |

Proporción sugerida: 60 % papel herbario, 25 % verde selva, 10 % tonos de apoyo y 5 % terracota.
Arcilla y salvia no alcanzan el contraste mínimo para texto (4.5 : 1), así que úsalos solo en fondos, bordes e ilustración.

Los valores están en `tokens/colors.json` y `tokens/tokens.css`.

## Tipografía

Ambas son gratuitas en Google Fonts (licencia OFL). Se eligieron por su parecido con el logo; las letras originales son parte de la ilustración.

- **Cormorant Garamond** (600–700) para títulos y nombres de plantas. Es una serif clásica de alto contraste, como GALOZ.
- **Montserrat** (400–600) para texto, botones y etiquetas. En etiquetas va en mayúsculas con espaciado amplio (0.18 em), como PLANTS LAB.

Jerarquía de referencia:

| Nivel | Fuente | Tamaño |
|---|---|---|
| Título principal | Cormorant Garamond 600 | 48–64 px |
| Subtítulo | Cormorant Garamond 600 | 28–32 px |
| Etiqueta | Montserrat 600, mayúsculas, 0.18 em | 12–14 px |
| Texto | Montserrat 400 | 16 px, interlineado 1.6 |

Los nombres científicos van en Cormorant Garamond itálica: *Alocasia cuprea*, *Nepenthes ventrata*.

## Ilustración y fotografía

- Ilustración con línea fina tipo grabado y color apagado, como el logo.
- Fotos con luz natural y suave sobre fondos neutros (madera clara, lino, papel o pared cálida). Evita fondos blancos de estudio y filtros saturados.
- Motivos que se repiten: hojas de aroides, matraces y tubos de ensayo, raíces, macetas de barro.

## Archivos fuente

Los SVG del wordmark y del monograma se generaron a partir de las fuentes, con el texto convertido a trazos, así que no necesitan las fuentes instaladas para verse bien.
