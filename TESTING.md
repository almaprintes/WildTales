# TESTING.md — WildTales: El mundo despierta

Este documento resume las pruebas realizadas antes de la entrega, cómo reproducirlas y las limitaciones conocidas.

Las pruebas no fueron solo una revisión visual del código: se ejecutó el juego real dentro de un navegador Chromium automatizado (Playwright), sirviendo los archivos por HTTP tal y como los serviría GitHub Pages, y se simularon toques reales sobre las coordenadas exactas de cada objeto oculto, calculadas de forma independiente a partir del `viewBox` del SVG y del recuadro real en pantalla (para detectar cualquier error de mapeo de coordenadas).

## 1. Suites de prueba y resultado

| Suite | Qué cubre | Resultado |
|---|---|---|
| Flujo de juego completo | Portada → tutorial → mapa → los 3 niveles jugados de principio a fin → dedicatoria → resultado → galería → colección → ajustes → persistencia tras recargar → ayudas → pausa → modo relajado | **42/42 comprobaciones superadas, 0 errores de consola** |
| Editor de niveles | Carga de escena, modo añadir área, arrastrar/mover, redimensionar, edición de campos, reordenar cadena, exportar JSON, validación de forma del JSON, probar nivel dentro del editor, reiniciar prueba, importar JSON | **22/22 comprobaciones superadas, 0 errores de consola** |
| PWA y funcionamiento offline | Validez del manifest, iconos accesibles, registro del service worker, caché precargada (44 archivos), control de la página por el service worker, portada y nivel 1 cargando completamente sin conexión | **15/15 comprobaciones superadas** |
| Despliegue en subcarpeta (simulación de GitHub Pages) | Portada, manifest, scope del service worker, nivel 1 jugado completo, offline y editor de niveles, todo servido desde `/mi-repositorio/` en lugar de la raíz | **8/8 comprobaciones superadas** |

**Total: 87 comprobaciones automatizadas, 0 fallos en la entrega final.**

## 2. Cómo reproducir estas pruebas

Las pruebas usan Playwright (Node.js) contra un servidor HTTP local. No forman parte del juego ni se suben a producción; son solo para verificación.

```
cd wildtales
python3 -m http.server 8000
```

Y en otra terminal, con Playwright instalado (`npm install playwright && npx playwright install chromium`), ejecuta un script que navegue a `http://localhost:8000/index.html`, simule toques sobre las coordenadas de cada objeto (disponibles en `js/data/levels.js`) y compruebe que la interfaz reacciona como se describe en este documento.

## 3. Errores reales encontrados y corregidos durante la verificación

Estas pruebas automatizadas encontraron y permitieron corregir varios errores reales que una revisión solo visual del código no habría detectado:

1. **Elementos `hidden` que no se ocultaban.** Varias clases CSS (overlays, HUD, dedicatoria) fijaban `display: flex`, lo que anulaba el comportamiento por defecto del atributo `hidden` del navegador. Se añadió una regla global `[hidden] { display: none !important; }`.
2. **Coordenadas de toque incorrectas en pantallas con proporción distinta a la ilustración.** El cálculo inicial asumía que el toque relativo al contenedor coincidía con el `viewBox` del SVG, lo cual solo es cierto si tienen la misma proporción. Se corrigió usando `getScreenCTM()` para convertir correctamente coordenadas de pantalla a coordenadas del `viewBox`, y se cambió `preserveAspectRatio` de `slice` (recorta) a `meet` (siempre visible completo) para que ningún objeto pueda quedar fuera de pantalla en proporciones extremas.
3. **Miniaturas rotas (404).** Las miniaturas del mapa y la galería usaban una variable CSS con una URL relativa consumida desde una hoja de estilos externa; las URL relativas dentro de variables CSS se resuelven relativas a la hoja de estilos que las usa, no a la página. Se corrigió resolviendo la URL a absoluta en JavaScript antes de asignarla.
4. **Pantalla de resultado en blanco en niveles sin dedicatoria.** Los datos del resultado se guardaban después de navegar a la pantalla de resultado en vez de antes, así que la pantalla se quedaba vacía la primera vez (excepto en el nivel con dedicatoria, donde la demora de la propia dedicatoria ocultaba el problema). Corregido cambiando el orden.
5. **Toques ignorados justo después de la escena de entrada.** La tarjeta de título de cada nivel se desvanecía visualmente pero seguía bloqueando los toques durante 500 ms más. Corregido con `pointer-events: none` en ese elemento decorativo.
6. **Círculo de revelado con radio negativo (error de consola).** En casos raros, la marca de tiempo de `requestAnimationFrame` puede ser ligeramente anterior a la de `performance.now()` capturada justo antes, lo que producía un valor `t` negativo y, tras la curva de aceleración, un radio negativo. Corregido acotando `t` también por abajo.
7. **El service worker no se registraba nunca en cargas muy rápidas.** El registro esperaba el evento `load` de la ventana, pero en un sitio estático ligero ese evento puede dispararse antes de que el script llegue a añadir el listener, perdiéndolo para siempre. Corregido comprobando `document.readyState` primero.
8. **La recarga podía dejar al jugador en una pantalla rota.** El router restauraba la última pantalla visitada a partir de la URL, incluida la pantalla "juego", que no tiene sentido sin una partida activa en memoria. Corregido para que una carga completa de la página siempre empiece en la portada.

