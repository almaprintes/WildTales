// hidden-object.js — Comprueba si un toque cae dentro del área táctil del
// objeto que toca encontrar ahora mismo. Las áreas son elípticas y algo
// mayores que la silueta visible, para que buscar en un iPhone sea justo.

// relX, relY: coordenadas del toque relativas al tamaño del escenario (0 a 1)
// obj: objeto del nivel con x, y, width, height (0 a 1, esquina superior izquierda)
export function isInsideObject(relX, relY, obj) {
  const cx = obj.x + obj.width / 2;
  const cy = obj.y + obj.height / 2;
  const rx = (obj.width / 2) * 1.15;  // margen táctil extra
  const ry = (obj.height / 2) * 1.15;
  if (rx <= 0 || ry <= 0) return false;
  const dx = (relX - cx) / rx;
  const dy = (relY - cy) / ry;
  return dx * dx + dy * dy <= 1;
}

// Convierte un evento de puntero en coordenadas relativas (0 a 1) dentro
// del sistema de coordenadas real del SVG (su viewBox), usando la matriz
// de transformación de pantalla. Esto es imprescindible porque el SVG
// usa preserveAspectRatio para encajar en pantallas de proporciones muy
// distintas al viewBox, y también tiene en cuenta el zoom/paneo (que se
// aplica como transform CSS en un contenedor ancestro).
export function pointerToRelative(event, svgEl) {
  const clientX = event.touches ? event.touches[0].clientX : event.clientX;
  const clientY = event.touches ? event.touches[0].clientY : event.clientY;

  const ctm = svgEl.getScreenCTM();
  const viewBox = svgEl.viewBox.baseVal;
  if (!ctm) return { relX: -1, relY: -1 };

  const point = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
  const relX = (point.x - viewBox.x) / viewBox.width;
  const relY = (point.y - viewBox.y) / viewBox.height;
  return { relX, relY };
}
