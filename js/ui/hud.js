// hud.js — Actualiza los elementos de interfaz durante la partida:
// tiempo, pista actual, progreso de la cadena y combo.

export class Hud {
  constructor(root) {
    this.root = root;
    this.timeEl = root.querySelector("[data-hud-time]");
    this.timeWrap = root.querySelector("[data-hud-time-wrap]");
    this.clueEl = root.querySelector("[data-hud-clue]");
    this.progressEl = root.querySelector("[data-hud-progress]");
    this.comboEl = root.querySelector("[data-hud-combo]");
    this.relaxedBadge = root.querySelector("[data-hud-relaxed]");
  }

  setRelaxed(isRelaxed) {
    this.relaxedBadge.hidden = !isRelaxed;
    this.timeWrap.hidden = isRelaxed;
  }

  setTime(seconds, relaxed) {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = Math.floor(seconds % 60).toString().padStart(2, "0");
    this.timeEl.textContent = `${m}:${s}`;
    this.timeEl.classList.toggle("hud-time--low", !relaxed && seconds <= 10);
  }

  setClue(clue, index, total) {
    this.clueEl.textContent = clue || "";
    this.progressEl.innerHTML = "";
    for (let i = 0; i < total; i++) {
      const dot = document.createElement("span");
      dot.className = "progress-dot" + (i < index ? " is-filled" : "");
      this.progressEl.appendChild(dot);
    }
  }

  bumpClue() {
    this.clueEl.classList.remove("clue-pop");
    // eslint-disable-next-line no-unused-expressions
    this.clueEl.offsetWidth;
    this.clueEl.classList.add("clue-pop");
  }

  setCombo(combo) {
    if (combo >= 2) {
      this.comboEl.hidden = false;
      this.comboEl.textContent = `Combo x${combo}`;
      this.comboEl.classList.remove("combo-pop");
      // eslint-disable-next-line no-unused-expressions
      this.comboEl.offsetWidth;
      this.comboEl.classList.add("combo-pop");
    } else {
      this.comboEl.hidden = true;
    }
  }

  setHelpBalance(balance) {
    Object.entries(balance).forEach(([id, count]) => {
      const badge = this.root.querySelector(`[data-help-count="${id}"]`);
      if (badge) badge.textContent = count;
      const btn = this.root.querySelector(`[data-help-btn="${id}"]`);
      if (btn) btn.disabled = count <= 0;
    });
  }
}
