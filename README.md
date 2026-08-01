# WildTales: El mundo despierta

Un juego móvil de **búsqueda visual narrativa**. Cada nivel es una gran ilustración de un ecosistema que empieza en tinta desaturada. Recibes una sola pista poética a la vez — nunca una lista — y al tocar el lugar correcto de la escena, el color regresa, suena una pequeña recompensa y aparece la siguiente pista de la cadena. Al completar la cadena, todo el ecosistema recupera el color y cobra vida.

Es una **PWA (Progressive Web App)**: no necesita tienda de aplicaciones, no tiene servidor, no usa claves API ni bases de datos externas, y funciona sin conexión una vez instalada. Todo el sonido se genera con Web Audio API (no hay archivos de audio que descargar) y toda la ilustración es SVG original.

**Versión actual:** v0.1.0

---

## 1. Qué incluye esta versión

- Motor de juego completo (temporizador, cadena de pistas, combos, ayudas, revelado de color, animación final).
- **3 niveles jugables completos**: *El bosque despierta*, *El secreto del río*, *Viaje hacia el océano*.
- Mapa de mundo, galería de escenas, colección de animales, ajustes, tutorial breve.
- Modo relajado (sin límite de tiempo) y varias opciones de accesibilidad.
- Guardado local del progreso (IndexedDB con respaldo en localStorage).
- PWA instalable en iPhone, con caché offline versionada.
- **Editor de niveles** completo en `tools/level-editor.html`.
- Una dedicatoria especial oculta en el primer nivel.

## 2. Cómo probarlo ahora mismo (sin subir nada a internet)

Los navegadores bloquean `fetch()` de archivos locales abiertos con doble clic (protocolo `file://`), y el juego usa `fetch()` para cargar las ilustraciones SVG de cada nivel. Por eso, para probarlo en un ordenador necesitas un servidor local muy simple (no hace falta instalar nada complicado):

**Con Python (ya viene instalado en Mac):**
```
cd wildtales
python3 -m http.server 8000
```
Abre `http://localhost:8000` en el navegador.

**Alternativa sin terminal:** sube la carpeta directamente a GitHub Pages siguiendo la sección 4 y pruébalo desde la URL pública — es la forma más sencilla si no quieres usar la terminal en absoluto.

> El **editor de niveles** (`tools/level-editor.html`) es la única parte que si puedes abrir con doble clic directamente, sin servidor, porque carga las imágenes con un selector de archivos en vez de `fetch()`.

## 3. Cómo abrirlo localmente en tu ordenador

1. Descomprime el ZIP. Debe verse `index.html` en la carpeta principal.
2. Sigue el paso 2 (servidor local) y abre `index.html` desde `http://localhost:8000`.

## 4. Cómo subirlo a GitHub

No hace falta saber usar la terminal.

