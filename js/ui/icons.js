// icons.js — Pequeños iconos SVG en línea, reutilizados por toda la
// interfaz. Ninguno depende de archivos externos ni de emojis.

export const ICONS = {
  lock: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  star: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.55 5.6 6.05.68-4.55 4.2 1.2 6-5.25-3.1-5.25 3.1 1.2-6-4.55-4.2 6.05-.68z" fill="currentColor"/></svg>`,
  starOutline: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.55 5.6 6.05.68-4.55 4.2 1.2 6-5.25-3.1-5.25 3.1 1.2-6-4.55-4.2 6.05-.68z" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>`,
  pause: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor"/></svg>`,
  play: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5.5v13l11-6.5z" fill="currentColor"/></svg>`,
  soundOn: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  soundOff: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 9l4 6M20 9l-4 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  back: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`,
  help: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M9.6 9.3a2.4 2.4 0 1 1 3.4 2.2c-.8.4-1.2.9-1.2 1.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/><circle cx="12" cy="16.6" r="1" fill="currentColor"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-9.3-8.7C1.2 8 3 5 6.2 5c2 0 3.3 1.1 4 2.2A4.8 4.8 0 0 1 14.1 5c3.2 0 5 3 4 6.3C15.3 15.6 12 20 12 20z" fill="currentColor"/></svg>`,
  heartOutline: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-9.3-8.7C1.2 8 3 5 6.2 5c2 0 3.3 1.1 4 2.2A4.8 4.8 0 0 1 14.1 5c3.2 0 5 3 4 6.3C15.3 15.6 12 20 12 20z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M12 3.5v2.2M12 18.3v2.2M20.5 12h-2.2M5.7 12H3.5M17.7 6.3l-1.5 1.5M7.8 16.2l-1.5 1.5M17.7 17.7l-1.5-1.5M7.8 7.8L6.3 6.3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  gallery: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2.2" stroke="currentColor" stroke-width="1.6" fill="none"/><circle cx="8.5" cy="9.5" r="1.6" fill="currentColor"/><path d="M4.5 17l5-5 3 3 3.5-4.5 4.5 5.5" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round"/></svg>`,
  paw: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="9" r="2" fill="currentColor"/><circle cx="12" cy="7" r="2" fill="currentColor"/><circle cx="17" cy="9" r="2" fill="currentColor"/><path d="M12 12c-3.3 0-5.5 2.1-5.5 4.4 0 1.7 1.5 2.6 3 2.1.9-.3 1.6-.5 2.5-.5s1.6.2 2.5.5c1.5.5 3-.4 3-2.1 0-2.3-2.2-4.4-5.5-4.4z" fill="currentColor"/></svg>`,
  close: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  compass: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M15.5 8.5l-2 5-5 2 2-5z" fill="currentColor"/></svg>`,
  flash: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3L5 13.5h5.2L10 21l8-11.5h-5.2z" fill="currentColor"/></svg>`,
  whisper: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12c2-4 5-6 8-6s6 2 8 6c-2 4-5 6-8 6s-6-2-8-6z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M12 7v5l3.5 2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>`,
  zoomReset: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="4.5" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.6" fill="none"/><rect x="13.5" y="13.5" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M10.5 10.5l3 3" stroke="currentColor" stroke-width="1.6"/></svg>`
};

export function icon(name, extraClass = "") {
  return `<span class="icon ${extraClass}">${ICONS[name] || ""}</span>`;
}
