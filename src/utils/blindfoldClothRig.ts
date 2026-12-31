export interface Vec2 {
  x: number;
  y: number;
}

export interface ArmKinematics {
  /** Shoulder pivot in 900x1200 statue space at current p */
  shoulder: Vec2;
  /** Elbow hinge in 900x1200 statue space at current p */
  elbow: Vec2;
  /** Pinching fingertips in 900x1200 statue space at current p */
  fingertips: Vec2;
  /** Upper-arm CSS translate delta (in % of 900x1200 container) around S1 */
  upperTxPct: number;
  upperTyPct: number;
  /** Upper-arm CSS rotation in degrees relative to resting OPEN pose */
  upperRotDeg: number;
  /** Forearm+hand CSS translate delta (in % of 900x1200 container) around E1 */
  foreTxPct: number;
  foreTyPct: number;
  /** Forearm+hand CSS rotation in degrees relative to resting OPEN pose */
  foreRotDeg: number;
}

export interface ClothRibbonMesh {
  /** Sampled upper woven hem points in 900x1200 statue space (u = 0..1) */
  top: Vec2[];
  /** Sampled lower woven hem points in 900x1200 statue space (u = 0..1) */
  bot: Vec2[];
  /** Texture blend weight 0..0.42 transitioning closed folds toward gathered forehead folds */
  openTextureWeight: number;
  /** Opacity 0..1 of the far-left temple underside cloth wrap */
  templeWrapAlpha: number;
  /** 4 corners of the far-left temple wrap quad [topLeft, topRight, botRight, botLeft] */
  templeWrapQuad: [Vec2, Vec2, Vec2, Vec2];
}

export const STATUE_W = 900;
export const STATUE_H = 1200;

/** Head cloth canvas crop box inside 900x1200 statue space */
export const CLOTH_CANVAS_X = 350;
export const CLOTH_CANVAS_Y = 130;
export const CLOTH_CANVAS_W = 320;
export const CLOTH_CANVAS_H = 270;

/** Exact resting OPEN bone pivots in 900x1200 statue space (CSS transform-origin) */
export const SHOULDER_OPEN: Vec2 = { x: 264, y: 496 };
export const SHOULDER_CLOSED: Vec2 = { x: 276, y: 504 };
export const ELBOW_OPEN: Vec2 = { x: 128, y: 430 };
export const FINGERTIPS_OPEN: Vec2 = { x: 386, y: 168 };

const V_UPPER_REF: Vec2 = {
  x: ELBOW_OPEN.x - SHOULDER_OPEN.x,
  y: ELBOW_OPEN.y - SHOULDER_OPEN.y,
};
const L_UPPER = Math.hypot(V_UPPER_REF.x, V_UPPER_REF.y);
const ANG_UPPER_OPEN = Math.atan2(V_UPPER_REF.y, V_UPPER_REF.x);
const ANG_UPPER_CLOSED = Math.atan2(516 - SHOULDER_CLOSED.y, 125 - SHOULDER_CLOSED.x) - Math.PI * 2;

const V_FORE_REF: Vec2 = {
  x: FINGERTIPS_OPEN.x - ELBOW_OPEN.x,
  y: FINGERTIPS_OPEN.y - ELBOW_OPEN.y,
};
const ANG_FORE_OPEN = Math.atan2(V_FORE_REF.y, V_FORE_REF.x);
const ELBOW_CLOSED_EXACT: Vec2 = {
  x: SHOULDER_CLOSED.x + L_UPPER * Math.cos(ANG_UPPER_CLOSED),
  y: SHOULDER_CLOSED.y + L_UPPER * Math.sin(ANG_UPPER_CLOSED),
};
const ANG_FORE_CLOSED = Math.atan2(255 - ELBOW_CLOSED_EXACT.y, 398 - ELBOW_CLOSED_EXACT.x);

/** Measured pixel-accurate pure linen woven hem control points in 900x1200 space */
const TOP_CLOSED_CTRL: ReadonlyArray<Vec2> = [
  { x: 410, y: 236 },
  { x: 419, y: 220 },
  { x: 436, y: 210 },
  { x: 462, y: 205 },
  { x: 494, y: 206 },
  { x: 528, y: 215 },
  { x: 560, y: 232 },
  { x: 590, y: 255 },
  { x: 614, y: 282 },
  { x: 631, y: 310 },
  { x: 639, y: 336 },
];