1. Entra en [github.com](https://github.com) y crea una cuenta si no tienes una.
2. Pulsa **New repository** (Nuevo repositorio). Ponle un nombre, por ejemplo `wildtales`. Puede ser público.
3. Una vez creado, pulsa **Add file → Upload files**.
4. Arrastra **todo el contenido** de la carpeta descomprimida (no la carpeta en sí, sino lo que hay dentro: `index.html`, `css/`, `js/`, etc.) a la ventana de subida.
5. Baja hasta el final y pulsa **Commit changes**.

## 5. Cómo activar GitHub Pages

1. En tu repositorio, entra en **Settings** (Ajustes).
2. En el menú lateral, entra en **Pages**.
3. En "Build and deployment", elige **Deploy from a branch**.
4. En "Branch", elige **main** y la carpeta **/ (root)**.
5. Pulsa **Save**.
6. Espera uno o dos minutos. GitHub mostrará la URL pública (algo como `https://tu-usuario.github.io/wildtales/`).
7. Abre esa URL — el juego debería cargar directamente.

El proyecto usa **rutas relativas en todos los archivos** (nunca rutas que empiecen por `/`), así que funciona igual tanto si lo publicas en la raíz de un dominio como si GitHub Pages lo sirve dentro de una subcarpeta (`tu-usuario.github.io/wildtales/`), que es el caso más habitual.

## 6. Cómo instalarlo en iPhone

1. Abre la URL de GitHub Pages en **Safari** (tiene que ser Safari, no Chrome).
2. Toca el botón **Compartir** (el cuadrado con una flecha hacia arriba).
3. Elige **Añadir a pantalla de inicio**.
4. Confirma el nombre y toca **Añadir**.
5. Abre WildTales desde su icono, como cualquier otra app. A partir de ahí funciona en pantalla completa y también sin conexión.

Esta misma explicación está disponible dentro del propio juego en Ajustes → Instalar en iPhone.

## 7. Cómo actualizar la caché tras publicar cambios

El service worker (`service-worker.js`) guarda una copia de todos los archivos para que el juego funcione sin conexión. Si subes cambios y no cambias la versión, los jugadores seguirán viendo la versión antigua durante un tiempo.

Para forzar la actualización:

1. Abre `service-worker.js` y sube el número de `CACHE_VERSION` (por ejemplo `wildtales-v0.1.1`).
2. Abre `js/config.js` y sube `GAME_VERSION` y `CACHE_VERSION` al mismo número.
3. Sube los cambios a GitHub.

La próxima vez que alguien abra el juego, el service worker detectará la nueva versión, descargará los archivos actualizados y borrará la caché antigua automáticamente.

## 8. Cómo añadir niveles nuevos

1. Abre `tools/level-editor.html` (puedes abrirlo con doble clic, no necesita servidor).
2. Sigue las instrucciones del propio editor: carga una escena, añade objetos, escribe las pistas, ordena la cadena.
3. Pulsa **Exportar JSON** y luego **Copiar**.
4. Abre `js/data/levels.js` y pega el nivel como un nuevo elemento dentro del array `LEVELS`, con un `order` correlativo al siguiente número disponible.
5. Guarda tu ilustración SVG en `assets/scenes/` con el nombre que hayas indicado en el campo "Ruta de la escena" del editor.

El motor del juego no necesita ningún cambio adicional: en cuanto el nivel existe en `levels.js`, aparece en el mapa (bloqueado hasta completar el nivel anterior).

## 9. Cómo cambiar las ilustraciones

Cada escena es un único archivo SVG en `assets/scenes/` con esta estructura interna:

- `<g id="colorLayer">`: la ilustración a todo color. Cada objeto que se puede encontrar es un `<g id="obj-IDENTIFICADOR">` con un atributo `data-anim="nombre-de-animación"`.
- `<mask id="revealMask">`: un círculo por objeto (`id="mask-IDENTIFICADOR"`, mismo identificador que el objeto), que empieza con radio 0 y crece cuando se encuentra el objeto.
- `<g id="inkLayer">`: reutiliza la capa de color con un filtro de desaturación y la máscara aplicada — es lo que se ve "sin descubrir".

Si sustituyes una ilustración, mantén exactamente los mismos identificadores (`obj-...` y `mask-...`) que ya usa el nivel en `levels.js`, o el revelado de color no encontrará el objeto correspondiente.

## 10. Cómo configurar las áreas táctiles

Las áreas táctiles se definen en `js/data/levels.js`, dentro de cada objeto: `x`, `y`, `width`, `height` (todo en fracciones de 0 a 1 sobre el tamaño de la escena) y `revealRadius` (radio del círculo de revelado, también de 0 a 1). El editor de niveles genera estos valores visualmente — es la forma más sencilla de ajustarlos, en vez de calcularlos a mano.

## 11. Cómo usar el editor de niveles

Ábrelo con doble clic en `tools/level-editor.html`. Incluye sus propias instrucciones desplegables ("Instrucciones rápidas") en la parte superior. En resumen: carga una imagen, activa "Añadir área", toca la escena para crear objetos, rellena sus datos, ordena la cadena, pruébalo con el botón "Probar nivel" y exporta el JSON cuando esté listo.

## 12. Cómo añadir audio

Todo el sonido del juego (efectos y ambientes) se genera con Web Audio API en `js/audio.js` — no hay archivos de audio que gestionar. Si quieres añadir un sonido nuevo, añade un método a la clase `AudioEngine` siguiendo el patrón de los existentes (osciladores + envolvente de ganancia). Si en el futuro prefieres usar archivos de audio grabados, puedes añadir un `<audio>` o un `AudioBufferSourceNode` cargando un archivo desde `assets/audio/` — la carpeta ya existe preparada para eso.

## 13. Cómo añadir vídeos finales (tras generarlos con Google Flow)

Cada nivel tiene un campo `finalVideo` en `js/data/levels.js`, inicialmente `null`. Si generas un vídeo con Google Flow (ver sección siguiente):

1. Guarda el archivo de vídeo (formato `.mp4`, ligero, en bucle o de unos 8 segundos) dentro de `assets/video/`.
2. Cambia `finalVideo: null` por `finalVideo: "assets/video/nombre-del-archivo.mp4"` en el nivel correspondiente.
3. El motor del juego reproducirá automáticamente ese vídeo en la animación final en vez de la animación interna. Si `finalVideo` es `null`, se sigue reproduciendo la animación interna (revelado completo + micro-animaciones), así que no es obligatorio tener vídeo para que el nivel funcione.

## 14. Cómo generar las animaciones finales con Google Flow

Usa estos prompts como punto de partida — están escritos para preservar la composición, las especies y el estilo visual exactos de cada ilustración, y para durar unos 8 segundos con movimiento sutil y cinematográfico.

### Nivel 1 — El bosque despierta

```
Animate this finished illustrated forest ecosystem without changing its
composition, species, characters, camera angle or visual style. Gentle
wind moves the oak leaves and the bramble bush. The fox breathes calmly
and turns its head slightly. The bee flies a small slow circle near the
flowers. Soft light filters through the canopy. Use subtle cinematic
camera movement only. Preserve every animal, plant and object exactly as
drawn. No new animals, no morphing, no text, no cuts, no abrupt reframing.
Seamless 8-second loopable animation.
```

### Nivel 2 — El secreto del río

```
Animate this finished illustrated mountain river ecosystem without
changing its composition, species, characters, camera angle or visual
style. The cloud drifts very slowly. The stream and river flow naturally
downhill. The trout swims gently against the current. The otter's head
moves slightly as if breathing. The dragonfly's wings flutter softly. Use
subtle cinematic camera movement only. Preserve every animal, plant and
object exactly as drawn. No new animals, no morphing, no text, no cuts,
no abrupt reframing. Seamless 8-second loopable animation.
```

### Nivel 3 — Viaje hacia el océano

```
Animate this finished illustrated beach and coral reef ecosystem without
changing its composition, species, characters, camera angle or visual
style. The wave rolls gently onto the shore. The baby turtle inches
slowly toward the water. The adult turtle glides slowly through the
water. The cleaner fish darts in small quick movements near the coral.
Use subtle cinematic camera movement only. Preserve every animal, plant
and object exactly as drawn. No new animals, no morphing, no text, no
cuts, no abrupt reframing. Seamless 8-second loopable animation.
```

**Reglas comunes que ya incorporan los tres prompts:** no cambiar la composición, no añadir animales nuevos, no eliminar ningún objeto, no alterar especies, no cambiar el estilo visual, no deformar a los animales, no introducir texto, no crear cortes, no cambiar el encuadre de forma brusca, no generar *morphing*, movimiento sutil y cinematográfico, duración aproximada de 8 segundos.

## 15. Cómo cambiar el nombre del juego

Busca y reemplaza `WildTales: El mundo despierta` y `WildTales` en: `index.html` (título, meta etiquetas), `manifest.webmanifest` (`name`, `short_name`), `js/config.js` (`GAME_NAME`), y opcionalmente en `README.md`/`CHANGELOG.md`.

## 16. Cómo cambiar la dedicatoria

La dedicatoria vive en `js/data/levels.js`, en el campo `dedication` del nivel `forest-awakens`. Cámbiala por el texto que quieras — si la dejas como `null`, ese nivel no mostrará ninguna dedicatoria. Se muestra automáticamente solo la primera vez que se completa ese nivel, y después puede volver a verse desde la Galería, en la ficha del nivel, con el botón "Ver dedicatoria".

## 17. Cómo cambiar la versión

Actualiza `GAME_VERSION` en `js/config.js` (se muestra en la portada y en créditos) y sigue la sección 7 para invalidar correctamente la caché offline.

## 18. Cómo publicar una actualización

1. Haz tus cambios localmente y pruébalos con el servidor local (sección 2).
2. Sube el número de versión y de caché (sección 7).
3. Sube los archivos modificados a GitHub (puedes volver a usar "Upload files" y arrastrar solo los archivos que cambiaron, o sustituir el repositorio entero).
4. Espera un minuto a que GitHub Pages despliegue los cambios.
5. Añade una línea nueva en `CHANGELOG.md` describiendo lo que cambió.

## 19. Estructura del proyecto

```
wildtales/
  index.html
  manifest.webmanifest
  service-worker.js
  favicon.ico
  README.md · TESTING.md · PRIVACY.md · LICENSE · CHANGELOG.md
  css/            base, juego, animaciones, responsive, accesibilidad
  js/
    app.js, router.js, state.js, storage.js, audio.js, pwa.js, config.js
    ui/           pantallas, diálogos, HUD, mapa, galería, iconos
    game/         motor de juego, temporizador, cadena, revelado, zoom...
    data/         niveles, animales, logros, ajustes por defecto
  assets/
    scenes/       las 3 ilustraciones SVG (bosque, río, océano)
    icons/        iconos de la PWA
    ui/           reservado para recursos gráficos de interfaz adicionales
    video/        reservado para vídeos finales generados con Google Flow
  tools/
    level-editor.html/.js/.css   editor de niveles autónomo
```

## 20. Checklist comercial (preparado, no implementado)

El código está preparado para añadir en el futuro, si se desea, sin que sea necesario ningún cambio de arquitectura:

- [ ] Compra única para quitar anuncios
- [ ] Paquetes de mundos adicionales
- [ ] Álbum premium de galería
- [ ] Versión infantil (ajustes de contenido)
- [ ] Cosméticos (marcos de galería, temas de interfaz)
- [ ] Animaciones especiales adicionales
- [ ] Anuncios recompensados opcionales (nunca obligatorios)

**Esta versión no implementa ningún pago real, ningún anuncio, ninguna caja de botín y ninguna energía o espera artificial.** El sistema de ayudas (`js/data/settings.js`, `state.js`) ya funciona como una economía interna ganable jugando, lista para conectarse a un sistema de recompensas el día que se desee, sin rediseñar nada.

## 21. Créditos

Diseño, código, ilustración vectorial original y sonido creados para este proyecto. Hecho con cariño para Saray.
