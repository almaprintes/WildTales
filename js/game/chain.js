// chain.js — Controla el avance de la cadena narrativa de pistas.
// El jugador nunca ve la lista completa de objetos, solo la pista actual.

export class ClueChain {
  constructor(objects) {
    this.objects = objects;
    this.index = 0;
    this.found = new Set();
  }

  get currentObject() {
    return this.objects[this.index] || null;
  }

  get currentClue() {
    const obj = this.currentObject;
    return obj ? obj.clue : null;
  }

  get total() {
    return this.objects.length;
  }

  get foundCount() {
    return this.found.size;
  }

  get isComplete() {
    return this.index >= this.objects.length;
  }

  markFound(objectId) {
    this.found.add(objectId);
    this.index += 1;
    return this.isComplete;
  }

  progressRatio() {
    return this.total === 0 ? 0 : this.foundCount / this.total;
  }
}
