// gallery.js — Pinta la galería de escenas completadas y la colección
// de animales descubiertos.

import { LEVELS } from "../data/levels.js";
import { ANIMALS } from "../data/animals.js";
import { icon } from "./icons.js";

export function renderGallery(root, state, onOpen) {
  const grid = root.querySelector("[data-gallery-grid]");
  const empty = root.querySelector("[data-gallery-empty]");
  grid.innerHTML = "";

  const completed = LEVELS.filter(l => state.progress.levels[l.id]);
  empty.hidden = completed.length > 0;

  completed.forEach((level) => {
    const fav = state.isFavorite(level.id);
    const thumbUrl = new URL(level.thumbnail, document.baseURI).href;
    const item = document.createElement("button");
    item.type = "button";
    item.className = "gallery-item";
    item.innerHTML = `
      <span class="gallery-item__thumb" style="--thumb-url:url('${thumbUrl}')"></span>
      <span class="gallery-item__title">${level.title}</span>
      <span class="gallery-item__fav ${fav ? "is-active" : ""}">${icon(fav ? "heart" : "heartOutline")}</span>
    `;
    item.addEventListener("click", () => onOpen(level.id));
    grid.appendChild(item);
  });
}

export function renderCollection(root, state) {
  const grid = root.querySelector("[data-collection-grid]");
  grid.innerHTML = "";

  ANIMALS.forEach((animal) => {
    const found = state.progress.animalsFound.includes(animal.id);
    const card = document.createElement("div");
    card.className = "animal-card" + (found ? "" : " animal-card--locked");
    card.innerHTML = `
      <span class="animal-card__icon">${icon("paw")}</span>
      <span class="animal-card__name">${found ? animal.name : "???"}</span>
      <span class="animal-card__biome">${found ? animal.biome : "Sin descubrir"}</span>
      ${found ? `<p class="animal-card__fact">${animal.fact}</p>` : ""}
    `;
    grid.appendChild(card);
  });
}
