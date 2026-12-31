import { ArrowLeft, ArrowUpRight, RotateCcw } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import {
  EVENTS_TIMELINE_CHAPTERS,
  type TimelineEventChapter,
} from "../data/eventsTimelineData";
import {
  buildTaperedRayPolygonPath,
  evaluateRayYAtX,
  type CubicBezier2D,
} from "../utils/eventsRayGeometry";
import { MunsocCrestWordmark } from "./DiplomaticArt";
import {
  EventExhibitionModal,
  type ExhibitionModalPayload,
} from "./EventExhibitionModal";
import { LadyJusticeEventsRig } from "./LadyJusticeEventsRig";
import { SafeImage } from "./SafeImage";

/**
 * Exact unified 1600x840 single-screen exhibition canvas coordinates:
 * - Lady Justice sculpture (`900x1200`, 3:4):
 *     left = 1107.2 (69.2%), top = 151.2 (18.0%), width = 516.8 (32.3%), height = 688.8 (82.0%)
 * - Exact measured unveiled eye sockets inside 900x1200:
 *     far eye  (46.2%, 20.1%) -> (1345.9, 289.6)
 *     near eye (51.8%, 20.4%) -> (1374.9, 291.7)
 */
const EYE_FAR = { x: 1345.9, y: 289.6 } as const;
const EYE_NEAR = { x: 1374.9, y: 291.7 } as const;

const EVENTS_RAY_CURVE: CubicBezier2D = {
  p0: [EYE_FAR.x, EYE_FAR.y],
  p1: [1110, 365],
  p2: [650, 495],
  p3: [-30, 526],
};

const EVENTS_RAY_CENTER_D = `M ${EVENTS_RAY_CURVE.p0[0]} ${EVENTS_RAY_CURVE.p0[1]} C ${EVENTS_RAY_CURVE.p1[0]} ${EVENTS_RAY_CURVE.p1[1]}, ${EVENTS_RAY_CURVE.p2[0]} ${EVENTS_RAY_CURVE.p2[1]}, ${EVENTS_RAY_CURVE.p3[0]} ${EVENTS_RAY_CURVE.p3[1]} L -800 561.1`;

/** Balanced compact single-screen card width: 15.625% of 1600px = 250px (half = 125px) */
const DESKTOP_CARD_WIDTH_PX = 250;
const DESKTOP_CARD_WIDTH_PCT = (DESKTOP_CARD_WIDTH_PX / 1600) * 100;
const DESKTOP_CARD_HALF_W = DESKTOP_CARD_WIDTH_PX / 2;

interface LadyJusticeEventsTimelineProps {
  onBackHome: () => void;
}

