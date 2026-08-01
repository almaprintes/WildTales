// screens.js — Comportamiento de las pantallas que no dependen de una
// partida activa: ajustes, tutorial, créditos, ayuda de instalación.

import { GAME_VERSION } from "../config.js";
import { isIOS, isStandalone } from "../pwa.js";
import { audio } from "../audio.js";

export function paintVersion(root) {
  root.querySelectorAll("[data-version]").forEach(el => {
    el.textContent = `v${GAME_VERSION}`;
  });
}

export function bindSettingsScreen(root, state) {
  const toggles = {
    music: root.querySelector('[data-setting="music"]'),
    ambient: root.querySelector('[data-setting="ambient"]'),
    sfx: root.querySelector('[data-setting="sfx"]'),
    vibration: root.querySelector('[data-setting="vibration"]'),
    silentMode: root.querySelector('[data-setting="silentMode"]'),
    reduceMotion: root.querySelector('[data-setting="reduceMotion"]'),
    highContrast: root.querySelector('[data-setting="highContrast"]'),
    largeText: root.querySelector('[data-setting="largeText"]'),
    disablePenalties: root.querySelector('[data-setting="disablePenalties"]')
  };

  function syncFromState() {
    Object.entries(toggles).forEach(([key, el]) => {
      if (el) el.checked = !!state.settings[key];
    });
    applyBodyClasses(state.settings);
  }

  Object.entries(toggles).forEach(([key, el]) => {
    if (!el) return;
    el.addEventListener("change", () => {
      state.updateSettings({ [key]: el.checked });
      audio.applySettings(state.settings);
      applyBodyClasses(state.settings);
      audio.playButton();
    });
  });

  state.onChange(syncFromState);
  syncFromState();
}

export function applyBodyClasses(settings) {
  document.body.classList.toggle("high-contrast", !!settings.highContrast);
  document.body.classList.toggle("large-text", !!settings.largeText);
  document.body.classList.toggle("reduce-motion", !!settings.reduceMotion);
}

export function bindInstallHelp(root) {
  const iosBlock = root.querySelector("[data-install-ios]");
  const otherBlock = root.querySelector("[data-install-other]");
  const alreadyBlock = root.querySelector("[data-install-already]");
  if (isStandalone()) {
    iosBlock.hidden = true;
    otherBlock.hidden = true;
    alreadyBlock.hidden = false;
  } else if (isIOS()) {
    iosBlock.hidden = false;
    otherBlock.hidden = true;
    alreadyBlock.hidden = true;
  } else {
    iosBlock.hidden = true;
    otherBlock.hidden = false;
    alreadyBlock.hidden = true;
  }
}

export function bindPrefersReducedMotion(state) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (mq.matches && !state.settings.reduceMotion) {
    state.updateSettings({ reduceMotion: true });
  }
}
