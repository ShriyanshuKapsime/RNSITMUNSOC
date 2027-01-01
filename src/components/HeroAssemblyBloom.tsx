import { useEffect, useRef } from "react";
import type { CubicBezierSegment } from "../utils/brushRibbonMesh";
import { computeWavingFlagPaths, type FlagWaveSpec } from "../utils/flagWave";
import { stepInertialScalar } from "../utils/springPhysics";
import {
  GpuBrushstrokeRibbon,
  type BrushStrokeLayerSpec,
} from "./GpuBrushstrokeRibbon";

const HERO_PAINT_CLIP_PATH =
  "M -70 446 C 35 438, 128 424, 194 352 C 258 282, 326 226, 444 205 C 520 191, 588 156, 656 128 C 710 106, 756 100, 806 101 C 864 102, 926 130, 998 164 C 1068 196, 1138 202, 1220 196 C 1312 189, 1398 152, 1484 104 C 1548 68, 1608 34, 1670 8 L 1670 28 C 1604 56, 1540 94, 1474 130 C 1390 176, 1306 210, 1218 214 C 1134 218, 1060 206, 988 176 C 918 147, 862 128, 804 131 C 752 134, 704 146, 648 168 C 584 193, 520 212, 448 223 C 336 240, 266 296, 202 366 C 134 438, 36 450, -70 456 Z";

const HERO_PAINT_MASK_URI = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 572' preserveAspectRatio='none'><path d='${HERO_PAINT_CLIP_PATH}' fill='#000'/></svg>`
)}")`;

const HERO_WAVE_VIEWBOX: readonly [number, number, number, number] = [0, 0, 1600, 572];

/** Exact piecewise cubic Bézier centerline of `#heroBlueWaveGuide` */
const HERO_WAVE_SEGMENTS: readonly CubicBezierSegment[] = [
  { p0: [-70, 451], p1: [136, 436], p2: [238, 248], p3: [446, 212] },
  { p0: [446, 212], p1: [584, 188], p2: [668, 118], p3: [804, 117] },
  { p0: [804, 117], p1: [940, 116], p2: [1052, 210], p3: [1219, 203] },
  { p0: [1219, 203], p1: [1387, 196], p2: [1497, 95], p3: [1670, 18] },
];

/** Exact 4 curve-following pigment & alabaster bristle strokes evaluated on GPU */
const HERO_BRUSH_LAYERS: readonly [
  BrushStrokeLayerSpec,
  BrushStrokeLayerSpec,
  BrushStrokeLayerSpec,
  BrushStrokeLayerSpec,
] = [
  { color: [106 / 255, 144 / 255, 174 / 255], opacity: 0.64, width: 16, dash: 240, gap: 160, offsetY: 0, durationSec: 7.2 },
  { color: [79 / 255, 121 / 255, 154 / 255], opacity: 0.55, width: 7, dash: 130, gap: 150, offsetY: 4, durationSec: 5.4 },
  { color: [244 / 255, 240 / 255, 232 / 255], opacity: 0.82, width: 2.8, dash: 88, gap: 132, offsetY: -3, durationSec: 4.6 },
  { color: [229 / 255, 239 / 255, 246 / 255], opacity: 0.74, width: 1.8, dash: 54, gap: 106, offsetY: 2, durationSec: 3.8 },
];

interface FlagConfig extends FlagWaveSpec {
  id: string;
  poleTopY: number;
  poleBaseY: number;
  fillId: string;
  highlightColor: string;
  shadowColor: string;
  isCenter?: boolean;
}

/**
 * 7 Symmetrical Diplomatic Silk Flags in authentic ~3:2 banner proportions, mounted on
 * gleaming turned brass-and-bronze flagpoles arching gracefully behind the General Assembly podium.
 */
