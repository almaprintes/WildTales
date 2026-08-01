// audio.js — Motor de audio 100% sintetizado con Web Audio API.
// No depende de archivos externos: todos los efectos y ambientes se
// generan en tiempo real, así que no hay nada que descargar ni que
// pueda desaparecer. Funciona aunque el navegador bloquee el audio
// hasta la primera interacción del usuario.

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.ambientGain = null;
    this.musicGain = null;
    this.unlocked = false;
    this.ambientNodes = null;
    this.currentAmbient = null;
    this.settings = { music: true, ambient: true, sfx: true, vibration: true, silentMode: false };
  }

  applySettings(settings) {
    this.settings = { ...this.settings, ...settings };
    if (!this.ctx) return;
    const s = this.settings;
    this.masterGain.gain.value = s.silentMode ? 0 : 1;
    this.sfxGain.gain.value = s.sfx ? 0.9 : 0;
    this.ambientGain.gain.value = s.ambient ? 0.35 : 0;
    this.musicGain.gain.value = s.music ? 0.25 : 0;
  }

  ensureContext() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    this.ctx = new AC();
    this.masterGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();
    this.ambientGain = this.ctx.createGain();
    this.musicGain = this.ctx.createGain();
    this.sfxGain.connect(this.masterGain);
    this.ambientGain.connect(this.masterGain);
    this.musicGain.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);
    this.applySettings(this.settings);
    return this.ctx;
  }

  unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();
    this.unlocked = true;
  }

  vibrate(pattern) {
    if (!this.settings.vibration) return;
    if (this.settings.silentMode) return;
    if (navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch (err) { /* noop */ }
    }
  }

  // ---- Utilidades internas de síntesis ----

  _tone({ freq = 440, duration = 0.2, type = "sine", gain = 0.4, destination, detune = 0, delay = 0 }) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const dest = destination || this.sfxGain;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    osc.detune.value = detune;
    const now = ctx.currentTime + delay;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(Math.max(gain, 0.001), now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g).connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  _noiseBuffer(duration = 1) {
    const ctx = this.ensureContext();
    const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  // ---- Efectos de juego ----

  playButton() {
    this._tone({ freq: 520, duration: 0.09, type: "triangle", gain: 0.25 });
  }

  playCorrect() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    [660, 880, 1100].forEach((f, i) => {
      this._tone({ freq: f, duration: 0.22, type: "sine", gain: 0.3, delay: i * 0.05 });
    });
  }

  playWrong() {
    this._tone({ freq: 180, duration: 0.28, type: "sawtooth", gain: 0.18 });
    this.vibrate(40);
  }

  playCombo(level) {
    const base = 500 + Math.min(level, 8) * 60;
    this._tone({ freq: base, duration: 0.15, type: "square", gain: 0.18 });
  }

  playReveal() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(900, now + 0.6);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.22, now + 0.1);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
    osc.connect(g).connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.75);
  }

  playLevelComplete() {
    [523, 659, 784, 1046].forEach((f, i) => {
      this._tone({ freq: f, duration: 0.35, type: "sine", gain: 0.28, delay: i * 0.12 });
    });
    this.vibrate([30, 40, 60]);
  }

  playUnlock() {
    this._tone({ freq: 700, duration: 0.18, type: "triangle", gain: 0.25 });
    this._tone({ freq: 1050, duration: 0.25, type: "triangle", gain: 0.2, delay: 0.1 });
  }

  playHelp() {
    this._tone({ freq: 440, duration: 0.2, type: "sine", gain: 0.2 });
    this._tone({ freq: 660, duration: 0.2, type: "sine", gain: 0.15, delay: 0.08 });
  }

  playTimeAdded() {
    this._tone({ freq: 500, duration: 0.12, type: "square", gain: 0.2 });
    this._tone({ freq: 750, duration: 0.15, type: "square", gain: 0.18, delay: 0.07 });
  }

  // ---- Ambientes (bucles suaves de fondo) ----

  startAmbient(kind) {
    const ctx = this.ensureContext();
    if (!ctx || !kind) return;
    this.stopAmbient();
    this.currentAmbient = kind;

    const nodes = [];
    // Lecho de aire suave (ruido filtrado) común a todos los ambientes
    const noise = ctx.createBufferSource();
    noise.buffer = this._noiseBuffer(4);
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = kind === "water" ? 900 : kind === "coast" ? 1200 : 500;
    filter.Q.value = 0.6;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.12;
    noise.connect(filter).connect(noiseGain).connect(this.ambientGain);
    noise.start();
    nodes.push(noise);

    // Un oscilador lento de "respiración" para dar cuerpo al ambiente
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.08;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.06;
    lfo.connect(lfoGain).connect(noiseGain.gain);
    lfo.start();
    nodes.push(lfo);

    this.ambientNodes = nodes;
  }

  stopAmbient() {
    if (this.ambientNodes) {
      this.ambientNodes.forEach(n => { try { n.stop(); } catch (err) { /* noop */ } });
    }
    this.ambientNodes = null;
    this.currentAmbient = null;
  }
}

export const audio = new AudioEngine();

// Desbloquea el audio en la primera interacción del usuario, en
// cualquier parte de la aplicación.
["touchend", "click", "keydown"].forEach(evt => {
  window.addEventListener(evt, () => audio.unlock(), { once: true, passive: true });
});
