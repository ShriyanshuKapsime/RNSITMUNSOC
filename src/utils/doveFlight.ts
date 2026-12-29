/**
 * Pure geometry and trajectory helpers for the theme-matched scroll-responsive Peace Dove:
 * - Phase 1: Scroll-driven flight along the Contact Semicircular Diplomatic Horizon.
 * - Phase 2: Seamless swoop into the Old Bordeaux Footer when open, perching directly on
 *            the letter crowns of `MUNSOC` and flying randomly from letter to letter.
 */

export interface ViewportRectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface LetterPerchSpec {
  letter: "M" | "U" | "N" | "S" | "O" | "C";
  /** Normalized X coordinate inside MunsocCrestWordmark viewBox (0..1220) */
  xRatio: number;
  /** Normalized Y crown perch coordinate inside MunsocCrestWordmark viewBox (0..270) */
  yRatio: number;
}

/**
 * Exact crown perch coordinates mapped from `MunsocCrestWordmark` (viewBox="0 0 1220 270",
 * inner `<g transform="translate(20 0)">`).
 */
export const MUNSOC_LETTER_PERCHES: readonly LetterPerchSpec[] = [
  { letter: "M", xRatio: 163 / 1220, yRatio: 54 / 270 },
  { letter: "U", xRatio: 340 / 1220, yRatio: 64 / 270 },
  { letter: "N", xRatio: 556 / 1220, yRatio: 64 / 270 },
  { letter: "S", xRatio: 804 / 1220, yRatio: 60 / 270 },
  { letter: "O", xRatio: 992 / 1220, yRatio: 58 / 270 },
  { letter: "C", xRatio: 1152 / 1220, yRatio: 58 / 270 },
] as const;

export const SEMICIRCLE_VB = {
  w: 760,
  h: 265,
  cx: 380,
  cy: 302,
  rx: 278,
  ry: 196,
  maxAngle: 1.04,
} as const;

export function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/**
 * Computes exact viewport coordinates + SVG shadow coordinates for a given scroll progress (0..1)
 * along the Contact Semicircular Diplomatic Horizon.
 */
export function computeSemicirclePoint(arcRect: ViewportRectLike, progress: number) {
  const p = Math.max(0, Math.min(1, progress));
  const angle = -SEMICIRCLE_VB.maxAngle + p * SEMICIRCLE_VB.maxAngle * 2;

  const svgX = SEMICIRCLE_VB.cx + Math.sin(angle) * SEMICIRCLE_VB.rx;
  const svgY = SEMICIRCLE_VB.cy - Math.cos(angle) * SEMICIRCLE_VB.ry;

  const dx = Math.cos(angle) * SEMICIRCLE_VB.rx;
  const dy = Math.sin(angle) * SEMICIRCLE_VB.ry;
  const tangentRad = Math.atan2(dy, dx);

  const scaleX = arcRect.width / SEMICIRCLE_VB.w;
  const scaleY = arcRect.height / SEMICIRCLE_VB.h;

  const shadowSvgX = SEMICIRCLE_VB.cx + Math.sin(angle) * 244;
  const shadowSvgY = 307 - Math.cos(angle) * 134;

  return {
    x: arcRect.left + svgX * scaleX,
    y: arcRect.top + svgY * scaleY,
    angle,
    tangentRad,
    shadowSvgX,
    shadowSvgY,
  };
}

/**
 * Computes exact viewport coordinates for the dove's center so its delicate claws sit cleanly
 * atop the specified letter crown (`M`, `U`, `N`, `S`, `O`, or `C`).
 */
export function computeLetterPerchPoint(
  wordmarkRect: ViewportRectLike,
  letterIndex: number,
  dovePxH: number,
  facingDir: 1 | -1 = 1
): Point2D {
  const idx = ((letterIndex % MUNSOC_LETTER_PERCHES.length) + MUNSOC_LETTER_PERCHES.length) % MUNSOC_LETTER_PERCHES.length;
  const spec = MUNSOC_LETTER_PERCHES[idx];
  const crownX = wordmarkRect.left + spec.xRatio * wordmarkRect.width;
  const crownY = wordmarkRect.top + spec.yRatio * wordmarkRect.height;

  // In peace-dove-themed.png (923x741), claws sit slightly behind horizontal center (~0.36u)
  // and ~37% below vertical center (~0.13v). Offset center so claws land cleanly on the letter serif.
  const clawOffsetX = facingDir * dovePxH * 0.14;
  const clawOffsetY = -dovePxH * 0.36;

  return {
    x: crownX + clawOffsetX,
    y: crownY + clawOffsetY,
  };
}

/**
 * Picks a random next letter index in `0..5` strictly different from `currentIdx`.
 */
export function pickNextRandomLetterIndex(currentIdx: number, randomUnit = Math.random()): number {
  const count = MUNSOC_LETTER_PERCHES.length;
  const safeCurrent = ((currentIdx % count) + count) % count;
  const clamped = Math.max(0, Math.min(0.999999, randomUnit));
  const step = 1 + Math.floor(clamped * (count - 1));
  return (safeCurrent + step) % count;
}

/**
 * Evaluates a graceful parabolic/cubic aerial flight curve between two viewport points,
 * returning position and forward tangent vector for realistic banking and takeoff/landing pitch.
 */
export function evaluateFlightArc(
  start: Point2D,
  end: Point2D,
  rawT: number,
  arcLiftPx: number
): { x: number; y: number; dx: number; dy: number } {
  const t = Math.max(0, Math.min(1, rawT));
  const easeT = smoothstep01(t);

  // Quadratic Bezier control point lifted organically above the higher endpoint
  const ctrlX = (start.x + end.x) * 0.5;
  const ctrlY = Math.min(start.y, end.y) - Math.max(36, arcLiftPx);

  const inv = 1 - easeT;
  const x = inv * inv * start.x + 2 * inv * easeT * ctrlX + easeT * easeT * end.x;
  const y = inv * inv * start.y + 2 * inv * easeT * ctrlY + easeT * easeT * end.y;

  // Analytical tangent dP/d(easeT)
  const dx = 2 * inv * (ctrlX - start.x) + 2 * easeT * (end.x - ctrlX);
  const dy = 2 * inv * (ctrlY - start.y) + 2 * easeT * (end.y - ctrlY);

  return { x, y, dx, dy };
}
