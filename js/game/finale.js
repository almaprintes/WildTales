// finale.js — Orquesta la secuencia final al completar un nivel:
// oculta la interfaz, revela el color completo, anima el ecosistema y
// muestra la frase final (y la dedicatoria, solo la primera vez en el
// primer nivel).

export async function playFinale({ sceneStage, reveal, level, isFirstCompletion, reduceMotion }) {
  sceneStage.classList.add("finale-mode");

  if (level.finalVideo) {
    await playVideoFinale(sceneStage, level.finalVideo);
  } else {
    reveal.revealAll(reduceMotion ? 1 : 1300);
    sceneStage.classList.add("finale-camera");
    await wait(reduceMotion ? 300 : 1600);
  }

  return {
    showDedication: !!(level.dedication && isFirstCompletion)
  };
}

function playVideoFinale(sceneStage, src) {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.src = src;
    video.autoplay = true;
    video.muted = true;
    video.playsInline = true;
    video.className = "finale-video";
    video.addEventListener("ended", () => resolve());
    video.addEventListener("error", () => resolve());
    sceneStage.appendChild(video);
    video.play().catch(() => resolve());
  });
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
