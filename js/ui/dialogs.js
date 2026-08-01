// dialogs.js — Pantalla de pausa, resultado de nivel y un modal de
// confirmación reutilizable para acciones sensibles (como reiniciar datos).

import { icon } from "./icons.js";

export function fillResult(root, { level, result, isNewRecord }) {
  root.querySelector("[data-result-title]").textContent = level.title;
  root.querySelector("[data-result-message]").textContent = level.finalMessage;

  const starsWrap = root.querySelector("[data-result-stars]");
  starsWrap.innerHTML = "";
  for (let i = 0; i < 3; i++) {
    const span = document.createElement("span");
    span.className = "result-star" + (i < result.stars ? " is-lit" : "");
    span.innerHTML = icon(i < result.stars ? "star" : "starOutline", "icon-star-lg");
    starsWrap.appendChild(span);
  }

  root.querySelector("[data-result-time]").textContent =
    result.relaxed ? "—" : `${Math.floor(result.timeLeft / 60)}:${String(result.timeLeft % 60).padStart(2, "0")}`;
  root.querySelector("[data-result-errors]").textContent = result.errors;
  root.querySelector("[data-result-combo]").textContent = `x${result.bestCombo}`;
  root.querySelector("[data-result-record]").hidden = !isNewRecord;
}

export function showDedication(root, text) {
  const el = root.querySelector("[data-dedication]");
  el.querySelector("[data-dedication-text]").textContent = text;
  el.hidden = false;
  requestAnimationFrame(() => el.classList.add("is-visible"));
}

export function hideDedication(root) {
  const el = root.querySelector("[data-dedication]");
  el.classList.remove("is-visible");
  window.setTimeout(() => { el.hidden = true; }, 400);
}

let confirmResolver = null;

export function initConfirmDialog(root) {
  const dialog = root.querySelector("[data-confirm-dialog]");
  dialog.querySelector("[data-confirm-accept]").addEventListener("click", () => {
    dialog.hidden = true;
    if (confirmResolver) confirmResolver(true);
  });
  dialog.querySelector("[data-confirm-cancel]").addEventListener("click", () => {
    dialog.hidden = true;
    if (confirmResolver) confirmResolver(false);
  });
}

export function askConfirm(root, { title, message, acceptLabel = "Aceptar" }) {
  const dialog = root.querySelector("[data-confirm-dialog]");
  dialog.querySelector("[data-confirm-title]").textContent = title;
  dialog.querySelector("[data-confirm-message]").textContent = message;
  dialog.querySelector("[data-confirm-accept]").textContent = acceptLabel;
  dialog.hidden = false;
  return new Promise((resolve) => { confirmResolver = resolve; });
}