## 4. Comprobaciones manuales adicionales

- Los 44 archivos listados en la caché del service worker (`PRECACHE_URLS`) se verificaron uno a uno con peticiones HTTP directas: todos responden 200.
- Los identificadores de objetos de cada nivel (`js/data/levels.js`) se compararon automáticamente con los identificadores de círculo de máscara (`mask-*`) y de grupo (`obj-*`) de cada SVG: coinciden exactamente en los tres niveles, sin ninguno sobrante ni faltante.
- Los tres archivos SVG de escena se validaron como XML bien formado.
- Todos los archivos `.js` del proyecto (motor, interfaz, datos y editor) se validaron con `node --check` sin errores de sintaxis.

## 5. Limitaciones conocidas

- El campo `penalty` por objeto que genera el editor de niveles se exporta en el JSON pero el motor de juego actual usa una penalización global (`SCORING.wrongTapPenalty` en `js/config.js`), no una penalización por objeto. El campo queda preparado para una futura versión del motor que sí la use.
- El zoom por gesto de pellizco (`js/game/zoom.js`) se ha probado funcionalmente en Chromium de escritorio con eventos de puntero; no se ha podido probar con gestos táctiles multitáctiles reales de un iPhone físico dentro de este entorno, al no disponer de un dispositivo real. La lógica de puntero (`pointerdown/move/up`) es estándar y debería comportarse igual en Safari iOS, pero se recomienda una comprobación manual en un iPhone real antes de un lanzamiento comercial.
- Los tres niveles opcionales descritos en el encargo original (sabana y aurora) no están incluidos en esta primera versión "vertical slice"; la arquitectura de datos (`js/data/levels.js`) ya está preparada para añadirlos siguiendo la sección 8 del README sin tocar el motor.
- Las ilustraciones son vectoriales, originales y de estilo plano/limpio, pensadas para funcionar bien como base de revelado de color y como referencia de composición para animarlas después con Google Flow (sección 14 del README) — no son ilustraciones pintadas a mano de calidad cinematográfica; ese nivel de acabado está pensado para llegar en la fase de animación final.
- No se ha probado la instalación real en un iPhone físico (pantalla de inicio, modo standalone, Dynamic Island) dentro de este entorno de desarrollo; se ha verificado la lógica de detección (`js/pwa.js`) y las meta-etiquetas necesarias, pero se recomienda una verificación manual final en un dispositivo real.

## 6. Pasos para diagnosticar errores

1. Abre el juego con el servidor local (`python3 -m http.server 8000`) y abre las herramientas de desarrollador del navegador (F12 o Cmd+Opt+I en Safari/Chrome).
2. Revisa la pestaña **Console**: cualquier error aparecerá ahí con el archivo y la línea exactos.
3. Revisa la pestaña **Application → Service Workers** para comprobar que está "activated and running", y **Application → Cache Storage** para ver los archivos precargados.
4. Si una escena no carga, comprueba en la pestaña **Network** que el archivo `.svg` correspondiente responde 200 y no 404.
5. Si el progreso no se guarda, comprueba **Application → IndexedDB → wildtales-db** (o `localStorage`, como respaldo).
6. Para depurar el editor de niveles, ábrelo también con la consola visible: cualquier problema al exportar/importar JSON se muestra en el texto de estado bajo los botones, además de en la consola.

## 7. Compatibilidad prevista

- **iOS:** Safari 16+ en iPhone (iOS 16 o superior), como PWA instalada o en pestaña normal. Usa `mask`, `preserveAspectRatio="meet"`, `getScreenCTM()`, Web Audio API, IndexedDB y Service Workers, todo compatible con Safari moderno.
- **Android / escritorio:** funciona igual en Chrome, Edge y Firefox actualizados, aunque el diseño está optimizado primero para pantallas de iPhone en vertical.
- **GitHub Pages:** compatible tanto si se publica en la raíz de un dominio propio como en la subcarpeta habitual de un "project site" (`usuario.github.io/repositorio/`) — probado explícitamente en ambos escenarios.