export function LadyJusticeEventsTimeline({
  onBackHome,
}: LadyJusticeEventsTimelineProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);

  // Unveiling choreography state — 60fps arm & cloth loop runs isolated inside LadyJusticeEventsRig (0 parent re-renders!)
  const [replayCount, setReplayCount] = useState(0);
  const [rayReleased, setRayReleased] = useState(false);

  const handleReplay = useCallback(() => {
    setRayReleased(false);
    setReplayCount((c) => c + 1);
  }, []);

  const handleRayRelease = useCallback(() => {
    setRayReleased(true);
  }, []);

  const selectedChapter: TimelineEventChapter | null = useMemo(
    () => EVENTS_TIMELINE_CHAPTERS.find((c) => c.id === selectedChapterId) ?? null,
    [selectedChapterId]
  );

  const modalPayload: ExhibitionModalPayload | null = useMemo(() => {
    if (!selectedChapter) return null;
    return {
      id: selectedChapter.id,
      title: selectedChapter.title,
      categoryLabel: selectedChapter.categoryLabel,
      chapterIndexLabel: `Event 0${selectedChapter.rayOrder} of 05`,
      editions: selectedChapter.editions,
    };
  }, [selectedChapter]);

  // Precompute exact tapered Hero Sky-Slate painterly ray geometry once
  const {
    primaryClipPath,
    haloWashPath,
    upperFilamentPath,
    lowerFilamentPath,
    nodePositions,
  } = useMemo(() => {
    const primaryClip = buildTaperedRayPolygonPath(EVENTS_RAY_CURVE, 2.8, 19.5, 64, -800);
    const haloWash = buildTaperedRayPolygonPath(EVENTS_RAY_CURVE, 6.5, 29.0, 56, -800);

    const upperD = "M 1165 344 C 1030 378, 638 476, -30 508 L -800 543";
    const lowerD = "M 1170 360 C 1036 398, 646 512, -30 544 L -800 579";

    const nodes = EVENTS_TIMELINE_CHAPTERS.map((ch) => ({
      chapter: ch,
      rayY: evaluateRayYAtX(EVENTS_RAY_CURVE, ch.anchorX),
    }));

    return {
      primaryClipPath: primaryClip,
      haloWashPath: haloWash,
      upperFilamentPath: upperD,
      lowerFilamentPath: lowerD,
      nodePositions: nodes,
    };
  }, []);

  const stepChapter = useCallback(
    (delta: 1 | -1) => {
      if (!selectedChapterId) return;
      const idx = EVENTS_TIMELINE_CHAPTERS.findIndex((c) => c.id === selectedChapterId);
      if (idx === -1) return;
      const nextIdx =
        (idx + delta + EVENTS_TIMELINE_CHAPTERS.length) % EVENTS_TIMELINE_CHAPTERS.length;
      setSelectedChapterId(EVENTS_TIMELINE_CHAPTERS[nextIdx].id);
    },
    [selectedChapterId]
  );

  return (
    <>
      <section
        id="events-journey"
        data-nav-theme="alabaster"
        className="relative bg-[#f1ede4] text-[#2a1415] pt-16 sm:pt-20 lg:pt-[4.6rem] pb-10 lg:pb-3 lg:h-[100svh] lg:min-h-[640px] lg:max-h-[960px] lg:flex lg:flex-col lg:justify-center overflow-x-clip"
      >
        {/* Layered Mindful Palette Wash: Warm Alabaster, Subtle Sky-Slate Left Glow & Old Bordeaux Rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 65% 60% at 78% 36%, rgba(255,252,244,0.74) 0%, rgba(241,237,228,0) 70%), radial-gradient(ellipse 56% 52% at 14% 76%, rgba(155,187,210,0.22) 0%, transparent 72%), radial-gradient(ellipse 40% 35% at 88% 90%, rgba(78,11,12,0.08) 0%, transparent 70%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-x-0 bottom-0 opacity-[0.055]"
        >
          <MunsocCrestWordmark
            fill="#876667"
            cutFill="#f1ede4"
            accentFill="#5f839e"
            showSubline={false}
          />
        </div>

        {/* ================================================================= */}
        {/* DESKTOP SINGLE-SCREEN EXHIBITION WALL (>= 1024px):                */}
        {/* Strictly fits inside 100svh — Zero scroll needed for all 5 events */}
        {/* ================================================================= */}
        <div className="hidden lg:block relative z-10 w-full max-w-[1540px] mx-auto px-3 xl:px-5">
          <div className="relative w-[min(100%,calc((100svh-5.4rem)*1.90476))] aspect-[1600/840] mx-auto overflow-visible">
            {/* Compact Top-Left Masthead: Clear Above Kadalekayi Parishe With >90px Air */}
            <div className="absolute left-[1.8%] top-[1.2%] z-30">
              <div className="flex items-center gap-3.5 mb-1">
                <button
                  type="button"
                  onClick={onBackHome}
                  className="editorial-link gap-1.5 font-arch font-semibold text-[10px] uppercase tracking-[0.2em] text-[#6a494a] hover:text-[#4e0b0c] cursor-pointer"
                >
                  <ArrowLeft size={11} aria-hidden="true" />
                  <span>Back to Home</span>
                </button>
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1 rounded-full bg-[#4e0b0c]/8 px-2.5 py-0.5 font-arch font-semibold text-[9.5px] uppercase tracking-[0.16em] text-[#4e0b0c] hover:bg-[#4e0b0c] hover:text-[#f1ede4] transition-colors cursor-pointer"
                  title="Replay Lady Justice unveiling her blindfold"
                >
                  <RotateCcw size={10} aria-hidden="true" />
                  <span>Replay</span>
                </button>
              </div>

              <h1 className="font-hero uppercase text-[clamp(2.1rem,3.3vw,3.35rem)] leading-[0.88] tracking-[0.05em] text-[#4e0b0c]">
                Our <span className="text-[#5f839e]">Journey</span>
              </h1>
              <p className="mt-1 font-body text-[clamp(0.76rem,0.9vw,0.88rem)] tracking-[0.02em] text-[#6a494a]">
                Flagship events from 2023 to 2026
              </p>
            </div>

            {/* LAYER 1 (z-25 so articulated brass scales remain touch-interactive!): Regal Lady Justice Rig */}
            <div
              className="absolute z-[25]"
              style={{
                left: "69.2%",
                top: "18%",
                width: "32.3%",
                height: "82%",
              }}
            >
              <LadyJusticeEventsRig
                replayCount={replayCount}
                onRayRelease={handleRayRelease}
                isUnveiled={rayReleased}
                className="w-full h-full"
              />
            </div>

            {/* LAYER 2 (z-[28], pointer-events-none): Anatomical Twin-Eye Sky-Slate Ray Sweeping Outward */}
            <svg
              viewBox="0 0 1600 840"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-0 w-full h-full z-[28] overflow-visible"
            >
              <defs>
                <linearGradient
                  id="eventsRayPigmentGrad"
                  x1="1375"
                  y1="290"
                  x2="-780"
                  y2="561"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#E6F1F8" stopOpacity="0" />
                  <stop offset="4%" stopColor="#D1E4F0" stopOpacity="0.22" />
                  <stop offset="10%" stopColor="#9BBBD2" stopOpacity="0.62" />
                  <stop offset="18%" stopColor="#6D93B0" stopOpacity="0.92" />
                  <stop offset="56%" stopColor="#5F839E" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#7EA0B9" stopOpacity="0.92" />
                </linearGradient>

                <linearGradient
                  id="eventsRayWashGrad"
                  x1="1375"
                  y1="290"
                  x2="-780"
                  y2="561"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#EBF4FA" stopOpacity="0" />
                  <stop offset="5%" stopColor="#DCEBF4" stopOpacity="0.34" />
                  <stop offset="15%" stopColor="#C8D8E4" stopOpacity="0.46" />
                  <stop offset="60%" stopColor="#B8CDDC" stopOpacity="0.46" />
                  <stop offset="100%" stopColor="#C8D8E4" stopOpacity="0.34" />
                </linearGradient>

                <linearGradient
                  id="eventsTwinGazeMist"
                  x1="1376"
                  y1="291"
                  x2="1085"
                  y2="376"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#E8F3FA" stopOpacity="0.62" />
                  <stop offset="22%" stopColor="#BFD8E9" stopOpacity="0.42" />
                  <stop offset="60%" stopColor="#8EB1CB" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#7C9FBA" stopOpacity="0" />
                </linearGradient>

                <linearGradient
                  id="eventsEyeStreamGrad"
                  x1="1375"
                  y1="291"
                  x2="1125"
                  y2="358"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#F2F8FC" stopOpacity="0.72" />
                  <stop offset="30%" stopColor="#B8D2E5" stopOpacity="0.52" />
                  <stop offset="78%" stopColor="#6A90AE" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#5F839E" stopOpacity="0" />
                </linearGradient>

                <radialGradient id="eventsEyeSocketGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#EBF5FB" stopOpacity="0.82" />
                  <stop offset="45%" stopColor="#9EC0D8" stopOpacity="0.44" />
                  <stop offset="100%" stopColor="#5F839E" stopOpacity="0" />
                </radialGradient>

                <filter id="eventsSoftGazeBlur" x="-25%" y="-25%" width="150%" height="150%">
                  <feGaussianBlur stdDeviation="3.0" />
                </filter>

                <linearGradient
                  id="eventsBristlePrimaryGrad"
                  x1="1355"
                  y1="290"
                  x2="1115"
                  y2="368"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#6A90AE" stopOpacity="0" />
                  <stop offset="52%" stopColor="#6A90AE" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#6A90AE" stopOpacity="0.56" />
                </linearGradient>

                <linearGradient
                  id="eventsBristleDeepGrad"
                  x1="1355"
                  y1="290"
                  x2="1115"
                  y2="368"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#4F799A" stopOpacity="0" />
                  <stop offset="52%" stopColor="#4F799A" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#4F799A" stopOpacity="0.48" />
                </linearGradient>

                <linearGradient
                  id="eventsBristleLightGrad"
                  x1="1355"
                  y1="290"
                  x2="1115"
                  y2="368"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#F4F0E8" stopOpacity="0" />
                  <stop offset="55%" stopColor="#F4F0E8" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#F4F0E8" stopOpacity="0.78" />
                </linearGradient>

                <linearGradient
                  id="eventsBristleSheenGrad"
                  x1="1355"
                  y1="290"
                  x2="1115"
                  y2="368"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#E5EFF6" stopOpacity="0" />
                  <stop offset="55%" stopColor="#E5EFF6" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#E5EFF6" stopOpacity="0.72" />
                </linearGradient>

                <clipPath id="eventsRayBrushClip">
                  <path d={primaryClipPath} />
                </clipPath>

                <path id="eventsBlueRayGuide" d={EVENTS_RAY_CENTER_D} />
              </defs>

              {/* Soft Anatomical Sky-Slate Glow Awakening Inside Both Unveiled Eye Sockets */}
              <g
                style={{
                  opacity: rayReleased ? (hoveredId ? 1 : 0.85) : 0,
                  transition: "opacity 460ms cubic-bezier(0.22, 1, 0.36, 1)",
                  mixBlendMode: "screen",
                }}
              >
                <ellipse
                  cx={EYE_FAR.x}
                  cy={EYE_FAR.y}
                  rx="12"
                  ry="5.5"
                  transform={`rotate(-5 ${EYE_FAR.x} ${EYE_FAR.y})`}
                  fill="url(#eventsEyeSocketGlow)"
                  filter="url(#eventsSoftGazeBlur)"
                />
                <ellipse
                  cx={EYE_NEAR.x}
                  cy={EYE_NEAR.y}
                  rx="14"
                  ry="6"
                  transform={`rotate(-4 ${EYE_NEAR.x} ${EYE_NEAR.y})`}
                  fill="url(#eventsEyeSocketGlow)"
                  filter="url(#eventsSoftGazeBlur)"
                />
              </g>

              {/* Sweeping Hero Sky-Slate Blue Ray — Pre-Mounted, Zero SVG Mask, Zero Delay! */}
              <g
                key={`ray-${replayCount}`}
                className={rayReleased ? "animate-events-ray-sweep" : undefined}
                style={
                  rayReleased
                    ? undefined
                    : {
                        opacity: 0,
                        clipPath: "inset(-10% -10% -10% 97.5%)",
                      }
                }
              >
                <path
                  d={`M ${EYE_NEAR.x + 2} ${EYE_NEAR.y - 3} Q 1275 304, 1088 338 L 1112 414 Q 1265 340, ${EYE_FAR.x - 2} ${EYE_FAR.y + 4} L ${EYE_NEAR.x + 1} ${EYE_NEAR.y + 4} Z`}
                  fill="url(#eventsTwinGazeMist)"
                  filter="url(#eventsSoftGazeBlur)"
                />

                <path
                  d={`M ${EYE_NEAR.x} ${EYE_NEAR.y} C 1308 304, 1236 328, 1138 358`}
                  stroke="url(#eventsEyeStreamGrad)"
                  strokeWidth="5.8"
                  strokeLinecap="round"
                  filter="url(#eventsSoftGazeBlur)"
                />
                <path
                  d={`M ${EYE_FAR.x} ${EYE_FAR.y} C 1284 306, 1216 332, 1126 364`}
                  stroke="url(#eventsEyeStreamGrad)"
                  strokeWidth="7.2"
                  strokeLinecap="round"
                  filter="url(#eventsSoftGazeBlur)"
                />

                <path d={haloWashPath} fill="url(#eventsRayWashGrad)" />

                <path
                  d={upperFilamentPath}
                  stroke="#9BB7CC"
                  strokeWidth="2.0"
                  strokeDasharray="112 14 48 9 156 18 68 11"
                  opacity="0.52"
                  strokeLinecap="round"
                />
                <path
                  d={lowerFilamentPath}
                  stroke="#7A9CB7"
                  strokeWidth="1.7"
                  strokeDasharray="88 16 140 12 62 14 114 10"
                  opacity="0.46"
                  strokeLinecap="round"
                />

                <g clipPath="url(#eventsRayBrushClip)">
                  <rect
                    x="-810"
                    y="240"
                    width="2220"
                    height="390"
                    fill="url(#eventsRayPigmentGrad)"
                  />

                  <use
                    href="#eventsBlueRayGuide"
                    stroke="url(#eventsBristlePrimaryGrad)"
                    strokeWidth="16"
                    strokeDasharray="240 160"
                    strokeLinecap="round"
                    className={rayReleased ? "animate-paint-flow-primary" : undefined}
                  />
                  <use
                    href="#eventsBlueRayGuide"
                    stroke="url(#eventsBristleDeepGrad)"
                    strokeWidth="7"
                    strokeDasharray="130 150"
                    strokeLinecap="round"
                    transform="translate(0 4)"
                    className={rayReleased ? "animate-paint-flow-deep" : undefined}
                  />
                  <use
                    href="#eventsBlueRayGuide"
                    stroke="url(#eventsBristleLightGrad)"
                    strokeWidth="2.6"
                    strokeDasharray="88 132"
                    strokeLinecap="round"
                    transform="translate(0 -3)"
                    className={rayReleased ? "animate-paint-flow-bristle" : undefined}
                  />
                  <use
                    href="#eventsBlueRayGuide"
                    stroke="url(#eventsBristleSheenGrad)"
                    strokeWidth="1.8"
                    strokeDasharray="54 106"
                    strokeLinecap="round"
                    transform="translate(0 2)"
                    className={rayReleased ? "animate-paint-flow-sheen" : undefined}
                  />
                </g>

                <path
                  d="M 1168 370 C 1015 414, 635 518, -24 548 L -800 583"
                  stroke="#4E0B0C"
                  strokeWidth="1.25"
                  strokeDasharray="5 9"
                  opacity="0.44"
                  strokeLinecap="round"
                />

                {/* 5 Architectural Leader Stems Matching Each Compact Plate's Exact Clearance */}
                {nodePositions.map(({ chapter, rayY }) => {
                  const isHovered = hoveredId === chapter.id;
                  const cardEdgeY =
                    chapter.side === "up"
                      ? rayY - chapter.stemGap
                      : rayY + chapter.stemGap;
                  return (
                    <g key={`stem-${chapter.id}`}>
                      <line
                        x1={chapter.anchorX}
                        y1={rayY}
                        x2={chapter.anchorX}
                        y2={cardEdgeY}
                        stroke={isHovered ? "#4E0B0C" : "#6A494A"}
                        strokeWidth={isHovered ? 1.8 : 1.25}
                        strokeDasharray={isHovered ? undefined : "3 4"}
                        opacity={isHovered ? 0.92 : 0.65}
                      />
                      <circle
                        cx={chapter.anchorX}
                        cy={rayY}
                        r={isHovered ? 13 : 9}
                        fill="#F1EDE4"
                        fillOpacity={isHovered ? 0.44 : 0.22}
                        stroke="#4E0B0C"
                        strokeOpacity={isHovered ? 0.56 : 0.24}
                        strokeWidth="1.2"
                      />
                      <circle
                        cx={chapter.anchorX}
                        cy={rayY}
                        r={isHovered ? 6.5 : 5.2}
                        fill={isHovered ? "#4E0B0C" : "#360708"}
                        stroke="#F1EDE4"
                        strokeWidth="2.2"
                      />
                    </g>
                  );
                })}
              </g>
            </svg>

            {/* LAYER 3 (z-30): 5 Compact Open-Air Archival Plates — Pre-Mounted for Zero-Jank Ray Launch! */}
            <div
              key={`nodes-${replayCount}`}
              className="absolute inset-0 z-30 pointer-events-none"
            >
              {nodePositions.map(({ chapter, rayY }) => {
                const isHovered = hoveredId === chapter.id;
                const delayMs = 110 + (chapter.rayOrder - 1) * 150;
                const posStyle =
                  chapter.side === "up"
                    ? {
                        left: `${((chapter.anchorX - DESKTOP_CARD_HALF_W) / 1600) * 100}%`,
                        bottom: `${((840 - (rayY - chapter.stemGap)) / 840) * 100}%`,
                        width: `${DESKTOP_CARD_WIDTH_PCT}%`,
                        animationDelay: rayReleased ? `${delayMs}ms` : undefined,
                      }
                    : {
                        left: `${((chapter.anchorX - DESKTOP_CARD_HALF_W) / 1600) * 100}%`,
                        top: `${((rayY + chapter.stemGap) / 840) * 100}%`,
                        width: `${DESKTOP_CARD_WIDTH_PCT}%`,
                        animationDelay: rayReleased ? `${delayMs}ms` : undefined,
                      };

                return (
                  <button
                    key={chapter.id}
                    type="button"
                    tabIndex={rayReleased ? 0 : -1}
                    onMouseEnter={() => setHoveredId(chapter.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(chapter.id)}
                    onBlur={() => setHoveredId(null)}
                    onClick={() => setSelectedChapterId(chapter.id)}
                    style={posStyle}
                    className={`group absolute text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4e0b0c] focus-visible:ring-offset-4 focus-visible:ring-offset-[#f1ede4] ${
                      rayReleased
                        ? "animate-events-node-bloom pointer-events-auto cursor-pointer"
                        : "opacity-0 pointer-events-none"
                    }`}
                  >
                    {/* Borderless Top & Sides — Grounded Purely by a Crisp Bottom Old Bordeaux Rule */}
                    <div
                      className={`relative pb-2 border-b-[1.5px] transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isHovered
                          ? "-translate-y-1.5 border-[#4e0b0c]"
                          : "border-[#4e0b0c]/26"
                      }`}
                    >
                      {/* Clean Single-Line Year & Sky-Slate Badge */}
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="font-hero text-[0.78rem] xl:text-[0.86rem] leading-none tracking-[0.06em] text-[#4e0b0c] whitespace-nowrap">
                          {chapter.yearLabel}
                        </span>
                        <span className="rounded-full bg-[#5f839e]/14 px-2 py-0.5 font-arch font-bold text-[8.5px] xl:text-[9px] uppercase tracking-[0.14em] text-[#41647e] whitespace-nowrap">
                          {chapter.editionsBadge}
                        </span>
                      </div>

                      {/* Crisp Framed Photograph With Subtle Hover Open Pill */}
                      <div
                        className={`relative aspect-[16/10] w-full overflow-hidden rounded-[7px] bg-[#360708] transition-shadow duration-350 ${
                          isHovered
                            ? "shadow-[0_18px_32px_-12px_rgba(78,11,12,0.44)]"
                            : "shadow-[0_12px_22px_-14px_rgba(42,20,21,0.32)]"
                        }`}
                      >
                        <SafeImage
                          src={chapter.coverImage}
                          alt={chapter.coverAlt}
                          loading="eager"
                          fallbackTitle={chapter.title}
                          className="w-full h-full object-cover object-center transition-[filter,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] saturate-[0.88] contrast-[1.03] group-hover:saturate-108 group-hover:scale-105"
                        />
                        <span
                          className={`pointer-events-none absolute top-2 right-2 w-6 h-6 rounded-full inline-flex items-center justify-center transition-all duration-300 ${
                            isHovered
                              ? "bg-[#4e0b0c] text-[#f1ede4] scale-100 opacity-100"
                              : "bg-[#f1ede4]/90 text-[#4e0b0c] scale-95 opacity-85"
                          }`}
                        >
                          <ArrowUpRight size={12} aria-hidden="true" />
                        </span>
                      </div>

                      {/* Compact Single-Line Title + Non-Wrapping Descriptor */}
                      <div className="mt-2 flex items-baseline justify-between gap-2">
                        <h2 className="font-hero uppercase text-[0.94rem] xl:text-[1.04rem] leading-[1.08] tracking-[0.03em] text-[#2a1415] group-hover:text-[#4e0b0c] transition-colors truncate">
                          {chapter.title}
                        </h2>
                        <span className="shrink-0 font-arch font-bold text-[8.5px] uppercase tracking-[0.14em] text-[#5f839e] opacity-0 group-hover:opacity-100 transition-opacity duration-250">
                          Open
                        </span>
                      </div>
                      <p className="mt-0.5 font-body text-[0.72rem] xl:text-[0.78rem] leading-[1.25] text-[#5d4546] truncate">
                        {chapter.shortLine}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ================================================================= */}
        {/* MOBILE & TABLET VERTICAL RAY TIMELINE (< 1024px)                  */}
        {/* ================================================================= */}
        <div className="lg:hidden relative z-10 max-w-[720px] mx-auto px-4 sm:px-6 pt-5 pb-8">
          <div className="flex items-center justify-between gap-3 mb-3">
            <button
              type="button"
              onClick={onBackHome}
              className="editorial-link gap-2 font-arch font-semibold text-xs uppercase tracking-[0.18em] text-[#6a494a] hover:text-[#4e0b0c] cursor-pointer"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              <span>Back to Home</span>
            </button>
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1 rounded-full bg-[#4e0b0c]/8 px-3 py-1 font-arch font-semibold text-[10px] uppercase tracking-[0.15em] text-[#4e0b0c] cursor-pointer"
            >
              <RotateCcw size={11} aria-hidden="true" />
              <span>Replay</span>
            </button>
          </div>

          <div className="flex items-end justify-between gap-3 mb-6">
            <div>
              <h1 className="font-hero uppercase text-[clamp(2.1rem,10vw,3.3rem)] leading-[0.9] tracking-[0.04em] text-[#4e0b0c]">
                Our <span className="text-[#5f839e]">Journey</span>
              </h1>
              <p className="mt-1.5 font-body text-sm sm:text-base text-[#6a494a]">
                Flagship events from 2023 to 2026
              </p>
              <p className="mt-2 font-body text-xs sm:text-sm text-[#5d4546] leading-relaxed max-w-[215px] sm:max-w-xs">
                Tap her brass scales or select any event below to view its archive.
              </p>
            </div>

            <div className="shrink-0 w-[138px] sm:w-[178px] -mr-2">
              <LadyJusticeEventsRig
                replayCount={replayCount}
                onRayRelease={handleRayRelease}
                isUnveiled={rayReleased}
                className="w-full"
              />
            </div>
          </div>

          <div className="relative pl-7 sm:pl-10 space-y-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[11px] sm:left-[15px] top-1 bottom-2 w-[6px] rounded-full transition-opacity duration-700"
              style={{
                opacity: rayReleased ? 1 : 0.2,
                background:
                  "linear-gradient(to bottom, #CFE2EE 0%, #6A90AE 28%, #5F839E 72%, #8AA9C0 100%)",
                boxShadow: "0 0 12px rgba(95, 131, 158, 0.35)",
              }}
            />

            {EVENTS_TIMELINE_CHAPTERS.map((chapter) => (
              <div key={chapter.id} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[23px] sm:-left-[31px] top-6 w-3.5 h-3.5 rounded-full bg-[#4e0b0c] border-2 border-[#f1ede4] shadow-sm"
                />

                <button
                  type="button"
                  onClick={() => setSelectedChapterId(chapter.id)}
                  className="w-full text-left pb-4 border-b border-[#4e0b0c]/20 active:scale-[0.99] transition-transform cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-hero text-sm tracking-[0.06em] text-[#4e0b0c]">
                      {chapter.yearLabel}
                    </span>
                    <span className="rounded-full bg-[#5f839e]/14 px-2.5 py-0.5 font-arch font-bold text-[10px] uppercase tracking-[0.14em] text-[#41647e]">
                      {chapter.editionsBadge}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center">
                    <div className="relative aspect-[16/10] sm:w-[172px] shrink-0 overflow-hidden rounded-[8px] bg-[#360708]">
                      <SafeImage
                        src={chapter.coverImage}
                        alt={chapter.coverAlt}
                        fallbackTitle={chapter.title}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-hero uppercase text-xl text-[#4e0b0c] tracking-[0.03em]">
                          {chapter.title}
                        </h2>
                        <span className="w-7 h-7 rounded-full bg-[#4e0b0c]/10 text-[#4e0b0c] inline-flex items-center justify-center shrink-0">
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </span>
                      </div>
                      <p className="mt-1 font-body text-sm text-[#5d4546] leading-snug">
                        {chapter.shortLine}
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Near-Full-Page Cinematic Event Exhibition Modal */}
      <EventExhibitionModal
        event={modalPayload}
        onClose={() => setSelectedChapterId(null)}
        onStepEvent={stepChapter}
      />
    </>
  );
}
