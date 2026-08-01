// levels.js — Datos de los niveles de WildTales
// Para añadir un nivel nuevo: copia un bloque, cambia el id, la escena y
// los objetos. El motor del juego no necesita cambios. También puedes usar
// tools/level-editor.html para generar este bloque visualmente.
//
// Coordenadas: todas son relativas (0 a 1) sobre el tamaño real de la
// escena en pantalla, así el juego funciona igual en cualquier iPhone.

export const LEVELS = [
  {
    id: "forest-awakens",
    order: 1,
    title: "El bosque despierta",
    subtitle: "Bosque · Claro · Riachuelo",
    description: "Una pequeña historia entre el bosque y el riachuelo.",
    difficulty: "easy",
    timeLimit: 90,
    scene: "assets/scenes/forest.svg",
    thumbnail: "assets/scenes/forest.svg",
    finalMessage: "Has devuelto la vida al bosque.",
    finalVideo: null,
    dedication: "Este pequeño mundo nació para ti, Saray.",
    ambient: "forest",
    objects: [
      {
        id: "zorro",
        name: "El zorro",
        clue: "Encuentra quién dejó estas huellas.",
        x: 0.27, y: 0.715, width: 0.20, height: 0.13,
        revealRadius: 0.22,
        timeBonus: 4,
        animation: "lift-head",
        category: "animal",
        animalId: "zorro"
      },
      {
        id: "moras",
        name: "Las moras",
        clue: "¿Qué buscaba entre los arbustos?",
        x: 0.10, y: 0.50, width: 0.20, height: 0.16,
        revealRadius: 0.20,
        timeBonus: 4,
        animation: "sway",
        category: "planta",
        animalId: null
      },
      {
        id: "abeja",
        name: "La abeja",
        clue: "¿Quién ayudó a que crecieran?",
        x: 0.615, y: 0.395, width: 0.09, height: 0.07,
        revealRadius: 0.16,
        timeBonus: 4,
        animation: "circle-fly",
        category: "animal",
        animalId: "abeja"
      },
      {
        id: "flores",
        name: "Las flores",
        clue: "¿Dónde recoge el polen?",
        x: 0.53, y: 0.585, width: 0.22, height: 0.12,
        revealRadius: 0.20,
        timeBonus: 4,
        animation: "bloom",
        category: "planta",
        animalId: null
      },
      {
        id: "colmena",
        name: "La colmena",
        clue: "¿Dónde guarda su recompensa?",
        x: 0.71, y: 0.185, width: 0.13, height: 0.14,
        revealRadius: 0.20,
        timeBonus: 4,
        animation: "pulse",
        category: "hogar",
        animalId: null
      },
      {
        id: "roble",
        name: "El gran roble",
        clue: "¿Qué gran guardián protege este pequeño mundo?",
        x: 0.40, y: 0.26, width: 0.28, height: 0.40,
        revealRadius: 0.32,
        timeBonus: 4,
        animation: "leaves-tremble",
        category: "planta",
        animalId: null
      }
    ]
  },
  {
    id: "river-secret",
    order: 2,
    title: "El secreto del río",
    subtitle: "Montaña · Río · Bosque húmedo",
    description: "Sigue el agua desde la nube hasta el mar interior del bosque.",
    difficulty: "medium",
    timeLimit: 75,
    scene: "assets/scenes/river.svg",
    thumbnail: "assets/scenes/river.svg",
    finalMessage: "El río vuelve a recordar su camino.",
    finalVideo: null,
    dedication: null,
    ambient: "water",
    objects: [
      {
        id: "nube",
        name: "La nube",
        clue: "¿Qué guarda el agua antes de caer?",
        x: 0.53, y: 0.065, width: 0.24, height: 0.10,
        revealRadius: 0.20,
        timeBonus: 4,
        animation: "drift",
        category: "clima",
        animalId: null
      },
      {
        id: "lluvia",
        name: "La lluvia",
        clue: "¿Qué despierta la montaña esta mañana?",
        x: 0.28, y: 0.155, width: 0.20, height: 0.13,
        revealRadius: 0.20,
        timeBonus: 4,
        animation: "fall",
        category: "clima",
        animalId: null
      },
      {
        id: "arroyo",
        name: "El arroyo",
        clue: "¿Dónde empieza el viaje del agua?",
        x: 0.40, y: 0.295, width: 0.18, height: 0.11,
        revealRadius: 0.18,
        timeBonus: 4,
        animation: "ripple",
        category: "agua",
        animalId: null
      },
      {
        id: "trucha",
        name: "La trucha",
        clue: "¿Quién nada contracorriente?",
        x: 0.485, y: 0.545, width: 0.15, height: 0.09,
        revealRadius: 0.18,
        timeBonus: 4,
        animation: "swim",
        category: "animal",
        animalId: "trucha"
      },
      {
        id: "nutria",
        name: "La nutria",
        clue: "¿Quién juega entre las piedras del río?",
        x: 0.20, y: 0.675, width: 0.18, height: 0.14,
        revealRadius: 0.20,
        timeBonus: 4,
        animation: "emerge",
        category: "animal",
        animalId: "nutria"
      },
      {
        id: "juncos",
        name: "Los juncos",
        clue: "¿Dónde descansan las libélulas?",
        x: 0.665, y: 0.715, width: 0.17, height: 0.16,
        revealRadius: 0.20,
        timeBonus: 4,
        animation: "sway",
        category: "planta",
        animalId: null
      },
      {
        id: "libelula",
        name: "La libélula",
        clue: "¿Quién vigila el río con alas de cristal?",
        x: 0.605, y: 0.585, width: 0.09, height: 0.07,
        revealRadius: 0.16,
        timeBonus: 4,
        animation: "wing-flutter",
        category: "animal",
        animalId: "libelula"
      }
    ]
  },
  {
    id: "ocean-journey",
    order: 3,
    title: "Viaje hacia el océano",
    subtitle: "Playa · Dunas · Mar · Arrecife",
    description: "Acompaña a una tortuga recién nacida hasta el arrecife.",
    difficulty: "hard",
    timeLimit: 60,
    scene: "assets/scenes/ocean.svg",
    thumbnail: "assets/scenes/ocean.svg",
    finalMessage: "El océano ha abierto de nuevo sus caminos.",
    finalVideo: null,
    dedication: null,
    ambient: "coast",
    objects: [
      {
        id: "huevo",
        name: "El huevo",
        clue: "¿Qué esconde la arena tibia?",
        x: 0.255, y: 0.775, width: 0.11, height: 0.08,
        revealRadius: 0.16,
        timeBonus: 4,
        animation: "wobble",
        category: "animal",
        animalId: null
      },
      {
        id: "tortuga-bebe",
        name: "La tortuga bebé",
        clue: "¿Quién rompe el cascarón esta noche?",
        x: 0.415, y: 0.79, width: 0.11, height: 0.075,
        revealRadius: 0.17,
        timeBonus: 4,
        animation: "crawl",
        category: "animal",
        animalId: "tortuga"
      },
      {
        id: "rastro",
        name: "El rastro en la arena",
        clue: "¿Qué deja tras de sí en su camino al mar?",
        x: 0.47, y: 0.855, width: 0.22, height: 0.06,
        revealRadius: 0.20,
        timeBonus: 4,
        animation: "fade-trail",
        category: "huella",
        animalId: null
      },
      {
        id: "ola",
        name: "La ola",
        clue: "¿Quién la recibe en la orilla?",
        x: 0.33, y: 0.615, width: 0.32, height: 0.10,
        revealRadius: 0.24,
        timeBonus: 4,
        animation: "wave-roll",
        category: "agua",
        animalId: null
      },
      {
        id: "tortuga-adulta",
        name: "La tortuga adulta",
        clue: "¿En quién se convertirá con los años?",
        x: 0.635, y: 0.435, width: 0.19, height: 0.11,
        revealRadius: 0.22,
        timeBonus: 4,
        animation: "glide",
        category: "animal",
        animalId: "tortuga-adulta"
      },
      {
        id: "coral",
        name: "El coral",
        clue: "¿Dónde construye su hogar el arrecife?",
        x: 0.53, y: 0.275, width: 0.24, height: 0.16,
        revealRadius: 0.22,
        timeBonus: 4,
        animation: "sway",
        category: "planta",
        animalId: null
      },
      {
        id: "pez-limpiador",
        name: "El pez limpiador",
        clue: "¿Quién lo mantiene limpio y sano?",
        x: 0.605, y: 0.225, width: 0.09, height: 0.06,
        revealRadius: 0.16,
        timeBonus: 4,
        animation: "dart",
        category: "animal",
        animalId: "pez-limpiador"
      }
    ]
  }
];

export function getLevelById(id) {
  return LEVELS.find(l => l.id === id) || null;
}

export function getNextLevel(id) {
  const level = getLevelById(id);
  if (!level) return null;
  return LEVELS.find(l => l.order === level.order + 1) || null;
}