const BOT_CLOSED_CTRL: ReadonlyArray<Vec2> = [
  { x: 403, y: 258 },
  { x: 414, y: 251 },
  { x: 432, y: 246 },
  { x: 462, y: 250 },
  { x: 496, y: 259 },
  { x: 530, y: 272 },
  { x: 562, y: 288 },
  { x: 588, y: 304 },
  { x: 609, y: 323 },
  { x: 624, y: 344 },
  { x: 632, y: 360 },
];

const TOP_OPEN_CTRL: ReadonlyArray<Vec2> = [
  { x: 386, y: 166 },
  { x: 416, y: 171 },
  { x: 450, y: 184 },
  { x: 486, y: 198 },
  { x: 522, y: 215 },
  { x: 556, y: 236 },
  { x: 588, y: 261 },
  { x: 612, y: 288 },
  { x: 628, y: 313 },
  { x: 637, y: 338 },
];

const BOT_OPEN_CTRL: ReadonlyArray<Vec2> = [
  { x: 388, y: 173 },
  { x: 416, y: 184 },
  { x: 449, y: 202 },
  { x: 483, y: 217 },
  { x: 517, y: 235 },
  { x: 550, y: 256 },
  { x: 582, y: 281 },
  { x: 606, y: 306 },
  { x: 621, y: 330 },
  { x: 630, y: 355 },
];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function sampleCatmullRom(pts: ReadonlyArray<Vec2>, count: number): Vec2[] {
  const m = pts.length;
  const dists = new Float64Array(m);
  let total = 0;
  for (let i = 1; i < m; i++) {
    total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    dists[i] = total;
  }
  for (let i = 0; i < m; i++) dists[i] /= Math.max(1e-6, total);

  const out: Vec2[] = new Array(count);
  for (let i = 0; i < count; i++) {
    const ui = i / (count - 1);
    let s = 0;
    while (s < m - 2 && dists[s + 1] <= ui) s++;
    const lt = (ui - dists[s]) / Math.max(1e-6, dists[s + 1] - dists[s]);
    const p0 = pts[Math.max(0, s - 1)];
    const p1 = pts[s];
    const p2 = pts[s + 1];
    const p3 = pts[Math.min(m - 1, s + 2)];
    const lt2 = lt * lt;
    const lt3 = lt2 * lt;
    out[i] = {
      x:
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * lt +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * lt2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * lt3),
      y:
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * lt +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * lt2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * lt3),
    };
  }
  return out;
}

export const RIBBON_SAMPLES = 36;
const TOP_CLOSED_SAMPLES = sampleCatmullRom(TOP_CLOSED_CTRL, RIBBON_SAMPLES);
const BOT_CLOSED_SAMPLES = sampleCatmullRom(BOT_CLOSED_CTRL, RIBBON_SAMPLES);
const TOP_OPEN_SAMPLES = sampleCatmullRom(TOP_OPEN_CTRL, RIBBON_SAMPLES);
const BOT_OPEN_SAMPLES = sampleCatmullRom(BOT_OPEN_CTRL, RIBBON_SAMPLES);

/**
 * Computes exact 2-bone forward kinematics for Lady Justice's sculpted bare marble right arm.
 * Guarantees 0px elbow separation and keeps the upper bicep buried cleanly inside the tunic sleeve.
 */
