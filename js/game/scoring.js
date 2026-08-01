// scoring.js — Cálculo de estrellas al terminar un nivel.
// Los umbrales pueden ajustarse desde config.js (STAR_THRESHOLDS).

import { STAR_THRESHOLDS } from "../config.js";

export function calculateStars({ timeLeft, timeLimit, errors, relaxed }) {
  if (relaxed) {
    // En modo relajado no hay presión de tiempo: las estrellas premian
    // la precisión únicamente.
    if (errors === 0) return 3;
    if (errors <= STAR_THRESHOLDS.threeStarsMaxErrors) return 2;
    return 1;
  }
  const ratio = timeLimit > 0 ? timeLeft / timeLimit : 0;
  if (
    ratio >= STAR_THRESHOLDS.threeStarsTimeLeftPct &&
    errors <= STAR_THRESHOLDS.threeStarsMaxErrors
  ) {
    return 3;
  }
  if (ratio >= STAR_THRESHOLDS.twoStarsTimeLeftPct) {
    return 2;
  }
  return 1;
}