const DIPLOMATIC_FLAGS: readonly FlagConfig[] = [
  {
    id: "flag-l1",
    poleX: 356,
    poleTopY: 266,
    poleBaseY: 424,
    hoistY: 277,
    hoistHeight: 40,
    flyLength: 56,
    dir: -1,
    drapeDrop: 14,
    phase: 0.0,
    amplitude: 4.5,
    fillId: "flagSilkMauve",
    highlightColor: "#D6BFC0",
    shadowColor: "#4E3334",
  },
  {
    id: "flag-l2",
    poleX: 426,
    poleTopY: 238,
    poleBaseY: 406,
    hoistY: 249,
    hoistHeight: 44,
    flyLength: 62,
    dir: -1,
    drapeDrop: 15,
    phase: 0.72,
    amplitude: 4.9,
    fillId: "flagSilkBurgundy",
    highlightColor: "#A95B5E",
    shadowColor: "#330809",
  },
  {
    id: "flag-l3",
    poleX: 498,
    poleTopY: 212,
    poleBaseY: 386,
    hoistY: 223,
    hoistHeight: 47,
    flyLength: 66,
    dir: -1,
    drapeDrop: 16,
    phase: 1.44,
    amplitude: 5.2,
    fillId: "flagSilkMauve",
    highlightColor: "#D6BFC0",
    shadowColor: "#4E3334",
  },
  {
    id: "flag-center",
    poleX: 600,
    poleTopY: 178,
    poleBaseY: 342,
    hoistY: 191,
    hoistHeight: 54,
    flyLength: 78,
    dir: 1,
    drapeDrop: 18,
    phase: 2.1,
    amplitude: 5.8,
    fillId: "flagSilkSovereign",
    highlightColor: "#9B383B",
    shadowColor: "#290405",
    isCenter: true,
  },
  {
    id: "flag-r1",
    poleX: 702,
    poleTopY: 212,
    poleBaseY: 386,
    hoistY: 223,
    hoistHeight: 47,
    flyLength: 66,
    dir: 1,
    drapeDrop: 16,
    phase: 2.8,
    amplitude: 5.2,
    fillId: "flagSilkMauve",
    highlightColor: "#D6BFC0",
    shadowColor: "#4E3334",
  },
  {
    id: "flag-r2",
    poleX: 774,
    poleTopY: 238,
    poleBaseY: 406,
    hoistY: 249,
    hoistHeight: 44,
    flyLength: 62,
    dir: 1,
    drapeDrop: 15,
    phase: 3.52,
    amplitude: 4.9,
    fillId: "flagSilkBurgundy",
    highlightColor: "#A95B5E",
    shadowColor: "#330809",
  },
  {
    id: "flag-r3",
    poleX: 844,
    poleTopY: 266,
    poleBaseY: 424,
    hoistY: 277,
    hoistHeight: 40,
    flyLength: 56,
    dir: 1,
    drapeDrop: 14,
    phase: 4.24,
    amplitude: 4.5,
    fillId: "flagSilkMauve",
    highlightColor: "#D6BFC0",
    shadowColor: "#4E3334",
  },
];

interface DelegateSeatSpec {
  x: number;
  y: number;
  rot: number;
  scale?: number;
}

const LEFT_DELEGATE_SEATS: readonly DelegateSeatSpec[] = [
  { x: 162, y: 492, rot: -15, scale: 0.94 },
  { x: 224, y: 478, rot: -9, scale: 0.98 },
  { x: 288, y: 473, rot: -2, scale: 1.0 },
  { x: 350, y: 478, rot: 5, scale: 0.98 },
  { x: 408, y: 490, rot: 12, scale: 0.93 },
];

const RIGHT_DELEGATE_SEATS: readonly DelegateSeatSpec[] = [
  { x: 792, y: 490, rot: -12, scale: 0.93 },
  { x: 850, y: 478, rot: -5, scale: 0.98 },
  { x: 912, y: 473, rot: 2, scale: 1.0 },
  { x: 976, y: 478, rot: 9, scale: 0.98 },
  { x: 1038, y: 492, rot: 15, scale: 0.94 },
];

/**
 * Sculpted General Assembly Delegate Seat + Wooden Desk Console + Country Placard + Mic
 */
