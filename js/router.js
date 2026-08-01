// router.js — Navegación entre pantallas. Cada pantalla es una sección
// <section data-screen="..."> dentro de index.html. Usa history.pushState
// para que el gesto de volver del sistema funcione de forma razonable.

class Router {
  constructor() {
    this.current = null;
    this.stack = [];
    this.listeners = new Set();
    window.addEventListener("popstate", (e) => {
      const screen = (e.state && e.state.screen) || "cover";
      this._activate(screen, e.state && e.state.params, false);
    });
  }

  onNavigate(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  go(screen, params = {}, { replace = false } = {}) {
    if (replace) {
      history.replaceState({ screen, params }, "", `#${screen}`);
    } else {
      history.pushState({ screen, params }, "", `#${screen}`);
    }
    this._activate(screen, params, true);
  }

  back() {
    history.back();
  }

  _activate(screen, params, pushed) {
    const sections = document.querySelectorAll("[data-screen]");
    sections.forEach(sec => {
      sec.classList.toggle("is-active", sec.dataset.screen === screen);
    });
    this.current = screen;
    this.listeners.forEach(fn => fn(screen, params || {}));
  }

  init(initialScreen = "cover") {
    // Siempre se arranca en la pantalla inicial (portada), nunca restaurando
    // un hash antiguo: pantallas como "game" o "result" no tienen sentido
    // sin una partida activa en memoria, así que confiar en el hash tras
    // recargar podría dejar al jugador en una pantalla rota.
    history.replaceState({ screen: initialScreen, params: {} }, "", `#${initialScreen}`);
    this._activate(initialScreen, {}, false);
  }
}

export const router = new Router();
