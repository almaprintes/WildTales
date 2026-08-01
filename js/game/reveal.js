// reveal.js — El corazón visual del juego: hace crecer el "agujero" de la
// máscara SVG que descubre el color bajo la capa desaturada, y dispara la
// microanimación propia de cada objeto encontrado.

function tweenAttr(el, attr, from, to, duration, easing = (t) => 1 - Math.pow(1 - t, 3)) {
  const start = performance.now();
  function frame(now) {
    const t = Math.min(1, Math.max(0, (now - start) / duration));
    const value = from + (to - from) * easing(t);
    el.setAttribute(attr, Math.max(0, value).toFixed(4));
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

export class SceneReveal {
  constructor(svgRoot, reduceMotion = false) {
    this.svg = svgRoot;
    this.reduceMotion = reduceMotion;
  }

  // radiusRel es relativo al ancho del viewBox (0 a 1)
  revealObject(obj) {
    const circle = this.svg.querySelector(`#mask-${obj.id}`);
    const group = this.svg.querySelector(`#obj-${obj.id}`);
    const viewBox = this.svg.viewBox.baseVal;
    const targetR = obj.revealRadius * viewBox.width;

    if (circle) {
      const duration = this.reduceMotion ? 1 : 900;
      tweenAttr(circle, "r", 0, targetR, duration);
    }
    if (group) {
      group.classList.add("found");
      if (!this.reduceMotion) {
        group.classList.add("anim-play");
        window.setTimeout(() => group.classList.remove("anim-play"), 1600);
      }
    }
    // Partículas suaves alrededor del punto encontrado
    if (!this.reduceMotion) {
      this._spawnParticles(obj);
    }
  }

  _spawnParticles(obj) {
    const viewBox = this.svg.viewBox.baseVal;
    const cx = (obj.x + obj.width / 2) * viewBox.width;
    const cy = (obj.y + obj.height / 2) * viewBox.height;
    const ns = "http://www.w3.org/2000/svg";
    const layer = this.svg.querySelector("#particleLayer");
    if (!layer) return;
    const count = 8;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const dist = 40 + Math.random() * 30;
      const dot = document.createElementNS(ns, "circle");
      dot.setAttribute("cx", cx);
      dot.setAttribute("cy", cy);
      dot.setAttribute("r", 3 + Math.random() * 3);
      dot.setAttribute("class", "particle-dot");
      layer.appendChild(dot);
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      const start = performance.now();
      const duration = 650 + Math.random() * 250;
      const frame = (now) => {
        const t = Math.min(1, (now - start) / duration);
        dot.setAttribute("cx", cx + dx * t);
        dot.setAttribute("cy", cy + dy * t - 20 * t);
        dot.setAttribute("opacity", (1 - t).toFixed(2));
        if (t < 1) requestAnimationFrame(frame);
        else dot.remove();
      };
      requestAnimationFrame(frame);
    }
  }

  revealAll(duration = 1400) {
    const viewBox = this.svg.viewBox.baseVal;
    const maxR = Math.hypot(viewBox.width, viewBox.height);
    const circles = this.svg.querySelectorAll('[id^="mask-"]');
    circles.forEach(c => tweenAttr(c, "r", parseFloat(c.getAttribute("r")) || 0, maxR, duration));
    const groups = this.svg.querySelectorAll('[id^="obj-"]');
    groups.forEach(g => g.classList.add("found"));
  }

  pulseError(centerRelX, centerRelY) {
    const viewBox = this.svg.viewBox.baseVal;
    const ns = "http://www.w3.org/2000/svg";
    const layer = this.svg.querySelector("#particleLayer");
    if (!layer) return;
    const cx = centerRelX * viewBox.width;
    const cy = centerRelY * viewBox.height;
    const ring = document.createElementNS(ns, "circle");
    ring.setAttribute("cx", cx);
    ring.setAttribute("cy", cy);
    ring.setAttribute("r", 4);
    ring.setAttribute("class", "error-ring");
    layer.appendChild(ring);
    const start = performance.now();
    const duration = 420;
    const frame = (now) => {
      const t = Math.min(1, (now - start) / duration);
      ring.setAttribute("r", 4 + 46 * t);
      ring.setAttribute("opacity", (0.55 * (1 - t)).toFixed(2));
      if (t < 1) requestAnimationFrame(frame);
      else ring.remove();
    };
    requestAnimationFrame(frame);
  }
}