function DelegateSeatStation({ seat }: { seat: DelegateSeatSpec }) {
  const s = seat.scale ?? 1;
  return (
    <g transform={`translate(${seat.x} ${seat.y}) rotate(${seat.rot}) scale(${s})`}>
      {/* Subtle floor ambient shadow beneath chair & console */}
      <ellipse cx="0" cy="14" rx="25" ry="4" fill="#2A1415" opacity="0.14" />

      {/* Twin contoured upholstered delegate chairs (left & right delegate pair) */}
      <g>
        {/* Left chair backrest + headrest cushion */}
        <path
          d="M -21 4 L -20 -11 C -20 -15, -17 -17, -11.5 -17 C -6 -17, -3 -15, -3 -11 L -2 4 Z"
          fill="url(#seatUpholstery)"
          stroke="#360708"
          strokeWidth="0.7"
        />
        <path
          d="M -18 -11 C -18 -13.5, -15.5 -14.5, -11.5 -14.5 C -7.5 -14.5, -5 -13.5, -5 -11"
          stroke="#9F585A"
          strokeWidth="1"
          opacity="0.55"
          strokeLinecap="round"
        />
        {/* Armrest contour */}
        <rect x="-23.5" y="-2" width="3.5" height="9" rx="1.5" fill="#3B0809" />

        {/* Right chair backrest + headrest cushion */}
        <path
          d="M 2 4 L 3 -11 C 3 -15, 6 -17, 11.5 -17 C 17 -17, 20 -15, 20 -11 L 21 4 Z"
          fill="url(#seatUpholstery)"
          stroke="#360708"
          strokeWidth="0.7"
        />
        <path
          d="M 5 -11 C 5 -13.5, 7.5 -14.5, 11.5 -14.5 C 15.5 -14.5, 18 -13.5, 18 -11"
          stroke="#9F585A"
          strokeWidth="1"
          opacity="0.55"
          strokeLinecap="round"
        />
        <rect x="20" y="-2" width="3.5" height="9" rx="1.5" fill="#3B0809" />
      </g>

      {/* Curved walnut-mahogany delegate desk fascia + brushed brass top rail */}
      <path
        d="M -25 2 C -10 -0.5, 10 -0.5, 25 2 L 24 13 C 10 11, -10 11, -24 13 Z"
        fill="url(#deskWoodGrad)"
        stroke="#320607"
        strokeWidth="0.65"
      />
      <path
        d="M -24.5 2.4 C -10 0.2, 10 0.2, 24.5 2.4"
        stroke="#DFC798"
        strokeWidth="1"
        opacity="0.7"
      />

      {/* Crisp miniature ivory country placard resting cleanly at desk center */}
      <rect x="-7.5" y="-3.2" width="15" height="4.8" rx="0.9" fill="#F8F4EC" stroke="#4E0B0C" strokeWidth="0.55" />
      <line x1="-5" y1="-0.8" x2="5" y2="-0.8" stroke="#4E0B0C" strokeWidth="0.7" opacity="0.7" />

      {/* Delicate miniature tabletop delegate microphone */}
      <path d="M 11 1 Q 12 -5, 15 -7.5" stroke="#2D0708" strokeWidth="0.9" strokeLinecap="round" />
      <circle cx="15.5" cy="-7.8" r="1.2" fill="#2D0708" />
    </g>
  );
}

/**
 * HERO – LIVING MODEL UNITED NATIONS GENERAL ASSEMBLY CENTERPIECE.
 * - Full-bleed edge-to-edge infinite Sky-Slate diplomatic ribbon & meridian stitch (stationary,
 *   never cut off at container margins and never tilting off-screen!)
 * - 7 Elegant 3:2 silk diplomatic flags waving smoothly in real time on gleaming sculpted
 *   turned-brass flagpoles with spherical finials & hoist grommets
 * - Fluted Old Bordeaux Speaker's Rostrum with antique-brass trim & angled gooseneck condenser mic
 * - Realistic curved UN General Assembly amphitheater galleries with contoured delegate chairs,
 *   mahogany desk consoles, ivory country placards, and miniature delegate mics
 * - Anchored cast-brass & Bordeaux dome housing the 100% authentic, unmodified official UN emblem
 */
