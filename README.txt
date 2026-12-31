BETWEEN TWO PERSPECTIVES — PROYECTO COMPLETO

ARCHIVOS (TODOS EN LA RAÍZ DEL REPOSITORIO)
- index.html       Pantalla INVITATION
- style.css        Estilos de INVITATION
- script.js        Verificación original con Supabase y redirección a HOME
- invitation.png   Fondo de INVITATION
- home.html        Introducción de Seu y escenario HOME
- home.css         Estilos de HOME
- home.js          Aceptación de Seu y navegación inicial
- home.png         Fondo de playa de HOME
- seu.png          Ilustración/hoja de personaje de Seu

IMPORTANTE
1. Sube todos estos archivos a la raíz del repositorio GitHub, al mismo nivel que index.html.
2. No pongas home.html dentro de una carpeta. La ruta usada es ./home.html.
3. No cambies la URL, la clave pública ni el nombre de la función Supabase en script.js. Se conservó la configuración que venía en el ZIP más reciente.
4. El código de invitación sigue verificándose en Supabase. No se ha añadido una segunda contraseña.
5. Si Supabase devuelve valid:true, aparece la transición y se abre home.html.
6. En HOME, la primera visita muestra a Seu. La jugadora pulsa I CHOOSE SEU para revelar el escenario de playa.
7. La aceptación se guarda en localStorage. Para volver a probar la presentación, borra la clave btp_seu_character_accepted del almacenamiento local del navegador.

PRUEBA DIRECTA DE DESTINO
Después de publicar, esta URL debe abrir la pantalla HOME:
https://lyaiskra.github.io/Between-Two-Perspectives/home.html

Si START GAME no avanza, mira el mensaje que aparecerá bajo el botón. La validación depende de que la función verify-invitation de Supabase responda con JSON { "valid": true } para el código correcto.
