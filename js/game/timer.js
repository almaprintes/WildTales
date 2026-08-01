// timer.js — Reloj de nivel. Funciona en modo normal (cuenta atrás) o en
// modo relajado (sin límite, solo cuenta hacia arriba para estadísticas).

export class GameTimer {
  constructor({ startSeconds, relaxed = false, onTick, onZero }) {
    this.startSeconds = startSeconds;
    this.relaxed = relaxed;
    this.seconds = relaxed ? 0 : startSeconds;
    this.onTick = onTick || (() => {});
    this.onZero = onZero || (() => {});
    this.running = false;
    this._raf = null;
    this._last = 0;
    this._acc = 0;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this._last = performance.now();
    const step = (now) => {
      if (!this.running) return;
      const delta = (now - this._last) / 1000;
      this._last = now;
      this._acc += delta;
      if (this._acc >= 1) {
        const wholeSeconds = Math.floor(this._acc);
        this._acc -= wholeSeconds;
        if (this.relaxed) {
          this.seconds += wholeSeconds;
        } else {
          this.seconds = Math.max(0, this.seconds - wholeSeconds);
        }
        this.onTick(this.seconds);
        if (!this.relaxed && this.seconds <= 0) {
          this.running = false;
          this.onZero();
          return;
        }
      }
      this._raf = requestAnimationFrame(step);
    };
    this._raf = requestAnimationFrame(step);
  }

  pause() {
    this.running = false;
    if (this._raf) cancelAnimationFrame(this._raf);
  }

  resume() {
    if (!this.running) this.start();
  }

  addSeconds(amount) {
    this.seconds = this.relaxed ? this.seconds : Math.max(0, this.seconds + amount);
    this.onTick(this.seconds);
  }

  destroy() {
    this.pause();
  }
}
