import * as THREE from "three";

function configureColorTexture(canvas: HTMLCanvasElement, maxAniso: number): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

function configureDataTexture(canvas: HTMLCanvasElement, maxAniso: number): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural walnut wood grain albedo and bump textures for the ceremonial gavel.
 */
export function createWalnutTextures(maxAniso: number) {
  const size = 512;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d")!;

  ctx.fillStyle = "#4b2919";
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const wave =
      Math.sin(y * 0.08) * 14 +
      Math.sin(y * 0.23 + 1.4) * 5 +
      Math.cos(y * 0.03) * 20;
    const tone = Math.max(0, Math.min(1, 0.5 + Math.sin((y + wave) * 0.14) * 0.32 + Math.sin(y * 0.61) * 0.1));
    const r = Math.round(52 + tone * 62);
    const g = Math.round(28 + tone * 34);
    const b = Math.round(16 + tone * 20);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, y, size, 1);

    const bv = Math.round(92 + tone * 72);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(0, y, size, 1);
  }

  // Subtle dark cathedral pores
  ctx.fillStyle = "rgba(22, 10, 5, 0.26)";
  for (let i = 0; i < 420; i++) {
    const x = (i * 197) % size;
    const y = (i * 97) % size;
    const w = 18 + (i % 55);
    ctx.fillRect(x, y, w, 1);
    bCtx.fillStyle = "rgba(40,40,40,0.35)";
    bCtx.fillRect(x, y, w, 1);
  }

  return {
    map: configureColorTexture(colorCanvas, maxAniso),
    bumpMap: configureDataTexture(bumpCanvas, maxAniso),
  };
}

/**
 * Brushed satin brass linear micro-grain bump texture.
 */
export function createBrushedMetalBump(maxAniso: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const streak = 110 + ((y * 53 + Math.sin(y * 1.7) * 28) % 36);
    ctx.fillStyle = `rgb(${streak},${streak},${streak})`;
    ctx.fillRect(0, y, size, 1);
  }
  return configureDataTexture(canvas, maxAniso);
}

/**
 * Satin emerald diplomatic globe texture with gold meridian grid and soft sculptural landmasses.
 */
export function createGlobeTextures(maxAniso: number) {
  const w = 1024;
  const h = 512;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;

  const b = document.createElement("canvas");
  b.width = w;
  b.height = h;
  const bCtx = b.getContext("2d")!;

  // Rich teal-emerald satin ocean gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "#185950");
  grad.addColorStop(0.5, "#0d3d37");
  grad.addColorStop(1, "#0a302b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = "#525252";
  bCtx.fillRect(0, 0, w, h);

  // Subtle matte gold continental silhouettes (abstract diplomatic relief)
  const continents: Array<Array<[number, number]>> = [
    // Americas-inspired western band
    [[140, 120], [235, 110], [275, 155], [250, 215], [220, 245], [240, 290], [275, 340], [245, 420], [215, 445], [195, 370], [185, 295], [140, 235], [120, 170]],
    // Eurasia-Africa-inspired eastern mass
    [[430, 125], [510, 100], [610, 105], [720, 118], [820, 140], [835, 195], [785, 235], [740, 240], [690, 290], [655, 260], [600, 240], [565, 295], [545, 375], [505, 415], [472, 345], [450, 265], [418, 225], [420, 170]],
    // Oceania-inspired southern relief
    [[775, 315], [848, 308], [872, 355], [835, 392], [782, 372]],
    // Subtle island archipelagos
    [[330, 105], [375, 92], [388, 122], [344, 134]],
  ];

  const drawPoly = (target: CanvasRenderingContext2D, pts: Array<[number, number]>) => {
    target.beginPath();
    pts.forEach(([x, y], i) => {
      if (i === 0) target.moveTo(x, y);
      else target.lineTo(x, y);
    });
    target.closePath();
    target.fill();
  };

  ctx.fillStyle = "#c99f4f";
  ctx.globalAlpha = 0.88;
  bCtx.fillStyle = "#d4d4d4";
  continents.forEach((pts) => {
    drawPoly(ctx, pts);
    drawPoly(bCtx, pts);
  });

  // Fine engraved hairline latitude & longitude graticule
  ctx.globalAlpha = 0.42;
  ctx.strokeStyle = "#f2d692";
  ctx.lineWidth = 1.4;
  for (let i = 1; i < 12; i++) {
    const x = (w / 12) * i;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let j = 1; j < 6; j++) {
    const y = (h / 6) * j;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Equator double rule
  ctx.globalAlpha = 0.72;
  ctx.strokeStyle = "#f5d78c";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, h / 2);
  ctx.lineTo(w, h / 2);
  ctx.stroke();

  return {
    map: configureColorTexture(c, maxAniso),
    bumpMap: configureDataTexture(b, maxAniso),
  };
}

/**
 * Woven perforated brass grille bump and albedo textures for the podium microphone head.
 */
export function createMicGrilleTextures(maxAniso: number) {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;

  const b = document.createElement("canvas");
  b.width = size;
  b.height = size;
  const bCtx = b.getContext("2d")!;

  ctx.fillStyle = "#182422";
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#202020";
  bCtx.fillRect(0, 0, size, size);

  const step = 16;
  for (let y = 0; y <= size; y += step) {
    for (let x = 0; x <= size; x += step) {
      const offsetX = (y / step) % 2 === 0 ? 0 : step / 2;
      ctx.strokeStyle = "#c9a050";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(x + offsetX, y, step * 0.42, 0, Math.PI * 2);
      ctx.stroke();

      bCtx.strokeStyle = "#e8e8e8";
      bCtx.lineWidth = 3.4;
      bCtx.beginPath();
      bCtx.arc(x + offsetX, y, step * 0.42, 0, Math.PI * 2);
      bCtx.stroke();
    }
  }

  return {
    map: configureColorTexture(c, maxAniso),
    bumpMap: configureDataTexture(b, maxAniso),
  };
}

/**
 * Soft radial contact shadow plane texture to ground studio models realistically.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(6, 20, 18, 0.56)");
  grad.addColorStop(0.45, "rgba(6, 20, 18, 0.24)");
  grad.addColorStop(1, "rgba(6, 20, 18, 0.0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
