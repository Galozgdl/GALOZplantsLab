Necesito que configures el inventario de mi sitio GALOZ Plants Lab en mi cuenta de Supabase (plan gratuito). Yo inicio sesión cuando me lo pidas; no me pidas contraseñas ni las escribas tú.

Datos que voy a completar antes de que empieces:
- Correos de Gmail de los administradores: [CORREO1@gmail.com], [CORREO2@gmail.com]
- Dominio del sitio: https://[MIDOMINIO.com]

Pasos:

1. Proyecto de Supabase
   - Si no existe, crea un proyecto llamado "galoz-plants-lab", región más cercana a México (por ejemplo East US). Si te pide contraseña de base de datos, genera una y dímela solo a mí al final; no la pongas en ningún otro lado.

2. Base de datos
   - Abre el archivo SQL: https://raw.githubusercontent.com/galozgdl/GALOZplantsLab/main/supabase/inventario.sql
   - Antes de correrlo, reemplaza la línea ('admin1@gmail.com') por los correos de los administradores, en minúsculas, uno por línea: ('correo1@gmail.com'), ('correo2@gmail.com')
   - Pégalo completo en SQL Editor y córrelo. Debe terminar sin errores.
   - Verifica en Table Editor que existen las tablas "admins" (con los correos) e "inventario" (24 filas, todas con etapa in-vitro y estado en-proceso).

3. Login con Google
   a) En Google Cloud Console (https://console.cloud.google.com), con mi cuenta:
      - Crea o elige un proyecto "GALOZ Plants Lab".
      - APIs y servicios > Pantalla de consentimiento de OAuth: tipo Externo, nombre de la app "GALOZ Plants Lab", correo de soporte el mío. Publícala (En producción) para que cualquier cuenta de Google pueda iniciar sesión.
      - Credenciales > Crear credenciales > ID de cliente de OAuth > Aplicación web.
        · Orígenes de JavaScript autorizados: https://[MIDOMINIO.com]
        · URI de redireccionamiento autorizados: https://[ID-DEL-PROYECTO].supabase.co/auth/v1/callback (cópialo exacto desde Supabase > Authentication > Sign In / Providers > Google, campo "Callback URL").
   b) En Supabase > Authentication > Sign In / Providers > Google: actívalo y pega el Client ID y el Client Secret de Google. Guarda.
   c) En Supabase > Authentication > URL Configuration:
      - Site URL: https://[MIDOMINIO.com]
      - Redirect URLs: agrega https://[MIDOMINIO.com]/admin y http://localhost:5173/admin

4. Entrégame solo esto (texto, sin capturas de claves secretas):
   - Project URL (Settings > API, por ejemplo https://xxxx.supabase.co)
   - anon public key (Settings > API, la llave "anon" / "publishable")
   - Confirmación de que el SQL corrió sin errores y cuántas filas tiene "inventario"
   - Confirmación de que Google quedó activado

Reglas:
- No compartas, copies ni muestres la "service_role key" ni el Client Secret de Google fuera de los campos donde van.
- No borres tablas ni datos que ya existan en mi Supabase. Si el SQL marca error, detente y dime el mensaje exacto.
- No cambies nada fuera de lo que dice esta lista.
