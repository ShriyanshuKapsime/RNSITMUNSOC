/**
 * Pure Cubic Bézier Ribbon Tessellator for GPU Curve-UV Brushstroke Shaders
 * -------------------------------------------------------------------------
 * Samples a piecewise cubic Bézier path into a smooth triangle-strip ribbon whose
 * vertices carry `(x, y, arcLengthS, normalOffsetN)` in SVG viewBox coordinates.
 * The fragment shader then evaluates rounded-cap dashed brushstrokes directly in
 * curve-tangent `(s, n)` space on the GPU — matching SVG `stroke-dashoffset` visual
 * fidelity 1:1 with zero CPU SVG rasterization.
 */

export interface CubicBezierSegment {
  p0: readonly [number, number];
  p1: readonly [number, number];
  p2: readonly [number, number];
  p3: readonly [number, number];
}

export interface RibbonMeshData {
  /** Interleaved float32 array: [x, y, arcLengthS, normalOffsetN] per vertex (TRIANGLE_STRIP) */
  vertices: Float32Array;
  vertexCount: number;
  totalLength: number;
}

export function evalCubicPoint(
  seg: CubicBezierSegment,
  t: number
): [number, number] {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  const a = mt2 * mt;
  const b = 3 * mt2 * t;
  const c = 3 * mt * t2;
  const d = t2 * t;
  return [
    a * seg.p0[0] + b * seg.p1[0] + c * seg.p2[0] + d * seg.p3[0],
    a * seg.p0[1] + b * seg.p1[1] + c * seg.p2[1] + d * seg.p3[1],
  ];
}

export function evalCubicTangent(
  seg: CubicBezierSegment,
  t: number
): [number, number] {
  const mt = 1 - t;
  const dx =
    3 * mt * mt * (seg.p1[0] - seg.p0[0]) +
    6 * mt * t * (seg.p2[0] - seg.p1[0]) +
    3 * t * t * (seg.p3[0] - seg.p2[0]);
  const dy =
    3 * mt * mt * (seg.p1[1] - seg.p0[1]) +
    6 * mt * t * (seg.p2[1] - seg.p1[1]) +
    3 * t * t * (seg.p3[1] - seg.p2[1]);
  const len = Math.hypot(dx, dy) || 1;
  return [dx / len, dy / len];
}

/**
 * Tessellates piecewise cubic Bézier segments into a smooth TRIANGLE_STRIP ribbon.
 * The normal axis `+n` is consistently oriented downward (`ny >= 0`) so vertical stroke
 * offsets (e.g. `+4`, `-3`, `+2`) match SVG `translate(0, dy)` identically whether the
 * curve flows left-to-right (Hero) or right-to-left (Events ray).
 */
export function buildCurveRibbonMesh(
  segments: readonly CubicBezierSegment[],
  halfWidth: number,
  samplesPerSegment = 48
): RibbonMeshData {
  const points: Array<{
    x: number;
    y: number;
    nx: number;
    ny: number;
    s: number;
  }> = [];

  let accumS = 0;
  for (let segIdx = 0; segIdx < segments.length; segIdx++) {
    const seg = segments[segIdx];
    const startStep = segIdx === 0 ? 0 : 1;
    for (let step = startStep; step <= samplesPerSegment; step++) {
      const t = step / samplesPerSegment;
      const [x, y] = evalCubicPoint(seg, t);
      const [tx, ty] = evalCubicTangent(seg, t);

      // Compute perpendicular unit normal oriented consistently downward (ny >= 0)
      let nx = -ty;
      let ny = tx;
      if (ny < 0) {
        nx = -nx;
        ny = -ny;
      }

      if (points.length > 0) {
        const prev = points[points.length - 1];
        accumS += Math.hypot(x - prev.x, y - prev.y);
      }

      points.push({ x, y, nx, ny, s: accumS });
    }
  }

  const vertexCount = points.length * 2;
  const vertices = new Float32Array(vertexCount * 4);

  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const base = i * 8;

    // Upper edge (-halfWidth along downward normal)
    vertices[base] = p.x - p.nx * halfWidth;
    vertices[base + 1] = p.y - p.ny * halfWidth;
    vertices[base + 2] = p.s;
    vertices[base + 3] = -halfWidth;

    // Lower edge (+halfWidth along downward normal)
    vertices[base + 4] = p.x + p.nx * halfWidth;
    vertices[base + 5] = p.y + p.ny * halfWidth;
    vertices[base + 6] = p.s;
    vertices[base + 7] = halfWidth;
  }

  return {
    vertices,
    vertexCount,
    totalLength: accumS,
  };
}
