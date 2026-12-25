# GALOZ Plants Lab — seguimiento del despliegue

Entradas de la más reciente a la más antigua. Cada entrada: fecha, alcance, archivos, pruebas reales, commit/estado de Git, estado de producción y siguiente paso.

## Orden de imágenes por planta y etapa · 24 de diciembre de 2026 (Guadalajara)

Preparación en rama aislada `dev-orden-fotos` desde `main` cfb9fded: `dev` conserva el piloto de Clip pausado y no coincide con producción; esta separación evita promover pagos u otros cambios no solicitados. La administración permite mover cada imagen antes/después, incluso la ilustración original, sin permitir eliminarla. La primera imagen visible será la portada; la galería real mantiene sólo fotografías. Las fotos nuevas que no figuran en el orden guardado aparecen después de las imágenes ordenadas, y Quitar retira del catálogo de forma reversible, sin borrar objetos de Storage.

Archivos: `src/admin/Fichas.jsx`, `src/lib/fichas-catalogo.mjs`, `src/context/Catalogo.jsx`, `src/components/Catalogo.jsx` y `Galeria.jsx`. El SQL aditivo `supabase/orden-fotos-catalogo.sql` guarda el orden por planta/etapa e incluye control de revisión y RLS mediante `es_admin()` existente; no altera inventario ni cobros. Las rutas estables conservan el orden aun cuando se renuevan enlaces firmados.

Validación local: 26 pruebas aprobadas, compilación normal y compilación con configuración Supabase ficticia y base `/GalozPlantsLab/` aprobadas. Se agregaron pruebas SQL aisladas de permisos y protección de ilustración a CI. En navegador Chromium con API local ficticia, panel probado a 390 y 1280 px: mover la ilustración, recargar, retirar/restaurar una foto; además, a 1280 px se subió una foto de prueba y se comprobó la portada del catálogo y acceso a la ilustración. CI Validate 51645130322 y GALOZ permisos 51645130404 aprobadas sobre `6778482`. El titular autorizó publicar el 24/12 a las 13:00 (Guadalajara). Se aplicó la migración aditiva a Supabase y se verificaron RLS, tres políticas, acceso de lectura público sin escritura anónima ni eliminación autenticada, 27 filas de inventario y 2 administradores antes/después. La tabla de orden está vacía. PR #7 integrada en `main` (`a0a9e87`), árbol idéntico al candidato validado. Paquete web de producción compilado (26 pruebas) con base `/GalozPlantsLab/`, únicamente cliente de inventario, `assets/index-DfClw_iE.js`, ZIP SHA-256 `74424c354865659c180316f65f5a78aab3e6de0f4f2118563ccd4fd5205ccd24`. Publicado en GoDaddy el 24/12 a las 18:20 (Guadalajara), desde HAROGL. Se comprobó el ZIP por SHA-256 antes de extraerlo, se guardaron index.html y .htaccess en respaldo privado y se conservaron assets previos, imágenes de marca y configuración. Index instalado atómicamente; SHA-256 del archivo en hosting `e1d864592ac5192b87898ad79573056db4707344d8d89c7a5314c1c0fe95d3bb`. `.htaccess` sin cambios. HTTPS devolvió 200 en index y /admin, ambos referencian el nuevo entry; `assets/index-DfClw_iE.js` y `assets/Admin-DDE2lsjx.js` devolvieron 200 con `text/javascript` y bytes idénticos a los publicados. En navegador real se verificó catálogo cargado, sesión del titular y edición de Monstera deliciosa White Monster: ilustración protegida, flechas, foto visible, opción Quitar foto y selección de nueva imagen. Sin modificar fotos, orden, inventario, precios, permisos existentes ni pagos reales. La edición persistente se ensayó con datos ficticios; la validación física en iPhone queda pendiente.

## Usuarios y permisos en producción · 21 de diciembre de 2026 (Guadalajara)

