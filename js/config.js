// config.js — Constantes globales de WildTales: El mundo despierta
// Cambia aquí el nombre, la versión o los valores base del juego.

export const GAME_NAME = "WildTales: El mundo despierta";
export const GAME_VERSION = "0.1.0";
export const CACHE_VERSION = "wildtales-v0.1.0"; // usado también por service-worker.js

export const TIME_BY_DIFFICULTY = {
  easy: 90,
  medium: 75,
  hard: 60
};

export const SCORING = {
  correctTapBonus: 4,          // segundos ganados por acierto
  streakBonusEvery: 3,         // cada N aciertos seguidos...
  streakBonusSeconds: 3,       // ...se añaden estos segundos extra
  wrongTapPenalty: 5,          // segundos restados por error
  helpTimeBoost: 15            // segundos que añade la ayuda "Tiempo natural"
};

export const STAR_THRESHOLDS = {
  twoStarsTimeLeftPct: 0.20,   // 2 estrellas: >= 20% de tiempo restante
  threeStarsTimeLeftPct: 0.40, // 3 estrellas: >= 40% de tiempo restante
  threeStarsMaxErrors: 2       // 3 estrellas: pocos errores (<= 2)
};

export const STORAGE_KEYS = {
  db: "wildtales-db",
  progressStore: "progress",
  settingsStore: "settings"
};

export const HELP_COSTS = {
  whisper: 1,
  compass: 1,
  flash: 1,
  extraTime: 1
};

// Rutas relativas — nunca uses "/" absoluto, así funciona en GitHub Pages
// aunque el proyecto esté publicado dentro de una subcarpeta.
export function basePath() {
  // Calcula la carpeta base a partir de dónde vive index.html
  const path = window.location.pathname;
  return path.substring(0, path.lastIndexOf("/") + 1);
}
