// settings.js — Valores por defecto de ajustes y ayudas.

export const DEFAULT_SETTINGS = {
  music: true,
  ambient: true,
  sfx: true,
  vibration: true,
  silentMode: false,
  reduceMotion: false,
  highContrast: false,
  largeText: false,
  disablePenalties: false,
  relaxedModeDefault: false
};

export const HELP_TYPES = [
  { id: "whisper", name: "Susurro", description: "Destaca suavemente una zona amplia de la escena." },
  { id: "compass", name: "Brújula", description: "Indica una dirección general hacia el objeto." },
  { id: "flash", name: "Destello", description: "Muestra un instante la silueta del objeto." },
  { id: "extraTime", name: "Tiempo natural", description: "Añade 15 segundos al reloj." }
];

export const DEFAULT_HELP_BALANCE = {
  whisper: 1,
  compass: 1,
  flash: 1,
  extraTime: 1
};
