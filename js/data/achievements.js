// achievements.js — Logros simples, sin conexión a servidores ni marcadores online.
// Añade nuevos logros aquí; state.js los evalúa automáticamente tras cada nivel.

export const ACHIEVEMENTS = [
  {
    id: "first-light",
    name: "Primera luz",
    description: "Completa tu primer nivel.",
    check: (progress) => Object.keys(progress.levels || {}).length >= 1
  },
  {
    id: "no-mistakes",
    name: "Mirada certera",
    description: "Completa un nivel sin ningún error.",
    check: (progress) =>
      Object.values(progress.levels || {}).some(l => l.bestErrors === 0)
  },
  {
    id: "collector",
    name: "Guardián de la colección",
    description: "Descubre cuatro animales distintos.",
    check: (progress) => (progress.animalsFound || []).length >= 4
  },
  {
    id: "three-stars",
    name: "Cielo despejado",
    description: "Consigue 3 estrellas en un nivel.",
    check: (progress) =>
      Object.values(progress.levels || {}).some(l => l.bestStars === 3)
  },
  {
    id: "world-awake",
    name: "El mundo despierta",
    description: "Completa los tres primeros territorios.",
    check: (progress) => Object.keys(progress.levels || {}).length >= 3
  }
];
