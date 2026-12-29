/**
 * Real-time silky travelling-wave cloth geometry generator for elegant diplomatic flags.
 * Produces smooth Catmull-Rom-smoothed cubic Bezier SVG paths where the hoist edge (s = 0)
 * stays rigidly pinned to the flagpole grommets while slow, graceful wind swells propagate
 * outward along an authentic 3:2 silk banner with realistic fold shading.
 */

export interface FlagWaveSpec {
  /** Pole X coordinate in SVG units */
  poleX: number;
  /** Top hoist attachment Y coordinate */
  hoistY: number;
  /** Vertical height of the flag cloth at the pole */
  hoistHeight: number;
  /** Horizontal fly length of the flag cloth (authentic ~1.45x hoistHeight) */
  flyLength: number;
  /** Horizontal direction: +1 flies right, -1 flies left */
  dir: 1 | -1;
  /** Gentle silk gravity drape from hoist to fly tip */
  drapeDrop: number;
  /** Wave phase offset in radians so neighboring flags ripple in poetic sequence */
  phase: number;
  /** Spatial frequency (lower = longer, more languid silk waves) */
  spatialFreq?: number;
  /** Base wave amplitude in SVG units */
  amplitude?: number;
}

export interface FlagWavePaths {
  /** Smooth closed silk banner outline path */
  clothPath: string;
  /** Primary sunlit silk crest highlight path */
  highlightPath: string;
  /** Secondary deep-fold shadow path */
  shadowPath: string;
}

function pointsToSmoothCurve(pts: readonly [number, number][], moveFirst: boolean): string {
  const fmt = (n: number) => n.toFixed(2);
  let d = moveFirst ? `M ${fmt(pts[0][0])} ${fmt(pts[0][1])}` : `L ${fmt(pts[0][0])} ${fmt(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];

    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${fmt(cp1x)} ${fmt(cp1y)}, ${fmt(cp2x)} ${fmt(cp2y)}, ${fmt(p2[0])} ${fmt(p2[1])}`;
  }
  return d;
}

/**
 * Generates languid, silky smooth waving flag cloth + travelling light/shadow fold paths.
 */
export function computeWavingFlagPaths(
  spec: FlagWaveSpec,
  timeSec: number,
  windGust = 0
): FlagWavePaths {
  const segments = 10;
  const gust = Math.max(0, Math.min(1, windGust));
  const freq = spec.spatialFreq ?? 3.6;
  // Gentle, silky amplitude enrichment on breeze (never wildly whips!)
  const baseAmp = (spec.amplitude ?? 5.4) * (1 + gust * 0.24);
  // Strictly CONSTANT angular speed here — caller integrates phase smoothly over dt
  // so scroll-gust changes NEVER cause phase-multiplication jumps or rapid flapping!
  const speed = 1.85;

  const topPts: [number, number][] = [];
  const botPts: [number, number][] = [];
  const hiPts: [number, number][] = [];
  const shPts: [number, number][] = [];

  for (let i = 0; i <= segments; i++) {
    const s = i / segments;
    // Strictly 0 at flagpole hoist (s = 0), swelling gracefully along the silk length
    const env = Math.pow(s, 1.38);
    const wave1 = Math.sin(s * freq - timeSec * speed + spec.phase);
    const wave2 = 0.22 * Math.sin(s * freq * 1.85 - timeSec * speed * 1.28 + spec.phase * 1.4);
    const waveY = baseAmp * env * (wave1 + wave2);

    // Subtle physical foreshortening when silk billows outward
    const foreshorten = 1 - 0.045 * env * Math.abs(wave1);
    const x = spec.poleX + spec.dir * spec.flyLength * s * foreshorten;

    // Gentle, regal silk drape curve (lifts subtly during light breezes)
    const effectiveDrop = spec.drapeDrop * (1 - gust * 0.14);
    const droop = effectiveDrop * Math.pow(s, 1.25);

    // Lower hem lags gracefully behind the upper hem for true 3D fabric shear
    const hemLag = 0.62;
    const botWave =
      baseAmp *
      1.12 *
      env *
      (Math.sin(s * freq - timeSec * speed + spec.phase - hemLag) +
        0.2 * Math.sin(s * freq * 1.8 - timeSec * speed * 1.2 + spec.phase));

    // Subtle elegant horizontal sweep along the fly edge
    const topY = spec.hoistY + droop * 1.05 + waveY;
    const botY = spec.hoistY + spec.hoistHeight + droop * 0.9 + botWave - s * spec.hoistHeight * 0.08;

    topPts.push([x, topY]);
    botPts.push([x, botY]);

    // Travelling sunlit crest & recessed silk valley fold
    hiPts.push([x, topY + (botY - topY) * (0.31 + 0.05 * wave1)]);
    shPts.push([x, topY + (botY - topY) * (0.68 + 0.05 * Math.cos(s * freq - timeSec * speed + spec.phase))]);
  }

  const botReversed = [...botPts].reverse();
  const clothPath = `${pointsToSmoothCurve(topPts, true)} ${pointsToSmoothCurve(botReversed, false)} Z`;
  const highlightPath = pointsToSmoothCurve(hiPts, true);
  const shadowPath = pointsToSmoothCurve(shPts, true);

  return { clothPath, highlightPath, shadowPath };
}
