# Mosaico de webs

Pulsa **Añadir pantalla**, escribe una dirección web en su barra y pulsa **Ir**. Puedes mantener hasta diez pantallas, cambiar la dirección de cada una o quitarla individualmente. Puedes repetir una dirección. Al introducir un dominio sin protocolo se utiliza HTTPS.

Cada pantalla muestra la dirección en un marco del navegador. Algunos sitios impiden que otros dominios los muestren dentro de un marco. Las páginas HTTPS también pueden bloquear contenido HTTP. El enlace del pie de cada pantalla abre la dirección original en otra pestaña.

## GitHub Pages

Al pegar el enlace de un canal de Twitch, el mosaico carga su reproductor y su chat oficiales. Se puede abrir la página original con el enlace del pie.

Descomprime el ZIP y sube `index.html`, `monitor.css` y `monitor.js` a la raíz del repositorio. En **Settings → Pages**, elige **Deploy from a branch**, selecciona tu rama y la carpeta **/(root)** y pulsa **Save**.

Para probarlo en tu equipo, ejecuta `python -m http.server 8000` en la carpeta descomprimida y abre `http://localhost:8000`.
