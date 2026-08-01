// service-worker.js — Caché offline versionada. Todas las rutas son
// relativas a la ubicación de este archivo, así funciona igual si el
// proyecto se publica en la raíz de GitHub Pages o dentro de una
// subcarpeta (usuario.github.io/wildtales/).
//
// IMPORTANTE: al publicar una actualización, sube el número de
// CACHE_VERSION (y el de js/config.js) para invalidar la caché antigua.
// Ver README.md → "Cómo publicar una actualización".

const CACHE_VERSION = "wildtales-v0.1.0";

const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./favicon.ico",

  "./css/base.css",
  "./css/game.css",
  "./css/animations.css",
  "./css/responsive.css",
  "./css/accessibility.css",

  "./js/app.js",
  "./js/config.js",
  "./js/router.js",
  "./js/state.js",
  "./js/storage.js",
  "./js/audio.js",
  "./js/pwa.js",

  "./js/ui/screens.js",
  "./js/ui/dialogs.js",
  "./js/ui/hud.js",
  "./js/ui/map.js",
  "./js/ui/gallery.js",
  "./js/ui/icons.js",

  "./js/game/game-engine.js",
  "./js/game/hidden-object.js",
  "./js/game/timer.js",
  "./js/game/chain.js",
  "./js/game/reveal.js",
  "./js/game/scoring.js",
  "./js/game/finale.js",
  "./js/game/zoom.js",

  "./js/data/levels.js",
  "./js/data/animals.js",
  "./js/data/achievements.js",
  "./js/data/settings.js",

  "./assets/scenes/forest.svg",
  "./assets/scenes/river.svg",
  "./assets/scenes/ocean.svg",

  "./assets/icons/apple-touch-icon.png",
  "./assets/icons/favicon.svg",
  "./assets/icons/favicon.png",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-maskable-192.png",
  "./assets/icons/icon-maskable-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith("wildtales-") && key !== CACHE_VERSION)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const clone = res.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(req, clone));
          }
          return res;
        })
        .catch(() => cached || caches.match("./index.html"));
      return cached || networkFetch;
    })
  );
});