export function HeroAssemblyBloom({
  className = "w-full",
}: {
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const clothRefs = useRef<(SVGPathElement | null)[]>([]);
  const highlightRefs = useRef<(SVGPathElement | null)[]>([]);
  const shadowRefs = useRef<(SVGPathElement | null)[]>([]);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wrapEl = wrapRef.current;

    const renderFlagsAt = (t: number, gust: number) => {
      for (let i = 0; i < DIPLOMATIC_FLAGS.length; i++) {
        const cfg = DIPLOMATIC_FLAGS[i];
        const { clothPath, highlightPath, shadowPath } = computeWavingFlagPaths(cfg, t, gust);
        const cEl = clothRefs.current[i];
        const hEl = highlightRefs.current[i];
        const sEl = shadowRefs.current[i];
        if (cEl) cEl.setAttribute("d", clothPath);
        if (hEl) hEl.setAttribute("d", highlightPath);
        if (sEl) sEl.setAttribute("d", shadowPath);
      }
    };

    renderFlagsAt(0.55, 0);
    if (prefersReduced) return;

    let rafId = 0;
    let isVisible = true;
    let lastTs = performance.now();
    let waveTime = 0.55;
    let lastScrollY = window.scrollY;
    let smoothGust = 0;

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      // Smoothly damp scroll velocity into a gentle silk breeze without ever accelerating rapidly
      const dy = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      const scrollPxPerSec = dy / dt;
      const targetGust = Math.min(0.6, scrollPxPerSec / 3400);
      smoothGust = stepInertialScalar(smoothGust, targetGust, dt, 2.4);

      // Integrate wave phase continuously so frequency stays silky smooth even during fast scroll!
      waveTime += dt * (1 + smoothGust * 0.28);

      renderFlagsAt(waveTime, smoothGust);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId === 0 && isVisible) {
        lastTs = performance.now();
        lastScrollY = window.scrollY;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    // Pause both JS flag solver AND CSS petal/paint animations whenever Hero scrolls off-screen
    const io =
      typeof IntersectionObserver !== "undefined" && wrapEl
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries[0]?.isIntersecting ?? true;
              if (wrapEl) {
                wrapEl.dataset.animPaused = isVisible ? "false" : "true";
              }
              if (isVisible) {
                startLoop();
              } else if (rafId !== 0) {
                window.cancelAnimationFrame(rafId);
                rafId = 0;
              }
            },
            { rootMargin: "160px 0px" }
          )
        : null;

    if (io && wrapEl) io.observe(wrapEl);

    // Let initial Hero letter & bloom lift run unobstructed on frames 0–22, then begin silky flag waving
    const flagStartDelay = window.setTimeout(() => {
      if (isVisible) startLoop();
    }, 380);

    return () => {
      window.clearTimeout(flagStartDelay);
      io?.disconnect();
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      data-anim-paused="false"
      className={`anim-pause-scope relative w-full overflow-visible select-none pointer-events-none ${className}`}
    >
      {/* ================================================================= */}
      {/* FULL-BLEED INFINITE FLOWING SKY-SLATE PAINT BRUSHSTROKE           */}
      {/* Zero per-frame SVG feTurbulence overhead: pure GPU-accelerated    */}
      {/* clipped calligraphic wash & infinitely streaming bristle currents */}
      {/* ================================================================= */}
      <svg
        viewBox="0 0 1600 572"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
        className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[104vw] min-w-full h-full pointer-events-none z-0 overflow-visible"
      >
        <defs>
          <linearGradient id="paintStrikeGrad" x1="0" y1="0.7" x2="1" y2="0.15">
            <stop offset="0%" stopColor="#A9C2D5" stopOpacity="0.86" />
            <stop offset="22%" stopColor="#86A7C1" stopOpacity="0.96" />
            <stop offset="50%" stopColor="#9DB8CD" />
            <stop offset="76%" stopColor="#7EA0BC" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#A4BED2" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id="paintWashGrad" x1="0" y1="0.8" x2="1" y2="0.1">
            <stop offset="0%" stopColor="#C8D8E4" stopOpacity="0.34" />
            <stop offset="50%" stopColor="#B8CDDC" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#C8D8E4" stopOpacity="0.34" />
          </linearGradient>
          {/* Hardware-accelerated organic hand-painted brushstroke contour clip */}
          <clipPath id="heroPaintBrushClip">
            <path d={HERO_PAINT_CLIP_PATH} />
          </clipPath>
        </defs>

        {/* Soft translucent watercolor outer halo & feathered dry-brush edge (zero filter cost!) */}
        <path
          d="M -70 442 C 130 426, 232 236, 444 198 C 580 174, 666 98, 804 95 C 942 92, 1054 200, 1222 191 C 1390 182, 1502 80, 1670 4 L 1670 33 C 1500 114, 1388 217, 1218 221 C 1050 225, 938 136, 804 139 C 670 142, 586 205, 448 227 C 240 261, 138 448, -70 458 Z"
          fill="url(#paintWashGrad)"
        />

        {/* Subtle hand-swept upper & lower stray bristle edge filaments giving authentic brush texture */}
        <path
          d="M -40 446 C 142 428, 240 242, 446 204 C 584 179, 670 103, 806 100 C 942 97, 1054 201, 1220 194 C 1388 187, 1498 83, 1665 8"
          stroke="#9BB7CC"
          strokeWidth="2.2"
          strokeDasharray="118 14 48 9 162 18 72 11"
          opacity="0.55"
          strokeLinecap="round"
        />
        <path
          d="M -55 454 C 138 442, 240 256, 448 221 C 584 198, 668 136, 804 133 C 938 130, 1052 218, 1218 212 C 1386 205, 1496 106, 1668 27"
          stroke="#7A9CB7"
          strokeWidth="1.8"
          strokeDasharray="92 16 144 12 64 14 120 10"
          opacity="0.48"
          strokeLinecap="round"
        />

        {/* Static Base Sky-Slate Brushstroke Body (animated pigment & bristle currents run on GPU layer above) */}
        <g clipPath="url(#heroPaintBrushClip)">
          <rect x="-80" y="0" width="1760" height="470" fill="url(#paintStrikeGrad)" opacity="0.78" />
        </g>

        {/* Calm STATIONARY Old Bordeaux fine dashed meridian underneath */}
        <path
          d="M -60 464 C 144 450, 248 266, 452 232 C 588 208, 672 142, 806 138 C 942 134, 1052 230, 1220 220 C 1388 210, 1498 116, 1660 40"
          stroke="#4E0B0C"
          strokeWidth="1.35"
          strokeDasharray="6 10"
          opacity="0.58"
          strokeLinecap="round"
        />
      </svg>

      {/* Curve-Following GPU Brushstroke Ribbon (exact Bézier tangent fidelity, 0 CPU SVG repaints!) */}
      <GpuBrushstrokeRibbon
        segments={HERO_WAVE_SEGMENTS}
        viewBox={HERO_WAVE_VIEWBOX}
        layers={HERO_BRUSH_LAYERS}
        maskImage={HERO_PAINT_MASK_URI}
        startDelayMs={380}
        className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[104vw] min-w-full h-full pointer-events-none z-[1] overflow-hidden"
      />

      {/* ================================================================= */}
      {/* CENTERED ARCHITECTURAL GENERAL ASSEMBLY, 7 FLAGS & UN MEDALLION   */}
      {/* ================================================================= */}
      <svg
        viewBox="0 0 1200 572"
        fill="none"
        className="relative z-10 w-[114%] -ml-[7%] sm:w-[98%] sm:ml-auto max-w-[1180px] 2xl:max-w-[1360px] mx-auto h-auto block overflow-visible"
        aria-hidden="true"
      >
        <defs>
          {/* Turned brushed antique-brass cylindrical flagpole shading */}
          <linearGradient id="brassPoleShaft" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6B5135" />
            <stop offset="38%" stopColor="#E6D2A3" />
            <stop offset="72%" stopColor="#9C7A4A" />
            <stop offset="100%" stopColor="#523C24" />
          </linearGradient>

          <radialGradient id="brassFinialOrb" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FAF0D5" />
            <stop offset="55%" stopColor="#C5A367" />
            <stop offset="100%" stopColor="#654B23" />
          </radialGradient>

          {/* Silk flag directional fabric gradients */}
          <linearGradient id="flagSilkSovereign" x1="0" y1="0" x2="1" y2="0.35">
            <stop offset="0%" stopColor="#681416" />
            <stop offset="48%" stopColor="#4E0B0C" />
            <stop offset="100%" stopColor="#380607" />
          </linearGradient>
          <linearGradient id="flagSilkBurgundy" x1="0" y1="0" x2="1" y2="0.35">
            <stop offset="0%" stopColor="#7C2E30" />
            <stop offset="52%" stopColor="#622022" />
            <stop offset="100%" stopColor="#4A1416" />
          </linearGradient>
          <linearGradient id="flagSilkMauve" x1="0" y1="0" x2="1" y2="0.35">
            <stop offset="0%" stopColor="#A08182" />
            <stop offset="52%" stopColor="#856566" />
            <stop offset="100%" stopColor="#6B4D4E" />
          </linearGradient>

          <radialGradient id="assemblyHaloGrad" cx="50%" cy="62%" r="58%">
            <stop offset="0%" stopColor="#E8DEC9" stopOpacity="0.82" />
            <stop offset="68%" stopColor="#EFE7D8" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#F1EDE4" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="assemblyMauveSweep" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8C6A6B" />
            <stop offset="50%" stopColor="#785657" />
            <stop offset="100%" stopColor="#634344" />
          </linearGradient>

          <linearGradient id="assemblyBordeauxSweep" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#611315" />
            <stop offset="55%" stopColor="#4E0B0C" />
            <stop offset="100%" stopColor="#3A0708" />
          </linearGradient>

          <linearGradient id="seatUpholstery" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#732022" />
            <stop offset="55%" stopColor="#561113" />
            <stop offset="100%" stopColor="#3C0809" />
          </linearGradient>

          <linearGradient id="deskWoodGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6A332A" />
            <stop offset="50%" stopColor="#4F1E18" />
            <stop offset="100%" stopColor="#34100D" />
          </linearGradient>

          <linearGradient id="podiumBrassTrim" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#8F6E3C" />
            <stop offset="50%" stopColor="#EBD7A8" />
            <stop offset="100%" stopColor="#7B5D30" />
          </linearGradient>

          <filter id="assemblyMedallionShadow" x="-16%" y="-16%" width="132%" height="136%">
            <feDropShadow dx="0" dy="8" stdDeviation="9" floodColor="#2A1415" floodOpacity="0.24" />
          </filter>
        </defs>

        {/* SOFT WARM PARCHMENT ATMOSPHERIC HALO BREATHING GENTLY BEHIND THE FLAGS */}
        <g className="hero-halo-pulse">
          <path
            d="M116 558 C166 404, 272 326, 396 346 C444 252, 514 214, 600 214 C686 214, 756 252, 804 346 C928 326, 1034 404, 1084 558 Z"
            fill="url(#assemblyHaloGrad)"
          />
        </g>

        {/* =============================================================== */}
        {/* 7 GLEAMING TURNED-BRASS FLAGPOLES + ELEGANT WAVING SILK FLAGS   */}
        {/* =============================================================== */}
        <g>
          {DIPLOMATIC_FLAGS.map((flag, idx) => {
            const shaftW = flag.isCenter ? 4.4 : 3.4;
            const shaftH = flag.poleBaseY - flag.poleTopY;
            return (
              <g key={flag.id}>
                {/* Realistic metallic cylindrical brass flagpole shaft (never vanishes like 0-width SVG <line>!) */}
                <rect
                  x={flag.poleX - shaftW / 2}
                  y={flag.poleTopY + 3}
                  width={shaftW}
                  height={shaftH}
                  rx={shaftW / 2}
                  fill="url(#brassPoleShaft)"
                />
                {/* Ornate finial collar & spherical antique-brass top orb */}
                <rect
                  x={flag.poleX - shaftW * 0.9}
                  y={flag.poleTopY + 4.5}
                  width={shaftW * 1.8}
                  height={2.8}
                  rx={1.4}
                  fill="url(#brassPoleShaft)"
                />
                <circle
                  cx={flag.poleX}
                  cy={flag.poleTopY}
                  r={flag.isCenter ? 5.2 : 4.2}
                  fill="url(#brassFinialOrb)"
                />

                {/* Smooth Cubic-Bezier Waving Silk Flag + Dynamic Highlight & Shadow Folds (zero per-frame Gaussian blur filter!) */}
                <g>
                  <path
                    ref={(el) => {
                      clothRefs.current[idx] = el;
                    }}
                    fill={`url(#${flag.fillId})`}
                  />
                  <path
                    ref={(el) => {
                      highlightRefs.current[idx] = el;
                    }}
                    stroke={flag.highlightColor}
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    opacity="0.34"
                  />
                  <path
                    ref={(el) => {
                      shadowRefs.current[idx] = el;
                    }}
                    stroke={flag.shadowColor}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    opacity="0.28"
                  />
                </g>

                {/* Crisp brass hoist attachment rings fastening the silk to the pole */}
                <rect
                  x={flag.poleX - shaftW * 0.72}
                  y={flag.hoistY + 2}
                  width={shaftW * 1.44}
                  height={2.2}
                  rx={1}
                  fill="#E8D4A3"
                />
                <rect
                  x={flag.poleX - shaftW * 0.72}
                  y={flag.hoistY + flag.hoistHeight - 4}
                  width={shaftW * 1.44}
                  height={2.2}
                  rx={1}
                  fill="#E8D4A3"
                />
              </g>
            );
          })}
        </g>

        {/* =============================================================== */}
        {/* CENTRAL FLUTED UN SPEAKER'S PODIUM & LIVING CONDENSER MIC       */}
        {/* =============================================================== */}
        <g className="hero-podium-breathe">
          {/* Slender curved dark-bronze condenser gooseneck microphone gently swaying */}
          <g className="hero-mic-sway">
            <path
              d="M578 330 C578 302, 595 288, 616 277"
              stroke="#3B0809"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <ellipse
              cx="620"
              cy="275"
              rx="7.5"
              ry="4.2"
              transform="rotate(-26 620 275)"
              fill="#4E0B0C"
              stroke="#E5CF9F"
              strokeWidth="0.9"
            />
          </g>
          <rect
            x="574"
            y="326"
            width="8"
            height="4"
            rx="1.5"
            fill="url(#podiumBrassTrim)"
          />

          {/* Sculpted Old Bordeaux Classical Rostrum with Antique-Brass Molding */}
          <path
            d="M526 330 C566 322, 634 322, 674 330 L669 343 C632 337, 568 337, 531 343 Z"
            fill="#4E0B0C"
          />
          <path
            d="M528 331 C567 323.5, 633 323.5, 672 331"
            stroke="url(#podiumBrassTrim)"
            strokeWidth="1.6"
          />
          <path
            d="M536 341 L664 341 L653 416 L547 416 Z"
            fill="url(#assemblyBordeauxSweep)"
          />
          {/* Crisp Architectural Podium Fluting */}
          <g stroke="#EFE8DA" strokeWidth="1.8" opacity="0.82" strokeLinecap="round">
            <line x1="560" y1="351" x2="564" y2="405" />
            <line x1="580" y1="349" x2="582" y2="405" />
            <line x1="600" y1="348" x2="600" y2="405" />
            <line x1="620" y1="349" x2="618" y2="405" />
            <line x1="640" y1="351" x2="636" y2="405" />
          </g>
          <path
            d="M536 344 C574 338, 626 338, 664 344"
            stroke="url(#podiumBrassTrim)"
            strokeWidth="1.4"
            opacity="0.85"
          />
        </g>

        {/* =============================================================== */}
        {/* LIVING SYMMETRICAL BLOOMING AMPHITHEATER TIERS & DELEGATE SEATS */}
        {/* Mirrored left/right harmonic petal-bloom sway around (600, 568) */}
        {/* =============================================================== */}
        {/* LEFT WING — Outer Shell & Inner Delegate Floor with staggered harmonic bloom */}
        <g className="hero-wing-outer-l">
          <path
            d="M546 430 C492 372, 420 362, 354 398 C416 420, 474 452, 518 492 Z"
            fill="url(#assemblyBordeauxSweep)"
          />
          <path
            d="M14 568 C142 364, 368 318, 528 486 L496 568 Z"
            fill="#E5DBC7"
            stroke="#F6F2E9"
            strokeWidth="2.4"
          />
          <path
            d="M18 568 C154 388, 358 356, 514 504 L486 568 Z"
            fill="url(#assemblyMauveSweep)"
            stroke="#F6F2E9"
            strokeWidth="1.8"
          />
          <path
            d="M42 544 C172 406, 352 380, 502 510"
            stroke="#DFD4C0"
            strokeWidth="1.2"
            opacity="0.45"
          />
        </g>

        <g className="hero-wing-inner-l">
          <path d="M12 568 C164 422, 344 410, 496 520 L480 568 Z" fill="#F4EFE4" />
          {LEFT_DELEGATE_SEATS.map((seat, i) => (
            <DelegateSeatStation key={`l-seat-${i}`} seat={seat} />
          ))}
          <path
            d="M10 568 C158 494, 342 492, 480 540 L474 568 Z"
            fill="url(#assemblyBordeauxSweep)"
          />
          <path
            d="M18 564 C162 495, 342 493, 478 540"
            stroke="#D6BF8F"
            strokeWidth="1.1"
            opacity="0.55"
          />
        </g>

        {/* RIGHT WING — Symmetrical mirrored harmonic bloom around (600, 568) */}
        <g className="hero-wing-outer-r">
          <path
            d="M654 430 C708 372, 780 362, 846 398 C784 420, 726 452, 682 492 Z"
            fill="url(#assemblyBordeauxSweep)"
          />
          <path
            d="M1186 568 C1058 364, 832 318, 672 486 L704 568 Z"
            fill="#E5DBC7"
            stroke="#F6F2E9"
            strokeWidth="2.4"
          />
          <path
            d="M1182 568 C1046 388, 842 356, 686 504 L714 568 Z"
            fill="url(#assemblyMauveSweep)"
            stroke="#F6F2E9"
            strokeWidth="1.8"
          />
          <path
            d="M1158 544 C1028 406, 848 380, 698 510"
            stroke="#DFD4C0"
            strokeWidth="1.2"
            opacity="0.45"
          />
        </g>

        <g className="hero-wing-inner-r">
          <path d="M1188 568 C1036 422, 856 410, 704 520 L720 568 Z" fill="#F4EFE4" />
          {RIGHT_DELEGATE_SEATS.map((seat, i) => (
            <DelegateSeatStation key={`r-seat-${i}`} seat={seat} />
          ))}
          <path
            d="M1190 568 C1042 494, 858 492, 720 540 L726 568 Z"
            fill="url(#assemblyBordeauxSweep)"
          />
          <path
            d="M1182 564 C1038 495, 858 493, 722 540"
            stroke="#D6BF8F"
            strokeWidth="1.1"
            opacity="0.55"
          />
        </g>

        {/* Anchored Ground Horizon Base Strips keeping the amphitheater firmly seated at y = 568 */}
        <g>
          <path d="M46 568 C184 516, 348 516, 474 552 L470 568 Z" fill="#EFE7D8" />
          <path d="M84 568 C212 530, 356 530, 470 560 L468 568 Z" fill="#8E6F70" />
          <path d="M1154 568 C1016 516, 852 516, 726 552 L730 568 Z" fill="#EFE7D8" />
          <path d="M1116 568 C988 530, 844 530, 730 560 L732 568 Z" fill="#8E6F70" />
        </g>

        {/* =============================================================== */}
        {/* ANCHORED THREE-QUARTER BORDEAUX MEDALLION + AUTHENTIC UN EMBLEM */}
        {/* =============================================================== */}
        <g filter="url(#assemblyMedallionShadow)">
          <path d="M 470.65 568 A 136 136 0 1 1 729.35 568 Z" fill="#F4EFE4" />
          <path d="M 478.03 568 A 129 129 0 1 1 721.97 568 Z" fill="url(#assemblyBordeauxSweep)" />
          <path
            d="M 484.8 568 A 122.5 122.5 0 1 1 715.2 568"
            stroke="url(#podiumBrassTrim)"
            strokeWidth="1.5"
            opacity="0.72"
          />

          {/* 100% Authentic, Unmodified Official United Nations Emblem — Strictly Upright & Unclipped */}
          <image
            href="/art/un-emblem-ivory.svg"
            x="518"
            y="422"
            width="164"
            height="140"
            preserveAspectRatio="xMidYMid meet"
          />
        </g>
      </svg>
    </div>
  );
}
