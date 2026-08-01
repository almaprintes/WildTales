// zoom.js — Zoom suave por gesto de pellizco y arrastre, con límites y
// un botón para volver al encuadre inicial. Mantiene correctamente las
// áreas táctiles porque solo transforma visualmente el contenedor: las
// coordenadas de juego siguen calculándose sobre el tamaño real en pantalla.

const MIN_SCALE = 1;
const MAX_SCALE = 2.6;

export class SceneZoom {
  constructor(stageEl, contentEl) {
    this.stage = stageEl;
    this.content = contentEl;
    this.scale = 1;
    this.x = 0;
    this.y = 0;
    this._pointers = new Map();
    this._startDist = 0;
    this._startScale = 1;
    this._startMid = { x: 0, y: 0 };
    this._panStart = null;

    this.stage.addEventListener("pointerdown", this._onDown.bind(this));
    window.addEventListener("pointermove", this._onMove.bind(this));
    window.addEventListener("pointerup", this._onUp.bind(this));
    window.addEventListener("pointercancel", this._onUp.bind(this));
  }

  _onDown(e) {
    this._pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this._pointers.size === 2) {
      const [a, b] = [...this._pointers.values()];
      this._startDist = Math.hypot(a.x - b.x, a.y - b.y);
      this._startScale = this.scale;
      this._startMid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    } else if (this._pointers.size === 1 && this.scale > 1.01) {
      this._panStart = { x: e.clientX - this.x, y: e.clientY - this.y };
    }
  }

  _onMove(e) {
    if (!this._pointers.has(e.pointerId)) return;
    this._pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (this._pointers.size === 2) {
      const [a, b] = [...this._pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const ratio = dist / (this._startDist || dist);
      this.scale = clamp(this._startScale * ratio, MIN_SCALE, MAX_SCALE);
      this._apply();
    } else if (this._pointers.size === 1 && this._panStart) {
      this.x = e.clientX - this._panStart.x;
      this.y = e.clientY - this._panStart.y;
      this._clampPan();
      this._apply();
    }
  }

  _onUp(e) {
    this._pointers.delete(e.pointerId);
    if (this._pointers.size < 2) this._panStart = null;
    if (this._pointers.size === 0 && this.scale <= 1.01) {
      this.reset();
    }
  }

  _clampPan() {
    const maxOffset = (this.scale - 1) * this.stage.clientWidth * 0.6;
    this.x = clamp(this.x, -maxOffset, maxOffset);
    this.y = clamp(this.y, -maxOffset, maxOffset);
  }

  _apply() {
    this.content.style.transform = `translate(${this.x}px, ${this.y}px) scale(${this.scale})`;
  }

  reset() {
    this.scale = 1;
    this.x = 0;
    this.y = 0;
    this.content.style.transform = "translate(0px, 0px) scale(1)";
  }
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}
