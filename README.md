# Regalito

Página estática (HTML, CSS y JavaScript, sin dependencias ni compilación).

- Texto de la carta: `index.html`
- Motor 3D en WebGL: `js/motor.js`; ramo: `js/ramo.js`; caja de la portada: `js/caja.js`
- Papel antiguo de la carta: `js/pergamino.js`
- Música de fondo: `audio/canon.mp3` (se cambia en la etiqueta `<audio>` de `index.html`)
- Versos bajo el ramo: `VERSOS` en `js/main.js`
- Frases al tocar las flores: `js/main.js`

Para verla en tu computadora: `npx serve .`

En Vercel: importar el repositorio con Framework Preset "Other" y sin comando de build.
