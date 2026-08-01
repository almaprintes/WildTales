// app.js — Punto de entrada de WildTales. Conecta el estado, el router,
// el motor de juego y todas las pantallas.

import { state } from "./state.js";
import { router } from "./router.js";
import { audio } from "./audio.js";
import { registerServiceWorker } from "./pwa.js";
import { ICONS, icon } from "./ui/icons.js";
import { Hud } from "./ui/hud.js";
import { renderMap } from "./ui/map.js";
import { renderGallery, renderCollection } from "./ui/gallery.js";
import { fillResult, showDedication, hideDedication, initConfirmDialog, askConfirm } from "./ui/dialogs.js";
import { paintVersion, bindSettingsScreen, bindInstallHelp, bindPrefersReducedMotion, applyBodyClasses } from "./ui/screens.js";
import { GameEngine } from "./game/game-engine.js";
import { LEVELS, getLevelById, getNextLevel } from "./data/levels.js";
import { HELP_TYPES } from "./data/settings.js";

const root = document;
let engine = null;
let currentLevel = null;
let lastResult = null;
let currentRelaxed = false;
let pendingLevelIdForResult = null;

// ---------- Arranque ----------

async function boot() {
  await state.init();
  applyBodyClasses(state.settings);
  bindPrefersReducedMotion(state);
  audio.applySettings(state.settings);

  paintIcons();
  paintVersion(root);
  bindSettingsScreen(root, state);
  bindInstallHelp(root);
  initConfirmDialog(root);
  setupTutorial();
  setupDelegatedNav();
  setupCoverButtons();
  setupGameScreen();
  setupResultScreen();
  setupGalleryScreen();
  setupPauseAndTimeout();
  setupResetProgress();

  state.onChange(() => {
    syncCoverButtons();
  });
  syncCoverButtons();

  router.onNavigate((screen) => onScreenEnter(screen));
  router.init("cover");

  registerServiceWorker();
}

function paintIcons() {
  root.querySelectorAll("[data-icon]").forEach(el => {
    el.innerHTML = ICONS[el.dataset.icon] || "";
  });
}

// ---------- Navegación genérica ----------

function setupDelegatedNav() {
  document.body.addEventListener("click", (e) => {
    const navEl = e.target.closest("[data-nav]");
    if (navEl) {
      audio.playButton();
      router.go(navEl.dataset.nav);
    }
  });
}

function onScreenEnter(screen) {
  if (screen === "map") {
    renderMap(root, state, openLevelFromMap);
  }
  if (screen === "gallery") {
    renderGallery(root, state, openSceneViewer);
  }
  if (screen === "collection") {
    renderCollection(root, state);
  }
  if (screen === "cover") {
    syncCoverButtons();
  }
}

// ---------- Portada ----------

function setupCoverButtons() {
  root.querySelector('[data-action="play"]').addEventListener("click", () => {
    audio.playButton();
    if (!state.progress.tutorialSeen) router.go("tutorial");
    else router.go("map");
  });
  root.querySelector('[data-action="continue"]').addEventListener("click", () => {
    audio.playButton();
    router.go("map");
  });
}

function syncCoverButtons() {
  const hasProgress = Object.keys(state.progress.levels).length > 0;
  const continueBtn = root.querySelector('[data-action="continue"]');
  if (continueBtn) continueBtn.hidden = !hasProgress;
}

// ---------- Tutorial ----------

function setupTutorial() {
  const slidesWrap = root.querySelector("[data-tutorial-slides]");
  const slides = [...slidesWrap.querySelectorAll(".tutorial-slide")];
  const dotsWrap = root.querySelector("[data-tutorial-dots]");
  let index = 0;

  slides.forEach((_, i) => {
    const dot = document.createElement("span");
    dot.className = "tutorial-dot" + (i === 0 ? " is-active" : "");
    dotsWrap.appendChild(dot);
  });
  const dots = [...dotsWrap.children];

  function paint() {
    slides.forEach((s, i) => s.classList.toggle("is-active", i === index));
    dots.forEach((d, i) => d.classList.toggle("is-active", i === index));
    const nextBtn = root.querySelector('[data-action="tutorial-next"]');
    nextBtn.textContent = index === slides.length - 1 ? "Empezar" : "Siguiente";
  }

  root.querySelector('[data-action="tutorial-next"]').addEventListener("click", () => {
    audio.playButton();
    if (index < slides.length - 1) {
      index += 1;
      paint();
    } else {
      finishTutorial();
    }
  });
  root.querySelector('[data-action="tutorial-skip"]').addEventListener("click", () => {
    audio.playButton();
    finishTutorial();
  });

  function finishTutorial() {
    state.markTutorialSeen();
    router.go("map");
  }

  paint();
}

