# Gabriel & Valeria — ¿Quién ama más?

Videojuego web sencillo tipo runner, creado con HTML, CSS y JavaScript. Está preparado como PWA para poder instalarse y jugar sin conexión después de la primera visita con internet.

## Requisitos
- Visual Studio Code
- Un navegador moderno (Chrome recomendado)
- Extensión **Live Server** de VS Code para probarlo localmente

## Abrir y ejecutar
1. Descomprime la carpeta `Quien_Ama_Mas`.
2. Abre Visual Studio Code.
3. Selecciona **File > Open Folder** y elige `Quien_Ama_Mas`.
4. Instala la extensión **Live Server** si todavía no la tienes.
5. Haz clic derecho en `index.html` y selecciona **Open with Live Server**.

No abras `index.html` directamente con doble clic para probar la PWA: el service worker requiere `localhost` o HTTPS.

## Cómo se juega
- Ronda 1: Valeria.
- Ronda 2: Gabriel.
- Toca la pantalla o presiona Espacio / flecha arriba para saltar.
- Recoge corazones (1 punto cada uno).
- Evita piedras y arbolitos.
- Cada ronda termina al chocar con un obstáculo.
- Al final se comparan los corazones.

## Publicar en GitHub Pages
1. Entra a GitHub y crea un repositorio nuevo, por ejemplo `quien-ama-mas`.
2. Puedes dejarlo **Public** si quieres usar GitHub Pages gratis con la configuración estándar.
3. En el repositorio, pulsa **Add file > Upload files**.
4. Sube el contenido de esta carpeta (no subas el ZIP como único archivo: sube `index.html`, `styles.css`, `game.js`, `manifest.webmanifest`, `service-worker.js` y la carpeta `assets`).
5. Pulsa **Commit changes**.
6. Abre **Settings > Pages**.
7. En **Build and deployment**, elige **Deploy from a branch**.
8. Selecciona la rama `main` y la carpeta `/(root)`, y pulsa **Save**.
9. Espera a que GitHub Pages publique el sitio. El enlace aparecerá en esa misma sección, con formato `https://TU-USUARIO.github.io/quien-ama-mas/`.

## Uso sin internet
- Primero abre el enlace publicado con internet y espera a que cargue completamente.
- Después, desde Chrome, usa **Agregar a pantalla de inicio** o **Instalar aplicación** si aparece.
- Abre el juego al menos una vez desde el acceso directo.
- Luego puedes activar modo avión y probarlo.
- La primera carga necesita internet. Los archivos principales quedan guardados por el service worker.

## Personalización
- `assets/valeria.png` y `assets/gabriel.png`: imágenes de los personajes.
- `styles.css`: colores, tipografías, tamaños y pantallas.
- `game.js`: física del salto, obstáculos, corazones, puntuaciones y rondas.
- `index.html`: textos y estructura de las pantallas.

## Nota sobre esta primera versión
Esta es una primera versión funcional para probar la mecánica y el flujo completo. Los personajes usan la referencia pixel-art aprobada como sprites estáticos; más adelante se pueden sustituir por sprites animados diseñados a partir de las fotografías definitivas. El fondo de juego es monocromático y los corazones conservan su color.
