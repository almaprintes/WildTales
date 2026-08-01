// pwa.js — Registro del service worker y ayuda para instalar en iPhone.
// Todas las rutas son relativas para funcionar dentro de una subcarpeta
// de GitHub Pages.

import { basePath } from "./config.js";

export function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  const doRegister = () => {
    const swUrl = `${basePath()}service-worker.js`;
    navigator.serviceWorker.register(swUrl).catch(() => {
      // Si falla (por ejemplo en un entorno sin https), el juego sigue
      // funcionando con normalidad, simplemente sin caché offline.
    });
  };
  // El evento "load" puede haberse disparado ya antes de que este módulo
  // se ejecute (típico en un sitio estático que carga muy rápido), así
  // que si el documento ya terminó de cargar, registramos de inmediato
  // en lugar de esperar un evento que nunca llegará.
  if (document.readyState === "complete") {
    doRegister();
  } else {
    window.addEventListener("load", doRegister);
  }
}

export function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
}

export function isIOS() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

export function shouldOfferInstallHelp() {
  return isIOS() && !isStandalone();
}