// ---------- Selección y arranque de nivel ----------

function openLevelFromMap(levelId) {
  startLevel(levelId, { relaxed: state.settings.relaxedModeDefault || state.progress.relaxedMode });
}

async function startLevel(levelId, { relaxed = false } = {}) {
  const level = getLevelById(levelId);
  if (!level) return;
  currentLevel = level;
  currentRelaxed = relaxed;

  router.go("game", {}, { replace: false });

  if (engine) engine.destroy();
  const stageEl = root.querySelector("[data-scene-stage]");
  const contentEl = root.querySelector("[data-scene-content]");
  engine = new GameEngine({ stageEl, contentEl, particleReduceMotion: state.settings.reduceMotion });

  const hud = new Hud(root.querySelector(".screen--game"));
  hud.setRelaxed(relaxed);
  hud.setHelpBalance(state.progress.helpBalance);

  engine.on("tick", ({ seconds, relaxed }) => hud.setTime(seconds, relaxed));
  engine.on("clue", ({ clue, index, total }) => {
    hud.setClue(clue, index, total);
    hud.bumpClue();
  });
  engine.on("wrong", () => { hud.setCombo(0); });
  engine.on("correct", (payload) => hud.setCombo(payload.combo));
  engine.on("timeout", () => showOverlay("timeout"));
  engine.on("before-finale", () => { hideAllHudOverlays(); });
  engine.on("complete", (result) => onLevelComplete(level, result));
  engine.on("help-used", ({ helpId, currentObj }) => onHelpUsed(helpId, currentObj));

  await engine.loadLevel(level, {
    relaxed,
    disablePenalties: state.settings.disablePenalties,
    helpBalance: state.progress.helpBalance
  });
  engine.setFirstCompletionFlag(!state.progress.levels[level.id]);

  showIntroCard(level);
  hud.setHelpBalance(state.progress.helpBalance);
}

function showIntroCard(level) {
  const intro = root.querySelector("[data-game-intro]");
  root.querySelector("[data-intro-subtitle]").textContent = level.subtitle;
  root.querySelector("[data-intro-title]").textContent = level.title;
  intro.hidden = false;
  intro.classList.add("is-visible");
  window.setTimeout(() => {
    intro.classList.remove("is-visible");
    window.setTimeout(() => { intro.hidden = true; }, 500);
    engine.start();
  }, 1700);
}

// ---------- HUD: pausa, ayudas, zoom, sonido ----------

function setupGameScreen() {
  root.querySelector('[data-action="pause"]').addEventListener("click", () => {
    audio.playButton();
    if (engine) engine.pause();
    showOverlay("pause");
    const relaxedToggle = root.querySelector('[data-action="relaxed-toggle"]');
    relaxedToggle.checked = currentRelaxed;
  });

  root.querySelector('[data-action="toggle-sound"]').addEventListener("click", (e) => {
    const nowSilent = !state.settings.silentMode;
    state.updateSettings({ silentMode: nowSilent });
    audio.applySettings(state.settings);
    const btn = e.target.closest("button");
    btn.innerHTML = ICONS[nowSilent ? "soundOff" : "soundOn"];
  });

  root.querySelector('[data-action="zoom-reset"]').addEventListener("click", () => {
    audio.playButton();
    if (engine && engine.zoom) engine.zoom.reset();
  });

  HELP_TYPES.forEach(h => {
    root.querySelector(`[data-help-btn="${h.id}"]`).addEventListener("click", () => {
      if (!engine) return;
      const res = engine.useHelp(h.id);
      if (res.ok) {
        state.spendHelp(h.id);
        const hudRoot = root.querySelector(".screen--game");
        new Hud(hudRoot).setHelpBalance(state.progress.helpBalance);
      }
    });
  });

  root.querySelector('[data-action="dedication-continue"]').addEventListener("click", () => {
    audio.playButton();
    hideDedication(root);
    router.go("result");
  });
}

