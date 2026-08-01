// state.js — Estado central de la partida. Toda la información se guarda
// localmente mediante storage.js. Ningún dato sale del dispositivo.

import { loadData, saveData, clearAllData } from "./storage.js";
import { DEFAULT_SETTINGS, DEFAULT_HELP_BALANCE } from "./data/settings.js";
import { ACHIEVEMENTS } from "./data/achievements.js";
import { LEVELS } from "./data/levels.js";

const PROGRESS_KEY = "progress";
const SETTINGS_KEY = "settings";

function defaultProgress() {
  return {
    levels: {},              // { [levelId]: {bestStars, bestTimeLeft, bestCombo, bestErrors, timesPlayed} }
    favorites: [],
    animalsFound: [],
    helpBalance: { ...DEFAULT_HELP_BALANCE },
    achievementsUnlocked: [],
    tutorialSeen: false,
    dedicationSeenOnce: false,
    relaxedMode: false
  };
}

class GameState {
  constructor() {
    this.progress = defaultProgress();
    this.settings = { ...DEFAULT_SETTINGS };
    this.ready = false;
    this._saveTimer = null;
    this.listeners = new Set();
  }

  async init() {
    const savedProgress = await loadData(PROGRESS_KEY, null);
    const savedSettings = await loadData(SETTINGS_KEY, null);
    if (savedProgress) this.progress = { ...defaultProgress(), ...savedProgress };
    if (savedSettings) this.settings = { ...DEFAULT_SETTINGS, ...savedSettings };
    this.ready = true;
    this._emit();
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _emit() {
    this.listeners.forEach(fn => fn(this));
  }

  _persist() {
    clearTimeout(this._saveTimer);
    this._saveTimer = setTimeout(() => {
      saveData(PROGRESS_KEY, this.progress);
      saveData(SETTINGS_KEY, this.settings);
    }, 150);
  }

  isLevelUnlocked(levelId) {
    const level = LEVELS.find(l => l.id === levelId);
    if (!level) return false;
    if (level.order === 1) return true;
    const prev = LEVELS.find(l => l.order === level.order - 1);
    return !!(prev && this.progress.levels[prev.id]);
  }

  recordLevelResult(levelId, result) {
    const existing = this.progress.levels[levelId] || {
      bestStars: 0, bestTimeLeft: 0, bestCombo: 0, bestErrors: Infinity, timesPlayed: 0
    };
    const wasFirstCompletion = !this.progress.levels[levelId];
    this.progress.levels[levelId] = {
      bestStars: Math.max(existing.bestStars, result.stars),
      bestTimeLeft: Math.max(existing.bestTimeLeft, result.timeLeft),
      bestCombo: Math.max(existing.bestCombo, result.bestCombo),
      bestErrors: Math.min(existing.bestErrors, result.errors),
      timesPlayed: existing.timesPlayed + 1
    };
    (result.animalsFound || []).forEach(animalId => {
      if (animalId && !this.progress.animalsFound.includes(animalId)) {
        this.progress.animalsFound.push(animalId);
      }
    });
    this._evaluateAchievements();
    this._persist();
    this._emit();
    return { wasFirstCompletion };
  }

  _evaluateAchievements() {
    ACHIEVEMENTS.forEach(a => {
      if (!this.progress.achievementsUnlocked.includes(a.id) && a.check(this.progress)) {
        this.progress.achievementsUnlocked.push(a.id);
      }
    });
  }

  toggleFavorite(levelId) {
    const idx = this.progress.favorites.indexOf(levelId);
    if (idx >= 0) this.progress.favorites.splice(idx, 1);
    else this.progress.favorites.push(levelId);
    this._persist();
    this._emit();
  }

  isFavorite(levelId) {
    return this.progress.favorites.includes(levelId);
  }

  markDedicationSeen() {
    this.progress.dedicationSeenOnce = true;
    this._persist();
  }

  markTutorialSeen() {
    this.progress.tutorialSeen = true;
    this._persist();
  }

  spendHelp(helpId) {
    if ((this.progress.helpBalance[helpId] || 0) <= 0) return false;
    this.progress.helpBalance[helpId] -= 1;
    this._persist();
    this._emit();
    return true;
  }

  earnHelp(helpId, amount = 1) {
    this.progress.helpBalance[helpId] = (this.progress.helpBalance[helpId] || 0) + amount;
    this._persist();
    this._emit();
  }

  updateSettings(patch) {
    this.settings = { ...this.settings, ...patch };
    this._persist();
    this._emit();
  }

  setRelaxedMode(value) {
    this.progress.relaxedMode = value;
    this._persist();
    this._emit();
  }

  async resetAll() {
    await clearAllData();
    this.progress = defaultProgress();
    this.settings = { ...DEFAULT_SETTINGS };
    this._emit();
  }
}

export const state = new GameState();
