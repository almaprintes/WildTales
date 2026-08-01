// map.js — Pinta el mapa de escenas. Los niveles completados recuperan
// el color, los bloqueados aparecen desaturados.

import { LEVELS } from "../data/levels.js";
import { icon } from "./icons.js";

export function renderMap(root, state, onSelect) {
  const list = root.querySelector("[data-map-list]");
  list.innerHTML = "";

  LEVELS.forEach((level) => {
    const unlocked = state.isLevelUnlocked(level.id);
    const progress = state.progress.levels[level.id];
    const card = document.createElement("button");
    card.type = "button";
    card.className = "map-card" + (unlocked ? "" : " map-card--locked");
    card.disabled = !unlocked;

    const stars = progress ? progress.bestStars : 0;
    let starsHtml = '<span class="map-card__stars">';
    for (let i = 0; i < 3; i++) starsHtml += icon(i < stars ? "star" : "starOutline", "icon-star");
    starsHtml += "</span>";

    const thumbUrl = new URL(level.thumbnail, document.baseURI).href;
    card.innerHTML = `
      <span class="map-card__thumb" style="--thumb-url:url('${thumbUrl}')"></span>
      <span class="map-card__body">
        <span class="map-card__title">${level.title}</span>
        <span class="map-card__subtitle">${level.subtitle}</span>
        ${unlocked ? starsHtml : `<span class="map-card__lock">${icon("lock")}</span>`}
      </span>
    `;
    if (unlocked) {
      card.addEventListener("click", () => onSelect(level.id));
    }
    list.appendChild(card);
  });
}