function onHelpUsed(helpId, currentObj) {
  if (!currentObj || !engine || !engine.svg) return;
  const viewBox = engine.svg.viewBox.baseVal;
  if (helpId === "whisper" || helpId === "flash") {
    const ns = "http://www.w3.org/2000/svg";
    const layer = engine.svg.querySelector("#particleLayer");
    const marker = document.createElementNS(ns, "ellipse");
    const cx = (currentObj.x + currentObj.width / 2) * viewBox.width;
    const cy = (currentObj.y + currentObj.height / 2) * viewBox.height;
    marker.setAttribute("cx", cx);
    marker.setAttribute("cy", cy);
    marker.setAttribute("rx", (currentObj.width / 2) * viewBox.width * (helpId === "whisper" ? 2.2 : 1.3));
    marker.setAttribute("ry", (currentObj.height / 2) * viewBox.height * (helpId === "whisper" ? 2.2 : 1.3));
    marker.setAttribute("class", "help-marker" + (helpId === "flash" ? " help-marker--flash" : ""));
    layer.appendChild(marker);
    window.setTimeout(() => marker.remove(), helpId === "flash" ? 900 : 1800);
  } else if (helpId === "compass") {
    root.querySelector(".screen--game").classList.add("compass-active");
    const cx = (currentObj.x + currentObj.width / 2);
    const cy = (currentObj.y + currentObj.height / 2);
    const arrow = root.querySelector("[data-hud-clue]");
    const angle = Math.atan2(cy - 0.5, cx - 0.5) * 180 / Math.PI;
    arrow.style.setProperty("--compass-angle", `${angle}deg`);
    window.setTimeout(() => root.querySelector(".screen--game").classList.remove("compass-active"), 1600);
  }
}

// ---------- Pausa / tiempo agotado ----------

function showOverlay(name) {
  root.querySelector(`[data-overlay="${name}"]`).hidden = false;
}
function hideOverlay(name) {
  root.querySelector(`[data-overlay="${name}"]`).hidden = true;
}
function hideAllHudOverlays() {
  ["pause", "timeout"].forEach(hideOverlay);
}

function setupPauseAndTimeout() {
  root.querySelector('[data-action="resume"]').addEventListener("click", () => {
    audio.playButton();
    hideOverlay("pause");
    if (engine) engine.resume();
  });
  root.querySelector('[data-action="relaxed-toggle"]').addEventListener("change", (e) => {
    currentRelaxed = e.target.checked;
    state.setRelaxedMode(currentRelaxed);
    if (engine) {
      engine.relaxed = currentRelaxed;
      engine.timer.relaxed = currentRelaxed;
      const hudRoot = root.querySelector(".screen--game");
      new Hud(hudRoot).setRelaxed(currentRelaxed);
    }
  });
  root.querySelector('[data-action="restart-level"]').addEventListener("click", () => {
    audio.playButton();
    hideOverlay("pause");
    startLevel(currentLevel.id, { relaxed: currentRelaxed });
  });
  root.querySelectorAll('[data-action="quit-level"]').forEach(btn => {
    btn.addEventListener("click", () => {
      hideAllHudOverlays();
      if (engine) engine.destroy();
    });
  });

  root.querySelector('[data-action="retry-level"]').addEventListener("click", () => {
    audio.playButton();
    hideOverlay("timeout");
    startLevel(currentLevel.id, { relaxed: currentRelaxed });
  });
  root.querySelector('[data-action="use-help-time"]').addEventListener("click", () => {
    if (!engine) return;
    const res = engine.useHelp("extraTime");
    if (res.ok) {
      state.spendHelp("extraTime");
      hideOverlay("timeout");
      engine.resume();
    }
  });
  root.querySelector('[data-action="go-relaxed"]').addEventListener("click", () => {
    audio.playButton();
    hideOverlay("timeout");
    currentRelaxed = true;
    if (engine) {
      engine.relaxed = true;
      engine.timer.relaxed = true;
      engine.timer.seconds = 0;
      const hudRoot = root.querySelector(".screen--game");
      new Hud(hudRoot).setRelaxed(true);
      engine.resume();
    }
  });
}

// ---------- Resultado ----------

