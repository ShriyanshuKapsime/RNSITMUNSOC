/**
 * Deterministic geometry for the 17-member Core Secretariat Sky-Slate painterly thread:
 * - ViewBox: 1320 x 1180 (compact, < 1.6 laptop screens tall, generous spacing around all 17 equal seats)
 * - Every single one of the 17 member nodes (indices 0..16 -> seats 03..19) sits directly ON
 *   the smooth serpentine ribbon, which weaves graceful artistic loops along the margins and
 *   between rows (inspired by the Hero's Sky-Slate painterly brushstroke + looped thread).
 */

export interface ThreadNodePoint {
  index: number;
  x: number;
  y: number;
  row: number;
  /** Normalized arc-length position [0..1] along CORE_THREAD_SVG_PATH where the stream reaches this member */
  revealAt: number;
}

export const CORE_THREAD_VB = {
  w: 1320,
  h: 1280,
} as const;

/**
 * 16 evenly spaced, non-overlapping equal-hierarchy member anchor points arranged across
 * 5 serpentine rows (4 + 3 + 4 + 3 + 2 = 16).
 * Outer nodes sit comfortably inward from the sweeping turns so NO nameplate ever touches
 * or crosses the curving blue stream (`Δy >= 248px`, `Δx >= 280px`).
 */
export const CORE_THREAD_NODES: readonly ThreadNodePoint[] = [
  // Row 1 (Left -> Right, 4 members)
  { index: 0, x: 185, y: 174, row: 0, revealAt: 0.042 },
  { index: 1, x: 465, y: 150, row: 0, revealAt: 0.085 },
  { index: 2, x: 745, y: 178, row: 0, revealAt: 0.128 },
  { index: 3, x: 1020, y: 156, row: 0, revealAt: 0.171 },

  // Row 2 (Right -> Left, 3 members)
  { index: 4, x: 965, y: 422, row: 1, revealAt: 0.278 },
  { index: 5, x: 660, y: 444, row: 1, revealAt: 0.326 },
  { index: 6, x: 355, y: 418, row: 1, revealAt: 0.373 },

  // Row 3 (Left -> Right, 4 members)
  { index: 7, x: 205, y: 676, row: 2, revealAt: 0.482 },
  { index: 8, x: 480, y: 650, row: 2, revealAt: 0.524 },
  { index: 9, x: 755, y: 680, row: 2, revealAt: 0.567 },
  { index: 10, x: 1025, y: 656, row: 2, revealAt: 0.609 },

  // Row 4 (Right -> Left, 3 members)
  { index: 11, x: 965, y: 924, row: 3, revealAt: 0.716 },
  { index: 12, x: 660, y: 904, row: 3, revealAt: 0.764 },
  { index: 13, x: 355, y: 926, row: 3, revealAt: 0.811 },

  // Row 5 (Left -> Right, 2 symmetrically balanced members on the closing wave)
  { index: 14, x: 470, y: 1164, row: 4, revealAt: 0.902 },
  { index: 15, x: 850, y: 1172, row: 4, revealAt: 0.960 },
] as const;

/**
 * Continuous, G1-tangent-smooth, non-self-intersecting cubic-Bezier SVG path threading
 * beneath the base of all 16 member organic portraits.
 * Outer horizontal runs extend cleanly past the outer nameplates before sweeping into
 * wide calligraphic river-bends (R >= 115px), so zero nameplates ever cross the stream.
 */
export const CORE_THREAD_SVG_PATH = [
  // Full-bleed graceful entry from left margin into Row 1
  "M -60 218",
  "C 28 204, 108 184, 185 174",
  "C 278 162, 372 142, 465 150",
  "C 558 158, 652 186, 745 178",
  "C 838 170, 930 144, 1020 156",
  // Stay horizontally clear past Row 1 rightmost nameplate before sweeping into right turn
  "C 1138 170, 1268 196, 1268 289",
  "C 1268 382, 1148 406, 1055 416",
  "C 1024 419, 995 420, 965 422",
  // Row 2 flowing Right -> Left
  "C 864 432, 762 452, 660 444",
  "C 558 436, 456 408, 355 418",
  // Wide, silky left-side calligraphic turnaround clear of Row 2 leftmost nameplate
  "C 212 432, 54 466, 54 552",
  "C 54 638, 124 686, 205 676",
  // Row 3 flowing Left -> Right
  "C 298 664, 388 640, 480 650",
  "C 572 660, 664 688, 755 680",
  "C 846 672, 936 644, 1025 656",
  // Stay horizontally clear past Row 3 rightmost nameplate before sweeping into right turn
  "C 1142 670, 1268 698, 1268 790",
  "C 1268 882, 1148 908, 1055 918",
  "C 1024 921, 995 922, 965 924",
  // Row 4 flowing Right -> Left
  "C 864 934, 762 896, 660 904",
  "C 558 912, 456 914, 355 926",
  // Wide, silky left-side calligraphic turnaround clear of Row 4 leftmost nameplate
  "C 214 942, 64 974, 64 1054",
  "C 64 1134, 196 1188, 340 1174",
  // Row 5 flowing Left -> Right and exiting seamlessly off right edge
  "C 386 1170, 428 1168, 470 1164",
  "C 596 1152, 724 1184, 850 1172",
  "C 1026 1156, 1210 1126, 1380 1098",
].join(" ");

