# Changelog

Todas las novedades importantes de WildTales: El mundo despierta se documentan en este archivo.

## [0.1.0] — Primera versión jugable

### Añadido
- Motor de juego completo: temporizador configurable, cadena de pistas narrativas, combos, sistema de ayudas (susurro, brújula, destello, tiempo natural), puntuación por estrellas y modo relajado sin límite de tiempo.
- Tres niveles completos y jugables de principio a fin: *El bosque despierta*, *El secreto del río* y *Viaje hacia el océano*, cada uno con su propia ilustración SVG, cadena de 6–7 descubrimientos y frase final.
- Revelado de color progresivo mediante máscaras SVG, con micro-animaciones propias por objeto encontrado y animación final de cierre de nivel.
- Interfaz completa: portada, tutorial breve, mapa de mundo, HUD de partida, pausa, resultado, galería de escenas, colección de animales, ajustes, créditos, privacidad y ayuda de instalación en iPhone.
- Guardado local de progreso mediante IndexedDB (con respaldo en localStorage): niveles, estrellas, mejores tiempos, combos, ayudas, favoritos, colección y ajustes.
- PWA instalable en iPhone con manifest, service worker y caché offline versionada, con rutas relativas compatibles con GitHub Pages tanto en la raíz como en subcarpeta.
- Opciones de accesibilidad: modo sin límite de tiempo, alto contraste, reducir animaciones, texto grande, desactivar penalizaciones, vibración opcional.
- Editor de niveles autónomo (`tools/level-editor.html`) con creación/edición/reordenación de áreas táctiles, importación y exportación de JSON compatible con el motor, y modo de prueba integrado.
- Dedicatoria especial oculta en el primer nivel, visible solo la primera vez y recuperable después desde la galería.
- Sonido completo (música ambiental y efectos) generado en tiempo real con Web Audio API, sin archivos de audio externos.
- Documentación completa: README, TESTING, PRIVACY y LICENSE, incluyendo prompts específicos por escena para generar animaciones finales con Google Flow.

### Notas
- Preparado para crecer: la arquitectura de datos permite añadir nuevos niveles, mundos y contenido comercial futuro (compras, cosméticos, anuncios recompensados opcionales) sin cambios estructurales, aunque nada de eso está implementado en esta versión.
