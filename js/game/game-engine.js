// game-engine.js — Une timer, cadena de pistas, detección de toques,
// revelado de color y puntuación en una única sesión de juego.

import { GameTimer } from "./timer.js";
import { ClueChain } from "./chain.js";
import { isInsideObject, pointerToRelative } from "./hidden-object.js";
import { SceneReveal } from "./reveal.js";
import { SceneZoom } from "./zoom.js";
import { calculateStars } from "./scoring.js";
import { playFinale } from "./finale.js";
import { SCORING } from "../config.js";
import { audio } from "../audio.js";

const TAP_MOVE_THRESHOLD = 12; // px
const TAP_MAX_DURATION = 450; // ms

export class GameEngine {
  constructor({ stageEl, contentEl, particleReduceMotion = false }) {
    this.stageEl = stageEl;
    this.contentEl = contentEl;
    this.reduceMotion = particleReduceMotion;
    this.level = null;
    this.timer = null;
    this.chain = null;
    this.reveal = null;
    this.zoom = null;
    this.combo = 0;
    this.bestCombo = 0;
    this.errors = 0;
    this.paused = false;
    this.disablePenalties = false;
    this.helpBalance = {};
    this.handlers = {};
    this._pointerStart = null;
    this._activePointers = 0;
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
  }

  on(event, fn) {
    this.handlers[event] = fn;
  }

  _emit(event, payload) {
    if (this.handlers[event]) this.handlers[event](payload);
  }

  async loadLevel(level, { relaxed = false, disablePenalties = false, helpBalance = {} } = {}) {
    this.level = level;
    this.relaxed = relaxed;
    this.disablePenalties = disablePenalties;
    this.helpBalance = { ...helpBalance };
    this.combo = 0;
    this.bestCombo = 0;
    this.errors = 0;
    this.animalsFound = [];

    const res = await fetch(level.scene);
    const svgText = await res.text();
    this.contentEl.innerHTML = svgText;
    this.svg = this.contentEl.querySelector("svg");
    this.svg.classList.add("scene-svg");

    this.chain = new ClueChain(level.objects);
    this.reveal = new SceneReveal(this.svg, this.reduceMotion);
    this.zoom = new SceneZoom(this.stageEl, this.contentEl);

    this.timer = new GameTimer({
      startSeconds: level.timeLimit,
      relaxed,
      onTick: (seconds) => this._emit("tick", { seconds, relaxed }),
      onZero: () => this._emit("timeout", {})
    });

    this.stageEl.addEventListener("pointerdown", this._onPointerDown);
    window.addEventListener("pointermove", this._onPointerMove);
    window.addEventListener("pointerup", this._onPointerUp);

    this._emit("clue", { clue: this.chain.currentClue, index: 0, total: this.chain.total });
    this._emit("tick", { seconds: this.timer.seconds, relaxed });
    audio.startAmbient(level.ambient);
  }

  start() {
    this.timer.start();
  }

  pause() {
    this.paused = true;
    this.timer.pause();
  }

  resume() {
    this.paused = false;
    this.timer.resume();
  }

  _onPointerDown(e) {
    this._activePointers += 1;
    if (this._activePointers === 1) {
      this._pointerStart = { x: e.clientX, y: e.clientY, t: performance.now() };
    } else {
      this._pointerStart = null; // más de un dedo: es gesto de zoom, no toque
    }
  }

  _onPointerMove(e) {
    if (!this._pointerStart) return;
    const dx = e.clientX - this._pointerStart.x;
    const dy = e.clientY - this._pointerStart.y;
    if (Math.hypot(dx, dy) > TAP_MOVE_THRESHOLD) {
      this._pointerStart = null;
    }
  }

  _onPointerUp(e) {
    this._activePointers = Math.max(0, this._activePointers - 1);
    const start = this._pointerStart;
    this._pointerStart = null;
    if (this.paused || !start) return;
    if (performance.now() - start.t > TAP_MAX_DURATION) return;
    this._handleTap(e);
  }

  _handleTap(e) {
    if (!this.chain || this.chain.isComplete) return;
    const { relX, relY } = pointerToRelative(e, this.svg);
    if (relX < 0 || relX > 1 || relY < 0 || relY > 1) return;

    const currentObj = this.chain.currentObject;
    if (currentObj && isInsideObject(relX, relY, currentObj)) {
      this._onCorrectTap(currentObj);
    } else {
      this._onWrongTap(relX, relY);
    }
  }

  _onCorrectTap(obj) {
    this.combo += 1;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    if (obj.animalId) this.animalsFound.push(obj.animalId);

    let bonus = obj.timeBonus || SCORING.correctTapBonus;
    if (this.combo % SCORING.streakBonusEvery === 0) {
      bonus += SCORING.streakBonusSeconds;
    }
    if (!this.relaxed) this.timer.addSeconds(bonus);

    this.reveal.revealObject(obj);
    audio.playCorrect();
    if (this.combo > 1) audio.playCombo(this.combo);

    const complete = this.chain.markFound(obj.id);
    this._emit("correct", { obj, combo: this.combo, bonus });

    if (complete) {
      this._completeLevel();
    } else {
      this._emit("clue", {
        clue: this.chain.currentClue,
        index: this.chain.foundCount,
        total: this.chain.total
      });
    }
  }

  _onWrongTap(relX, relY) {
    this.combo = 0;
    this.errors += 1;
    if (!this.disablePenalties && !this.relaxed) {
      this.timer.addSeconds(-SCORING.wrongTapPenalty);
    }
    this.reveal.pulseError(relX, relY);
    audio.playWrong();
    this._emit("wrong", { errors: this.errors });
  }

  useHelp(helpId) {
    if ((this.helpBalance[helpId] || 0) <= 0) return { ok: false };
    this.helpBalance[helpId] -= 1;
    const currentObj = this.chain.currentObject;
    audio.playHelp();

    if (helpId === "extraTime") {
      this.timer.addSeconds(SCORING.helpTimeBoost);
      audio.playTimeAdded();
      this._emit("help-used", { helpId, currentObj: null });
      return { ok: true };
    }
    this._emit("help-used", { helpId, currentObj });
    return { ok: true, currentObj };
  }

  async _completeLevel() {
    this.timer.pause();
    audio.stopAmbient();
    audio.playLevelComplete();

    const stars = calculateStars({
      timeLeft: this.timer.seconds,
      timeLimit: this.level.timeLimit,
      errors: this.errors,
      relaxed: this.relaxed
    });

    const result = {
      stars,
      timeLeft: this.timer.seconds,
      errors: this.errors,
      bestCombo: this.bestCombo,
      animalsFound: this.animalsFound
    };

    this._emit("before-finale", result);

    const { showDedication } = await playFinale({
      sceneStage: this.stageEl,
      reveal: this.reveal,
      level: this.level,
      isFirstCompletion: this._isFirstCompletion,
      reduceMotion: this.reduceMotion
    });

    this._emit("complete", { ...result, showDedication });
  }

  setFirstCompletionFlag(isFirst) {
    this._isFirstCompletion = isFirst;
  }

  destroy() {
    this.timer && this.timer.destroy();
    audio.stopAmbient();
    this.stageEl.removeEventListener("pointerdown", this._onPointerDown);
    window.removeEventListener("pointermove", this._onPointerMove);
    window.removeEventListener("pointerup", this._onPointerUp);
    this.stageEl.classList.remove("finale-mode", "finale-camera");
    this.contentEl.innerHTML = "";
  }
}