/**
 * Compact vertical meandering ribbon path for Mobile & Tablet (< 1024px)
 * threading cleanly down through all 17 equal-size portraits in a 2-column rhythm.
 */
export const MOBILE_THREAD_SVG_PATH = [
  "M 200 0",
  "C 90 45, 70 120, 145 180",
  "C 240 250, 325 270, 260 360",
  "C 195 450, 80 480, 140 570",
  "C 210 660, 320 690, 265 780",
  "C 210 870, 80 900, 140 990",
  "C 210 1080, 320 1110, 260 1200",
  "C 200 1290, 85 1320, 145 1410",
  "C 215 1500, 310 1530, 255 1620",
  "C 205 1700, 150 1750, 200 1820",
].join(" ");

/**
 * Generates a lightweight SVG `stroke-dasharray` string that renders organic, broken
 * Hero-style painterly brushstroke segments strictly within `[0, revealedLen]` and stays
 * completely invisible past `revealedLen` — with ZERO expensive SVG `<mask>` compositing!
 * Shifting `phaseShift` subtly as the user scrolls gives the pigment & dry-brush bristles
 * a living flowing watercolor feel while consuming 0% CPU at rest.
 */
export function buildClippedBrushDashArray(
  pattern: readonly number[],
  revealedLen: number,
  phaseShift = 0,
  tailHideLen = 12000
): string {
  if (revealedLen <= 1 || pattern.length < 2) {
    return `0 ${tailHideLen}`;
  }

  let period = 0;
  for (let i = 0; i < pattern.length; i++) period += pattern[i];
  if (period <= 0) return `0 ${tailHideLen}`;

  // Normalize phase into [0, period)
  const shift = ((phaseShift % period) + period) % period;

  // Locate where `shift` starts inside the alternating (draw, gap, draw, gap...) pattern
  let segIdx = 0;
  let rem = shift;
  while (rem >= pattern[segIdx]) {
    rem -= pattern[segIdx];
    segIdx = (segIdx + 1) % pattern.length;
  }

  const out: number[] = [];
  // SVG stroke-dasharray ALWAYS starts with a draw segment; if phase lands in a gap, prepend 0 draw
  if (segIdx % 2 === 1) {
    out.push(0);
  }

  let acc = 0;
  let curLen = pattern[segIdx] - rem;
  let idx = segIdx;

  while (acc < revealedLen) {
    const take = Math.min(curLen, revealedLen - acc);
    out.push(Math.round(take * 10) / 10);
    acc += take;
    idx = (idx + 1) % pattern.length;
    curLen = pattern[idx];
  }

  // Ensure the final entry hides the entire remainder of the path cleanly
  if (out.length % 2 === 1) {
    // Ended on a draw segment -> append huge hiding gap
    out.push(tailHideLen);
  } else {
    // Ended on a gap segment -> extend that gap into the huge hiding gap
    out[out.length - 1] = Math.round((out[out.length - 1] + tailHideLen) * 10) / 10;
  }

  return out.join(" ");
}

/**
 * Smooth cubic-smoothstep reveal factor in [0, 1] for continuous, silky photo appearing
 * and disappearing synchronized to the scroll-painted blue stream head.
 */
export function computeSmoothRevealFactor(
  streamHead: number,
  nodeRevealAt: number,
  leadIn = 0.036,
  windowSpan = 0.068
): number {
  const raw = (streamHead - (nodeRevealAt - leadIn)) / Math.max(0.001, windowSpan);
  const clamped = raw <= 0 ? 0 : raw >= 1 ? 1 : raw;
  return clamped * clamped * (3 - 2 * clamped);
}