function onLevelComplete(level, result) {
  const fullResult = { ...result, relaxed: currentRelaxed };
  const prevBest = state.progress.levels[level.id];
  const { wasFirstCompletion } = state.recordLevelResult(level.id, result);
  lastResult = fullResult;
  pendingLevelIdForResult = level.id;
  const isNewRecord = !prevBest || fullResult.stars > prevBest.bestStars;

  window.__wildtalesResultCtx = { level, result: fullResult, isNewRecord };

  if (result.showDedication) {
    showDedication(root, level.dedication);
    state.markDedicationSeen();
  } else {
    router.go("result");
  }

  const hudRoot = root.querySelector(".screen--game");
  new Hud(hudRoot).setHelpBalance(state.progress.helpBalance);
}

function setupResultScreen() {
  router.onNavigate((screen) => {
    if (screen === "result" && window.__wildtalesResultCtx) {
      fillResult(root.querySelector(".screen--result"), window.__wildtalesResultCtx);
    }
  });

  root.querySelector('[data-action="result-continue"]').addEventListener("click", () => {
    audio.playButton();
    const next = getNextLevel(currentLevel.id);
    if (next && state.isLevelUnlocked(next.id)) {
      audio.playUnlock();
    }
    router.go("map");
  });
  root.querySelector('[data-action="result-replay"]').addEventListener("click", () => {
    audio.playButton();
    startLevel(currentLevel.id, { relaxed: currentRelaxed });
  });
  root.querySelector('[data-action="result-watch"]').addEventListener("click", () => {
    audio.playButton();
    router.go("game");
    if (engine && engine.reveal) {
      engine.stageEl.classList.add("finale-mode", "finale-camera");
      engine.reveal.revealAll(1200);
    }
    window.setTimeout(() => router.go("result"), 1500);
  });
  root.querySelector('[data-action="result-favorite"]').addEventListener("click", (e) => {
    audio.playButton();
    state.toggleFavorite(currentLevel.id);
    e.target.textContent = state.isFavorite(currentLevel.id)
      ? "Quitar de favoritas"
      : "Guardar como favorita";
  });
}

// ---------- Galería / visor de escenas ----------

function setupGalleryScreen() {
  root.querySelector('[data-action="close-viewer"]').addEventListener("click", () => {
    audio.playButton();
    root.querySelector('[data-overlay="scene-viewer"]').hidden = true;
    root.querySelector("[data-viewer-stage]").innerHTML = "";
  });
}

async function openSceneViewer(levelId) {
  const level = getLevelById(levelId);
  const overlay = root.querySelector('[data-overlay="scene-viewer"]');
  const stage = root.querySelector("[data-viewer-stage]");
  root.querySelector("[data-viewer-title]").textContent = level.title;
  const chainNames = level.objects.map(o => o.name).join(" · ");
  root.querySelector("[data-viewer-chain]").textContent = chainNames;

  const res = await fetch(level.scene);
  stage.innerHTML = await res.text();
  const svg = stage.querySelector("svg");
  const reveal = await import("./game/reveal.js");
  const revealer = new reveal.SceneReveal(svg, true);
  revealer.revealAll(1);

  const dedicationBtn = root.querySelector('[data-action="viewer-dedication"]');
  dedicationBtn.hidden = !level.dedication;
  dedicationBtn.onclick = () => {
    overlay.hidden = true;
    showDedication(root, level.dedication);
  };

  const favBtn = root.querySelector('[data-action="viewer-favorite"]');
  favBtn.textContent = state.isFavorite(levelId) ? "Quitar de favoritas" : "Marcar favorita";
  favBtn.onclick = () => {
    state.toggleFavorite(levelId);
    favBtn.textContent = state.isFavorite(levelId) ? "Quitar de favoritas" : "Marcar favorita";
    renderGallery(root, state, openSceneViewer);
  };

  root.querySelector('[data-action="viewer-replay"]').onclick = () => {
    revealer.revealAll(1200);
  };

  overlay.hidden = false;
}

// ---------- Reinicio de datos ----------

function setupResetProgress() {
  const resetBtn = document.querySelector('[data-action="reset-progress"]');
  if (!resetBtn) return;
  resetBtn.addEventListener("click", async () => {
    const ok = await askConfirm(root, {
      title: "Borrar todo el progreso",
      message: "Se eliminarán tus niveles completados, estrellas, colección y ajustes. Esta acción no se puede deshacer.",
      acceptLabel: "Borrar todo"
    });
    if (ok) {
      await state.resetAll();
      router.go("cover");
    }
  });
}

boot();
