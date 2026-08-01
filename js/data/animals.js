// animals.js — Ficha de cada animal que puede descubrirse en el juego.
// Los textos son descripciones originales y breves, escritas para este proyecto.

export const ANIMALS = [
  {
    id: "zorro",
    name: "Zorro rojo",
    biome: "Bosque",
    level: "forest-awakens",
    fact: "Camina con pasos tan ligeros que apenas deja rastro sobre las hojas secas."
  },
  {
    id: "abeja",
    name: "Abeja melífera",
    biome: "Bosque",
    level: "forest-awakens",
    fact: "Visita cientos de flores cada día sin darse cuenta de lo importante que es."
  },
  {
    id: "trucha",
    name: "Trucha común",
    biome: "Río",
    level: "river-secret",
    fact: "Prefiere nadar hacia el origen del agua, nunca a favor de la corriente."
  },
  {
    id: "nutria",
    name: "Nutria de río",
    biome: "Río",
    level: "river-secret",
    fact: "Cierra las orejas y la nariz bajo el agua y aun así encuentra el camino."
  },
  {
    id: "libelula",
    name: "Libélula azul",
    biome: "Río",
    level: "river-secret",
    fact: "Puede mover sus cuatro alas de forma independiente, como un pequeño helicóptero."
  },
  {
    id: "tortuga",
    name: "Tortuga marina recién nacida",
    biome: "Costa",
    level: "ocean-journey",
    fact: "Encuentra el mar guiándose por el brillo del horizonte, incluso de noche."
  },
  {
    id: "tortuga-adulta",
    name: "Tortuga marina adulta",
    biome: "Océano",
    level: "ocean-journey",
    fact: "Puede recorrer miles de kilómetros y regresar a la misma playa donde nació."
  },
  {
    id: "pez-limpiador",
    name: "Pez limpiador",
    biome: "Arrecife",
    level: "ocean-journey",
    fact: "Otros peces hacen fila pacientemente esperando su turno para ser limpiados."
  }
];

export function getAnimalById(id) {
  return ANIMALS.find(a => a.id === id) || null;
}