[PR #6](https://github.com/Galozgdl/GALOZplantsLab/pull/6) integrado en `b0597e6`. Pasaron 22 pruebas y la verificación de permisos en Supabase aislado. [Paquete de producción](https://github.com/Galozgdl/GALOZplantsLab/actions/runs/50959944583): Google es el único proveedor OAuth activo, con correo como método separado; el nuevo panel requiere una sesión OAuth del perfil de Google más autorización en base de datos.

Se aplicó `supabase/galoz-accesos.sql` en producción y se verificaron las tres reglas de gestión, las dos cuentas conservadas y las 25 filas de inventario. Se verificó el ZIP en GoDaddy, se respaldaron `index.html` y `.htaccess` fuera del sitio, y se dejó intacta la configuración de pagos. Con la sesión real del titular se abrió Administración → Usuarios y permisos y se comprobó la lista y que el titular está protegido. No se cambió el permiso de ninguna cuenta real ni se probó un nuevo inicio de sesión desde la cuenta del editor durante este despliegue.

## Fotos de catálogo JPEG/WebP en producción · 21 de diciembre de 2026 (Guadalajara)

[PR #5](https://github.com/Galozgdl/GALOZplantsLab/pull/5) integrado en `df3e008`. [Validación de almacenamiento HTTP](https://github.com/Galozgdl/GALOZplantsLab/actions/runs/50946937739/job/157276622584) en un Supabase aislado: alta administradora JPEG/WebP, lectura por enlace firmado y ocultar/restaurar; se mantienen rechazos para no administradores, formato PNG como salida y tamaño superior a 2 MiB. La compilación conserva la cotización sin pagos de `main`.

Se aplicó `supabase/fotos-catalogo-jpeg.sql` antes de activar el cliente: JPEG y WebP permitidos en el bucket privado de 2 MiB, sin modificar las 25 filas de inventario. Se verificó el ZIP, se respaldó la página anterior fuera del sitio y se conservó `.htaccess`. GoDaddy sirve `assets/index-DZfZoNO2.js`; catálogo y pantalla de acceso a Administración verificados en HTTPS. Pendiente comprobar el selector Fotos de un iPhone físico; no se usaron fotos reales en producción. Clip y Mercado Pago siguen pausados.

## Publicación verificada · 21 de diciembre de 2026 (Guadalajara)

GoDaddy: [cotización por WhatsApp sin proveedor de pago](https://github.com/Galozgdl/GALOZplantsLab/pull/4) publicada desde `b69954e`, integrada a `main` en `10f9779`. [Compilación y pruebas](https://github.com/Galozgdl/GALOZplantsLab/actions/runs/50909407594) con base `/GalozPlantsLab/` y solo el cliente de inventario; configuración comercial legada desactivada. Se verificaron el ZIP y sus archivos, se respaldaron `index.html` y `.htaccess` fuera del directorio público y se conservó `.htaccess` en producción. Se instalaron los assets nuevos antes de sustituir `index.html`.

En el sitio público se confirmó la ausencia de selector de pago y se preparó un borrador con datos ficticios. No se abrió WhatsApp, no se envió un mensaje, ni se cobró o reservó inventario. Clip y Mercado Pago permanecen pausados. La [mejora de fotos para Safari](https://github.com/Galozgdl/GALOZplantsLab/pull/5) pasó CI por separado; se publicó después de esta cotización, como consta en la entrada anterior.

## Publicación verificada · 19 de diciembre de 2026 (Guadalajara)

GoDaddy sirve el paquete del commit `21ef647`: menú adaptable, logos, botón Administración, editor de una ficha por vez con Agregar/Editar/Eliminar (retiro reversible), y revisión de cotizaciones abiertas. [Validación del paquete](https://github.com/Galozgdl/GALOZplantsLab/actions/runs/50517753224). La migración aprobada `archivar_fichas_catalogo` se verificó antes de activar: columna booleana no nula, regla de acceso a fotos actualizada, 25 filas de inventario y 2 administradores. No se borraron filas ni archivos.

Se respaldó el sitio y se conservó el `.htaccess` de GoDaddy. HTTPS sirvió `assets/index-obq7mzu8.js` en catálogo y `/admin`; SHA-256 `0daa6c970825711089434baccec0fb9df550f2f4e2a68405c4fa7c8c7846c9e6` verificado. En navegador se comprobó la carga de ambos logos, el menú desplegable a 390×720, el enlace al panel autenticado y sus botones Agregar planta, Editar, Eliminar y Cancelar; no se guardó ni retiró ninguna ficha real durante la prueba. El control de una ficha a la vez no cubre el formulario independiente de existencias.

## Menú y acceso a Administración · 19 de diciembre de 2026 (Guadalajara)

El encabezado se mantiene visible al desplazarse. En pantallas estrechas, el menú abre con fondo papel, se ajusta a la altura disponible y se cierra al elegir sección o con Escape. El botón Administración entra al panel existente, sin modificar Google ni los permisos. El monograma y el logo oficial conservan su diseño: las rutas ahora respetan la base de despliegue, incluso bajo `/GalozPlantsLab/`.

Archivos: `src/components/Header.jsx`, `Carrito.jsx`, `Footer.jsx`, `Historia.jsx` y `src/index.css`. Pasaron 19 pruebas, compilación Vite y navegación en Chrome a 320×600, 676×650, 676×375 y 1440×900 con configuración local ficticia: logos cargados, menú sin desbordamiento, enlaces funcionales y llegada a «Entrar con Google». No se inició sesión en Google ni se tocaron permisos, inventario o cPanel. Base de trabajo: `839ede2`; solo dev. Antes de publicar el candidato completo sigue pendiente la aprobación de la migración de archivo reversible de fichas.

## Revalidación de cotizaciones abiertas · 18 de diciembre de 2026 (Guadalajara)

En dev, al retirar una planta cambia el carrito en tiempo real: una cotización abierta no permite continuar si ya no hay plantas/zona, no se alcanza el mínimo o cambió lo que el cliente revisó. El cliente puede volver al carrito sin perder los datos del formulario. Se mantiene «Cotizar» para precios desconocidos. No cambia la migración de fichas, el flujo de WhatsApp ni los datos de producción. Validación local: 19 pruebas, compilación Vite y navegador con retiro de una y de ambas plantas, bloqueo de salida y retorno al formulario con los datos intactos. No se envió ninguna cotización.

## Agregar, editar y eliminar una ficha a la vez · 18 de diciembre de 2026 (Guadalajara)

En dev: formulario por acción, protección contra doble envío y regreso a la lista al guardar. Eliminar retira del catálogo/galería con confirmación y permite restaurar sin borrar existencias, precios ni archivos. La migración `supabase/archivar-fichas-catalogo.sql` debe ir antes del frontend. No usar una versión web que ignore fichas retiradas para revertir una vez que existan: podría volver a mostrar plantas y fotos retiradas. Pruebas antes de publicar: 16 de Node; migración y permisos en Postgres desechable; flujo de alta con doble clic, edición, cancelación, retiro y restauración en navegador con datos ficticios; revisión a 390 px. No modificar ni borrar filas de producción como parte de una prueba.

## Catálogo administrable publicado · 18 de diciembre de 2026 (Guadalajara)

Publicado en GoDaddy desde `181d697` ([PR #1](https://github.com/Galozgdl/GALOZplantsLab/pull/1)). Administración permite editar precios en MXN por planta y etapa, crear o editar fichas y subir, ocultar y restaurar fotos. Sin precio, el catálogo muestra «Cotizar». Se aplicaron solo las dos migraciones aditivas de catálogo: 25 registros de inventario y 2 administradores antes y después, sin editar existencias. Las tablas nuevas quedaron vacías y el bucket de fotos, privado.

Pasaron 16 pruebas del repositorio y el ensayo de migraciones y permisos en SQL con datos ficticios. En producción se verificaron catálogo, galería con 67 fotos, panel administrativo con sesión y entrega HTTPS del JS exacto `index-CTSwPp57.js` (SHA-256 `f3c1636c32a4eeb17e3620b1eba856572b1cbc2bd3860d8fb4ecf25de71f9eea`). No se guardó un precio ficticio ni se subió una foto de prueba al sitio público.

Se compila con base `/GalozPlantsLab/` y solo la configuración pública del inventario. El ZIP final y el respaldo verificado `before.tgz` quedaron fuera de la raíz pública en el hosting. Se preservaron `.htaccess`, los archivos de marca/fotos y los assets previos; la portada se reemplazó tras instalar los nuevos assets. Para revertir el frontend, restaurar la portada desde el respaldo sin eliminar las tablas, fotos ni datos nuevos.

## Respaldo en Git del inventario conectado · 11 de diciembre de 2026

Se conciliaron en `dev` los fuentes del inventario incorporado en el paquete del 7 de diciembre, sin reemplazar los cambios de catálogo existentes. Se creó un cliente dedicado al inventario; las lecturas usan columnas explícitas, el panel usa permisos de administrador y redirección compatible con subcarpetas, y las ediciones no incluyen datos de identidad del operador. La integración no activa pedidos ni cambia su flujo. La migración genérica de permisos y las pruebas sintéticas quedan versionadas; no se guardaron archivos de entorno, credenciales, datos ni ZIP.

Verificación previa del paquete: compilación Vite correcta, catálogo publicado con inventario y ruta `/admin` visible. En este respaldo, 2/2 pruebas enfocadas de inventario pasaron en la fuente conservada; ejecutar CI del commit de `dev` antes de integrarlo. El inicio de sesión mediante Google no se dio por probado. No se volvió a desplegar ni se cambiaron `main`, el proveedor de autenticación o los datos del sitio en esta tarea.

## "Plantas raras" → "plantas exóticas" · 6 de diciembre de 2026

Pedido del propietario: el laboratorio se describe como de **plantas exóticas**. Cambiado en portada, capítulo "Qué cultivamos", lema del pie, preguntas frecuentes, meta descripción (`index.html`) y guía de marca. Pruebas: `npm test` 6/6, build correcto, `dist` sin "plantas raras". Publicado en `dev` y `main`; zip regenerado.

## Estructura maestra y continuidad · 6 de diciembre de 2026

Se agregó la estructura usada en los demás desarrollos del propietario (referencia: ILYTM): `SYSTEM_PROMPT.md`, `AGENTS.md`, `docs/` (ALCANCE, PENDIENTES, SEGUIMIENTO_DESPLIEGUE, ARQUITECTURA, IDENTIDAD_VISUAL, PROMPT_CONTINUIDAD, PROMPT_SUPABASE, evidencias), `.github/workflows/ci.yml`, `tests/catalogo.test.mjs`, `scripts/` (conversión de fotos y mapa), `.env.example`. Ramas: se crea `dev` como rama de trabajo; `main` queda como producción; `web` queda como histórica, ya integrada en `main`, sin uso. Pruebas: `npm test` 6/6 y `npm run build` correctos. Sin cambios de comportamiento del sitio. Siguiente paso: Supabase del propietario.

## Inventario con login de Google · 6 de diciembre de 2026

`f3dfd2c` en `main`. Panel `/admin` (`src/admin/Admin.jsx`), `src/data/inventario.js`, insignia en catálogo, `supabase/inventario.sql`. Pruebas: SQL corrido dos veces en Postgres 16 local con `auth.jwt()` simulado: 24 filas en proceso/in vitro; correo no autorizado no cambia filas; administrador sí (y se actualiza `actualizado`); `anon` solo lee y no puede insertar. `/admin` sin llaves muestra el aviso (captura en `docs/evidencias/admin-sin-supabase.png`). **Login de Google no probado**: falta el proyecto de Supabase del propietario. También: la planta flotante se oculta antes del catálogo.

## Precios → "Cotizar" · 6 de diciembre de 2026

`f13c79f` en `main`. Tarjetas, carrito ("Mi cotización"), formulario y mensaje ("Quiero cotizar", "a cotizar"). Prueba: flujo completo en navegador con datos ficticios; mensaje generado correcto al 523310395341.

## Logo, galería, WhatsApp, redes y pagos · 6 de diciembre de 2026

`c6b3580` en `main`. Logo oficial restaurado en portada; galería de 67 fotos; WhatsApp 33 1039 5341; Instagram y Facebook; forma de pago Clip/Mercado Pago; todos los campos obligatorios; folio local. Prueba: formulario vacío marca 8 errores; lleno abre WhatsApp con el mensaje (ejemplo en el hilo del propietario).

## Textos sin carnívoras, tillandsias ni aroides; 4 especies · 6 de diciembre de 2026

`d2339c1`, `fecccf3` en `main`. Sección "Qué cultivamos" con Philodendron, Monstera, Alocasia y Anthurium. Verificado con grep sobre `src`, `brand` y `dist`.

## Paso a producción (`main`) · 6 de diciembre de 2026

A petición del propietario ("manda a producción… no crees versiones") se hizo fast-forward de `web` a `main`. Desde entonces `main` es producción y se genera `galoz-web-cpanel.zip` en cada publicación. La subida a GoDaddy la hace el propietario.

## Catálogo completo y plantas ilustradas · 6 de diciembre de 2026

`a9aa8e9`, `773553d`. 24 plantas con fotos asignadas por el propietario (mapa en `scripts/mapa-fotos.json`; las etapas las dedujo Claude de cada foto). Ilustraciones procedurales por especie y etapa; Monstera White Monster como planta principal animada.

## Sitio inicial e identidad · 6 de diciembre de 2026

`f99c85c`, `25d784a` (identidad en `brand/`), `7285fb0`, `aa40365`, `f248021` (sitio con estructura de garhel.softcorp-mx.com, `.htaccess` para cPanel, catálogo por etapas).