export function computeArmKinematics(rawProgress: number): ArmKinematics {
  const p = clamp01(rawProgress);
  const shoulder: Vec2 = {
    x: SHOULDER_CLOSED.x * (1 - p) + SHOULDER_OPEN.x * p,
    y: SHOULDER_CLOSED.y * (1 - p) + SHOULDER_OPEN.y * p,
  };

  const angUpper = ANG_UPPER_CLOSED * (1 - p) + ANG_UPPER_OPEN * p;
  const dAngUpper = angUpper - ANG_UPPER_OPEN;
  const elbow: Vec2 = {
    x: shoulder.x + L_UPPER * Math.cos(angUpper),
    y: shoulder.y + L_UPPER * Math.sin(angUpper),
  };

  const angFore = ANG_FORE_CLOSED * (1 - p) + ANG_FORE_OPEN * p;
  const dAngFore = angFore - ANG_FORE_OPEN;
  const cf = Math.cos(dAngFore);
  const sf = Math.sin(dAngFore);
  const fingertips: Vec2 = {
    x: elbow.x + (cf * V_FORE_REF.x - sf * V_FORE_REF.y),
    y: elbow.y + (sf * V_FORE_REF.x + cf * V_FORE_REF.y),
  };

  return {
    shoulder,
    elbow,
    fingertips,
    upperTxPct: ((shoulder.x - SHOULDER_OPEN.x) / STATUE_W) * 100,
    upperTyPct: ((shoulder.y - SHOULDER_OPEN.y) / STATUE_H) * 100,
    upperRotDeg: (dAngUpper * 180) / Math.PI,
    foreTxPct: ((elbow.x - ELBOW_OPEN.x) / STATUE_W) * 100,
    foreTyPct: ((elbow.y - ELBOW_OPEN.y) / STATUE_H) * 100,
    foreRotDeg: (dAngFore * 180) / Math.PI,
  };
}

/**
 * Computes the continuous 60+ FPS parametric carved-linen blindfold cloth mesh.
 * Front pinch corner stays physically locked to her moving fingertips while the woven pleats
 * gather upward from her eyes onto her stationary bare marble forehead.
 */
export function computeClothRibbon(
  rawProgress: number,
  arm?: ArmKinematics
): ClothRibbonMesh {
  const p = clamp01(rawProgress);
  const kin = arm ?? computeArmKinematics(p);

  const top: Vec2[] = new Array(RIBBON_SAMPLES);
  const bot: Vec2[] = new Array(RIBBON_SAMPLES);

  for (let i = 0; i < RIBBON_SAMPLES; i++) {
    const u = i / (RIBBON_SAMPLES - 1);
    const waveBot = clamp01((p - 0.08 * u) / (1 - 0.08 * u));
    const waveTop = clamp01((p - 0.1 * u) / (1 - 0.1 * u));
    const pBot = smoothstep(0.0, 0.96, waveBot);
    const pTop = smoothstep(0.06, 1.0, waveTop);

    const tc = TOP_CLOSED_SAMPLES[i];
    const to = TOP_OPEN_SAMPLES[i];
    const bc = BOT_CLOSED_SAMPLES[i];
    const bo = BOT_OPEN_SAMPLES[i];

    top[i] = {
      x: tc.x * (1 - pTop) + to.x * pTop,
      y: tc.y * (1 - pTop) + to.y * pTop,
    };
    bot[i] = {
      x: bc.x * (1 - pBot) + bo.x * pBot,
      y: bc.y * (1 - pBot) + bo.y * pBot,
    };
  }

  // Pin the front pinch edge directly into her rising thumb & forefinger tips
  const pinchMidX = 0.5 * (top[0].x + bot[0].x);
  const pinchMidY = 0.5 * (top[0].y + bot[0].y);
  const deltaX = kin.fingertips.x + 3.0 - pinchMidX;
  const deltaY = kin.fingertips.y - 1.0 - pinchMidY;

  for (let i = 0; i < RIBBON_SAMPLES; i++) {
    const u = i / (RIBBON_SAMPLES - 1);
    const w = Math.exp(-((u / 0.16) ** 2));
    top[i].x += deltaX * w;
    top[i].y += deltaY * w;
    bot[i].x += deltaX * w;
    bot[i].y += deltaY * w;

    // Guarantee realistic non-collapsing linen fold thickness across the entire ribbon
    const minThickness = 9.0 + 9.0 * Math.sin(u * Math.PI);
    if (bot[i].y - top[i].y < minThickness) {
      bot[i].y = top[i].y + minThickness;
    }
  }

  const templeWrapAlpha = p > 0.18 ? smoothstep(0.18, 0.8, p) : 0;
  const templeWrapQuad: [Vec2, Vec2, Vec2, Vec2] = [
    { x: top[0].x + 1.0, y: top[0].y + 2.0 },
    { x: top[2].x, y: top[2].y + 5.0 },
    { x: 413.0, y: 216.0 - 8.0 * p },
    { x: 405.0, y: 222.0 - 8.0 * p },
  ];

  return {
    top,
    bot,
    openTextureWeight: smoothstep(0.35, 1.0, p) * 0.4,
    templeWrapAlpha,
    templeWrapQuad,
  };
}
