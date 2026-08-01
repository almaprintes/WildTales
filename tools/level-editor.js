// level-editor.js — Editor de niveles autónomo. No usa módulos ES ni
// depende del resto del proyecto: funciona abriendo este archivo tal
// cual, incluso con doble clic (protocolo file://).

(function () {
  "use strict";

  const $ = (sel) => document.querySelector(sel);

  const el = {
    fileInput: $("#sceneFileInput"),
    addModeBtn: $("#addModeBtn"),
    deleteObjBtn: $("#deleteObjBtn"),
    testLevelBtn: $("#testLevelBtn"),
    resetTestBtn: $("#resetTestBtn"),
    exitTestBtn: $("#exitTestBtn"),
    canvas: $("#edCanvas"),
    canvasEmpty: $("#edCanvasEmpty"),
    sceneImg: $("#edSceneImg"),
    hitboxes: $("#edHitboxes"),
    testBanner: $("#edTestBanner"),
    testClue: $("#edTestClue"),

    levelId: $("#levelId"),
    levelTitle: $("#levelTitle"),
    levelSubtitle: $("#levelSubtitle"),
    levelDescription: $("#levelDescription"),
    levelDifficulty: $("#levelDifficulty"),
    levelTime: $("#levelTime"),
    levelAmbient: $("#levelAmbient"),
    levelFinalMessage: $("#levelFinalMessage"),
    levelDedication: $("#levelDedication"),
    levelScenePath: $("#levelScenePath"),

    objectList: $("#edObjectList"),
    objectForm: $("#edObjectForm"),
    objName: $("#objName"),
    objId: $("#objId"),
    objClue: $("#objClue"),
    objTimeBonus: $("#objTimeBonus"),
    objPenalty: $("#objPenalty"),
    objRevealRadius: $("#objRevealRadius"),
    objAnimation: $("#objAnimation"),
    objCategory: $("#objCategory"),
    objAnimalId: $("#objAnimalId"),

    exportBtn: $("#exportBtn"),
    importBtn: $("#importBtn"),
    copyBtn: $("#copyBtn"),
    jsonArea: $("#jsonArea"),
    status: $("#edStatus")
  };

  let level = defaultLevel();
  let selectedId = null;
  let addMode = false;
  let testMode = false;
  let testIndex = 0;
  let drag = null;

  function defaultLevel() {
    return {
      id: "",
      title: "",
      subtitle: "",
      description: "",
      difficulty: "easy",
      timeLimit: 90,
      scene: "",
      thumbnail: "",
      finalMessage: "",
      finalVideo: null,
      dedication: null,
      ambient: "forest",
      objects: []
    };
  }

  function setStatus(msg) {
    el.status.textContent = msg;
    if (msg) window.setTimeout(() => { if (el.status.textContent === msg) el.status.textContent = ""; }, 3500);
  }

  function slugify(text) {
    return (text || "")
      .toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || ("objeto-" + Math.random().toString(36).slice(2, 7));
  }

  // ---------- Carga de escena ----------

  el.fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    el.sceneImg.onload = () => {
      const w = el.sceneImg.naturalWidth || 1000;
      const h = el.sceneImg.naturalHeight || 1500;
      el.canvas.style.aspectRatio = `${w} / ${h}`;
      el.canvasEmpty.hidden = true;
      el.sceneImg.hidden = false;
    };
    el.sceneImg.src = url;
    level.scenePath = file.name;
    el.levelScenePath.value = `assets/scenes/${file.name}`;
    level.scene = el.levelScenePath.value;
    setStatus(`Escena cargada: ${file.name}`);
  });

  // ---------- Modo añadir área ----------

  el.addModeBtn.addEventListener("click", () => {
    addMode = !addMode;
    el.addModeBtn.textContent = `Añadir área: ${addMode ? "ON" : "OFF"}`;
    el.addModeBtn.classList.toggle("is-on", addMode);
  });

  el.canvas.addEventListener("click", (e) => {
    if (testMode) return handleTestTap(e);
    if (!addMode) return;
    if (e.target !== el.canvas && e.target !== el.hitboxes && e.target !== el.sceneImg) return;
    if (el.sceneImg.hidden) { setStatus("Carga primero una escena."); return; }

    const rect = el.canvas.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    addObjectAt(relX, relY);
  });

  function addObjectAt(relX, relY) {
    const w = 0.14, h = 0.10;
    const x = clamp(relX - w / 2, 0, 1 - w);
    const y = clamp(relY - h / 2, 0, 1 - h);
    const n = level.objects.length + 1;
    const obj = {
      id: `objeto-${n}`,
      name: `Nuevo objeto ${n}`,
      clue: "",
      x, y, width: w, height: h,
      revealRadius: 0.18,
      timeBonus: 4,
      penalty: 5,
      animation: "pulse",
      category: "",
      animalId: ""
    };
    level.objects.push(obj);
    selectedId = obj.id;
    renderAll();
  }

  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

  // ---------- Render ----------

  function renderAll() {
    renderObjectList();
    renderHitboxes();
    renderObjectForm();
  }

  function renderObjectList() {
    el.objectList.innerHTML = "";
    level.objects.forEach((obj, i) => {
      const li = document.createElement("li");
      li.className = obj.id === selectedId ? "is-selected" : "";
      li.innerHTML = `<span>${i + 1}. ${escapeHtml(obj.name || obj.id)}</span>`;
      li.addEventListener("click", () => { selectedId = obj.id; renderAll(); });

      const btns = document.createElement("span");
      btns.className = "ed-order-btns";
      const up = document.createElement("button");
      up.type = "button"; up.textContent = "↑";
      up.addEventListener("click", (ev) => { ev.stopPropagation(); moveObj(i, -1); });
      const down = document.createElement("button");
      down.type = "button"; down.textContent = "↓";
      down.addEventListener("click", (ev) => { ev.stopPropagation(); moveObj(i, 1); });
      btns.append(up, down);
      li.appendChild(btns);
      el.objectList.appendChild(li);
    });
  }

  function moveObj(index, dir) {
    const newIndex = index + dir;
    if (newIndex < 0 || newIndex >= level.objects.length) return;
    const [item] = level.objects.splice(index, 1);
    level.objects.splice(newIndex, 0, item);
    renderAll();
  }

  function renderHitboxes() {
    el.hitboxes.innerHTML = "";
    level.objects.forEach((obj, i) => {
      const box = document.createElement("div");
      box.className = "hitbox" + (obj.id === selectedId ? " is-selected" : "");
      box.style.left = (obj.x * 100) + "%";
      box.style.top = (obj.y * 100) + "%";
      box.style.width = (obj.width * 100) + "%";
      box.style.height = (obj.height * 100) + "%";

      const label = document.createElement("span");
      label.className = "hitbox__label";
      label.textContent = `${i + 1}. ${obj.name || obj.id}`;
      box.appendChild(label);

      const handle = document.createElement("span");
      handle.className = "hitbox__handle";
      box.appendChild(handle);

      box.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        selectedId = obj.id;
        renderAll();
        startDrag(e, obj, "move");
      });
      handle.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        selectedId = obj.id;
        startDrag(e, obj, "resize");
      });

      el.hitboxes.appendChild(box);
    });
  }

  function startDrag(e, obj, type) {
    if (testMode) return;
    const rect = el.canvas.getBoundingClientRect();
    drag = {
      type, obj,
      startClientX: e.clientX, startClientY: e.clientY,
      startX: obj.x, startY: obj.y, startW: obj.width, startH: obj.height,
      rectW: rect.width, rectH: rect.height
    };
  }

  window.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = (e.clientX - drag.startClientX) / drag.rectW;
    const dy = (e.clientY - drag.startClientY) / drag.rectH;
    if (drag.type === "move") {
      drag.obj.x = clamp(drag.startX + dx, 0, 1 - drag.obj.width);
      drag.obj.y = clamp(drag.startY + dy, 0, 1 - drag.obj.height);
    } else {
      drag.obj.width = clamp(drag.startW + dx, 0.03, 1 - drag.obj.x);
      drag.obj.height = clamp(drag.startH + dy, 0.03, 1 - drag.obj.y);
    }
    renderHitboxes();
  });
  window.addEventListener("pointerup", () => { drag = null; });

  function renderObjectForm() {
    const obj = level.objects.find(o => o.id === selectedId);
    el.objectForm.hidden = !obj;
    if (!obj) return;
    el.objName.value = obj.name;
    el.objId.value = obj.id;
    el.objClue.value = obj.clue;
    el.objTimeBonus.value = obj.timeBonus;
    el.objPenalty.value = obj.penalty;
    el.objRevealRadius.value = obj.revealRadius;
    el.objAnimation.value = obj.animation;
    el.objCategory.value = obj.category || "";
    el.objAnimalId.value = obj.animalId || "";
  }

  [
    ["objName", "name", "text"],
    ["objClue", "clue", "text"],
    ["objTimeBonus", "timeBonus", "number"],
    ["objPenalty", "penalty", "number"],
    ["objRevealRadius", "revealRadius", "number"],
    ["objAnimation", "animation", "text"],
    ["objCategory", "category", "text"],
    ["objAnimalId", "animalId", "text"]
  ].forEach(([elId, prop, kind]) => {
    el[elId].addEventListener("input", () => {
      const obj = level.objects.find(o => o.id === selectedId);
      if (!obj) return;
      obj[prop] = kind === "number" ? parseFloat(el[elId].value) || 0 : el[elId].value;
      if (prop === "name" || prop === "revealRadius") renderAll();
    });
  });

  el.objId.addEventListener("change", () => {
    const obj = level.objects.find(o => o.id === selectedId);
    if (!obj) return;
    const newId = slugify(el.objId.value);
    obj.id = newId;
    selectedId = newId;
    renderAll();
  });

  el.deleteObjBtn.addEventListener("click", () => {
    if (!selectedId) { setStatus("Selecciona primero un objeto."); return; }
    level.objects = level.objects.filter(o => o.id !== selectedId);
    selectedId = null;
    renderAll();
  });

  // ---------- Datos de nivel ----------

  function syncLevelMetaFromForm() {
    level.id = el.levelId.value.trim();
    level.title = el.levelTitle.value.trim();
    level.subtitle = el.levelSubtitle.value.trim();
    level.description = el.levelDescription.value.trim();
    level.difficulty = el.levelDifficulty.value;
    level.timeLimit = parseInt(el.levelTime.value, 10) || 90;
    level.ambient = el.levelAmbient.value;
    level.finalMessage = el.levelFinalMessage.value.trim();
    level.dedication = el.levelDedication.value.trim() || null;
    level.scene = el.levelScenePath.value.trim();
    level.thumbnail = level.scene;
  }

  [el.levelId, el.levelTitle, el.levelSubtitle, el.levelDescription, el.levelDifficulty,
    el.levelTime, el.levelAmbient, el.levelFinalMessage, el.levelDedication, el.levelScenePath]
    .forEach(input => input.addEventListener("input", syncLevelMetaFromForm));

  el.levelDifficulty.addEventListener("change", () => {
    const defaults = { easy: 90, medium: 75, hard: 60 };
    if (!el.levelTime.dataset.touched) el.levelTime.value = defaults[el.levelDifficulty.value];
    syncLevelMetaFromForm();
  });
  el.levelTime.addEventListener("input", () => { el.levelTime.dataset.touched = "1"; });

  // ---------- Exportar / Importar ----------

  el.exportBtn.addEventListener("click", () => {
    syncLevelMetaFromForm();
    const clean = JSON.parse(JSON.stringify(level));
    delete clean.scenePath;
    // orden explícito de propiedades, compatible con levels.js
    const ordered = {
      id: clean.id, order: 1, title: clean.title, subtitle: clean.subtitle,
      description: clean.description, difficulty: clean.difficulty,
      timeLimit: clean.timeLimit, scene: clean.scene, thumbnail: clean.thumbnail,
      finalMessage: clean.finalMessage, finalVideo: clean.finalVideo,
      dedication: clean.dedication, ambient: clean.ambient,
      objects: clean.objects.map(o => ({
        id: o.id, name: o.name, clue: o.clue,
        x: round(o.x), y: round(o.y), width: round(o.width), height: round(o.height),
        revealRadius: round(o.revealRadius),
        timeBonus: o.timeBonus, penalty: o.penalty,
        animation: o.animation, category: o.category,
        animalId: o.animalId || null
      }))
    };
    el.jsonArea.value = JSON.stringify(ordered, null, 2);
    setStatus("JSON exportado. Cópialo y pégalo en levels.js.");
  });

  function round(n) { return Math.round(n * 1000) / 1000; }

  el.importBtn.addEventListener("click", () => {
    try {
      const data = JSON.parse(el.jsonArea.value);
      level = {
        id: data.id || "", title: data.title || "", subtitle: data.subtitle || "",
        description: data.description || "", difficulty: data.difficulty || "easy",
        timeLimit: data.timeLimit || 90, scene: data.scene || "", thumbnail: data.thumbnail || data.scene || "",
        finalMessage: data.finalMessage || "", finalVideo: data.finalVideo || null,
        dedication: data.dedication || null, ambient: data.ambient || "forest",
        objects: (data.objects || []).map(o => ({
          id: o.id, name: o.name || o.id, clue: o.clue || "",
          x: o.x || 0, y: o.y || 0, width: o.width || 0.1, height: o.height || 0.1,
          revealRadius: o.revealRadius || 0.18, timeBonus: o.timeBonus || 4,
          penalty: o.penalty || 5, animation: o.animation || "pulse",
          category: o.category || "", animalId: o.animalId || ""
        }))
      };
      selectedId = level.objects[0] ? level.objects[0].id : null;
      paintLevelMetaToForm();
      renderAll();
      setStatus("Nivel importado. Recuerda cargar también su imagen de escena.");
    } catch (err) {
      setStatus("El JSON no es válido: " + err.message);
    }
  });

  function paintLevelMetaToForm() {
    el.levelId.value = level.id;
    el.levelTitle.value = level.title;
    el.levelSubtitle.value = level.subtitle;
    el.levelDescription.value = level.description;
    el.levelDifficulty.value = level.difficulty;
    el.levelTime.value = level.timeLimit;
    el.levelAmbient.value = level.ambient;
    el.levelFinalMessage.value = level.finalMessage;
    el.levelDedication.value = level.dedication || "";
    el.levelScenePath.value = level.scene;
  }

  el.copyBtn.addEventListener("click", async () => {
    if (!el.jsonArea.value) { setStatus("No hay nada que copiar todavía."); return; }
    try {
      await navigator.clipboard.writeText(el.jsonArea.value);
      setStatus("Copiado al portapapeles.");
    } catch (err) {
      el.jsonArea.select();
      document.execCommand("copy");
      setStatus("Copiado (modo compatible).");
    }
  });

  // ---------- Probar nivel ----------

  el.testLevelBtn.addEventListener("click", () => {
    if (level.objects.length === 0) { setStatus("Añade al menos un objeto antes de probar."); return; }
    testMode = true;
    testIndex = 0;
    el.hitboxes.style.display = "none";
    el.testBanner.hidden = false;
    el.testLevelBtn.hidden = true;
    el.resetTestBtn.hidden = false;
    el.exitTestBtn.hidden = false;
    el.addModeBtn.disabled = true;
    updateTestBanner();
  });

  el.resetTestBtn.addEventListener("click", () => { testIndex = 0; updateTestBanner(); });

  el.exitTestBtn.addEventListener("click", () => {
    testMode = false;
    el.hitboxes.style.display = "";
    el.testBanner.hidden = true;
    el.testLevelBtn.hidden = false;
    el.resetTestBtn.hidden = true;
    el.exitTestBtn.hidden = true;
    el.addModeBtn.disabled = false;
  });

  function updateTestBanner() {
    if (testIndex >= level.objects.length) {
      el.testClue.textContent = "¡Cadena completada! Pulsa reiniciar para volver a probar.";
      return;
    }
    el.testClue.textContent = level.objects[testIndex].clue || "(sin pista definida)";
  }

  function handleTestTap(e) {
    if (testIndex >= level.objects.length) return;
    const rect = el.canvas.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    const obj = level.objects[testIndex];
    const cx = obj.x + obj.width / 2, cy = obj.y + obj.height / 2;
    const rx = (obj.width / 2) * 1.15, ry = (obj.height / 2) * 1.15;
    const dx = (relX - cx) / rx, dy = (relY - cy) / ry;
    const inside = dx * dx + dy * dy <= 1;

    el.canvas.style.boxShadow = inside ? "inset 0 0 0 6px #4c7a52" : "inset 0 0 0 6px #b0455a";
    window.setTimeout(() => { el.canvas.style.boxShadow = "none"; }, 220);

    if (inside) {
      testIndex += 1;
      updateTestBanner();
    }
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  // ---------- Arranque ----------

  paintLevelMetaToForm();
  renderAll();
})();
