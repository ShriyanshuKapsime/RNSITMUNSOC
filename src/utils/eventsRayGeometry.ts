/**
 * Pure parametric geometry helpers for the Lady Justice Unveiling Sky-Slate Ray Timeline.
 * Evaluates a cubic Bézier ray sweeping outward from Lady Justice's unveiled eyes (right)
 * across the full exhibition canvas toward the left edge, guaranteeing that every event
 * anchor dot sits mathematically ON the centerline of the painterly brushstroke!
 */
export interface CubicBezier2D {
  p0: readonly [number, number];
  p1: readonly [number, number];
  p2: readonly [number, number];
  p3: readonly [number, number];
}

export function evaluateCubicBezier(
  curve: CubicBezier2D,
  t: number
): { x: number; y: number } {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;

  const x =
    uuu * curve.p0[0] +
    3 * uu * t * curve.p1[0] +
    3 * u * tt * curve.p2[0] +
    ttt * curve.p3[0];
  const y =
    uuu * curve.p0[1] +
    3 * uu * t * curve.p1[1] +
    3 * u * tt * curve.p2[1] +
    ttt * curve.p3[1];
  return { x, y };
}

/**
 * Evaluate exact Y on a monotonically decreasing-X cubic Bézier for a given X via bisection.
 * Used so every milestone node dot sits pixel-accurately ON the painted blue ray centerline.
 */
export function evaluateRayYAtX(curve: CubicBezier2D, targetX: number): number {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 28; i++) {
    const mid = (lo + hi) * 0.5;
    const { x } = evaluateCubicBezier(curve, mid);
    // Curve flows right -> left (x decreases as t increases)
    if (x > targetX) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return evaluateCubicBezier(curve, (lo + hi) * 0.5).y;
}

/**
 * Build a tapered organic brushstroke polygon clip-path wrapping the centerline ray:
 * - Narrow luminous origin right at Lady Justice's unveiled eye (`originHalfW`)
 * - Sweeps into a rich, full-bodied Hero Sky-Slate painterly ribbon across the timeline (`maxHalfW`)
 */
export function buildTaperedRayPolygonPath(
  curve: CubicBezier2D,
  originHalfW = 4.5,
  maxHalfW = 20,
  steps = 48,
  extendLeftToX?: number
): string {
  const upper: string[] = [];
  const lower: string[] = [];
  let lastPt = evaluateCubicBezier(curve, 1);
  let lastNx = 0;
  let lastNy = -1;
  let lastHw = maxHalfW * 0.85;
  let endSlopeDx = -1;
  let endSlopeDy = 0;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const pt = evaluateCubicBezier(curve, t);
    const eps = 0.004;
    const ptNext = evaluateCubicBezier(curve, Math.min(1, t + eps));
    const ptPrev = evaluateCubicBezier(curve, Math.max(0, t - eps));
    const dx = ptNext.x - ptPrev.x;
    const dy = ptNext.y - ptPrev.y;
    const len = Math.hypot(dx, dy) || 1;
    // Perpendicular unit normal
    const nx = -dy / len;
    const ny = dx / len;

    // Smooth organic brush swell: narrow at eye (t=0), lush mid-ribbon continuing smoothly to far left
    const swell =
      originHalfW +
      (maxHalfW - originHalfW) *
        Math.pow(Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.5), 0.72) *
        (1 - 0.1 * Math.pow(t, 2.2));
    // Subtle hand-painted bristle width organic ripple
    const organic = 1 + 0.09 * Math.sin(t * Math.PI * 7.5) + 0.05 * Math.cos(t * Math.PI * 13);
    const hw = swell * organic;

    const ux = pt.x + nx * hw;
    const uy = pt.y + ny * hw;
    const lx = pt.x - nx * hw;
    const ly = pt.y - ny * hw;

    upper.push(`${i === 0 ? "M" : "L"} ${ux.toFixed(1)} ${uy.toFixed(1)}`);
    lower.push(`L ${lx.toFixed(1)} ${ly.toFixed(1)}`);

    if (i === steps) {
      lastPt = pt;
      lastNx = nx;
      lastNy = ny;
      lastHw = swell;
      endSlopeDx = dx / len;
      endSlopeDy = dy / len;
    }
  }

  // Optional C1-tangent extension off the left viewport edge so the stream feels truly infinite
  if (typeof extendLeftToX === "number" && extendLeftToX < lastPt.x && endSlopeDx < -0.05) {
    const extSteps = 14;
    const totalDist = (extendLeftToX - lastPt.x) / endSlopeDx;
    for (let j = 1; j <= extSteps; j++) {
      const f = j / extSteps;
      const dist = totalDist * f;
      const px = lastPt.x + endSlopeDx * dist;
      const py = lastPt.y + endSlopeDy * dist;
      const organic =
        1 + 0.08 * Math.sin((1 + f * 0.55) * Math.PI * 7.5) + 0.04 * Math.cos((1 + f * 0.55) * Math.PI * 13);
      const hw = lastHw * organic;
      upper.push(`L ${(px + lastNx * hw).toFixed(1)} ${(py + lastNy * hw).toFixed(1)}`);
      lower.push(`L ${(px - lastNx * hw).toFixed(1)} ${(py - lastNy * hw).toFixed(1)}`);
    }
  }

  lower.reverse();
  return `${upper.join(" ")} ${lower.join(" ")} Z`;
}
