import { useEffect, useRef } from "react";
import { getGsap } from "../lib/gsapSetup";
import { measureDocumentRect } from "../utils/scrollAnchors";
import {
  createInitialScaleState,
  stepInertialScalar,
  stepScalePhysics,
  type ScalePhysicsState,
} from "../utils/springPhysics";

interface LadyJusticeScalesProps {
  /** Reference to the surrounding About section used to compute scroll position & equilibrium */
  triggerRef: React.RefObject<HTMLElement | null>;
  className?: string;
}

/**
 * Exact normalized geometry derived directly from the high-resolution PBR studio cutouts:
 * - lady-justice-statue.png (864 x 1152): bronze lower hand-link clasp at (19.60%, 35.65%)
 * - brass-scale-beam.png (1204 x 317, aspect 3.798):
 *     top pivot ring at (49.96%, 14.97%)
 *     left eyelet at (8.88%, 80.21%)
 *     right eyelet at (90.98%, 80.18%)
 * - brass-scale-pan.png (583 x 974, aspect 0.5986):
 *     top suspension ring at (49.83%, 5.45%)
 */
const HAND_ANCHOR_X_PCT = 19.6;
const HAND_ANCHOR_Y_PCT = 35.65;

const BEAM_WIDTH_PCT = 34.5;
const BEAM_ASPECT = 1204 / 317;
const STATUE_ASPECT = 864 / 1152;
// Beam height as % of statue container height:
const BEAM_HEIGHT_PCT = (BEAM_WIDTH_PCT / BEAM_ASPECT) * STATUE_ASPECT;

const BEAM_PIVOT_X = 0.4996;
const BEAM_PIVOT_Y = 0.1497;
const LEFT_EYELET_X = 0.0888;
const LEFT_EYELET_Y = 0.8021;
const RIGHT_EYELET_X = 0.9098;
const RIGHT_EYELET_Y = 0.8018;

const PAN_WIDTH_OF_BEAM_PCT = 44.5;
const PAN_RING_X = 49.83;
const PAN_RING_Y = 5.45;

/**
 * Photorealistic PBR-Lit Lady Justice Sculpture with Real-Time Coupled Physics Brass Scales:
 * - Carved limestone/travertine statue & Old Bordeaux woven wool cloak seamlessly alpha-cutout
 *   onto the Dust-Soft Linen backdrop with physically accurate directional cast shadow.
 * - Real-time coupled damped spring-pendulum simulation (`requestAnimationFrame`):
 *     * Scroll velocity imparts genuine angular torque to the cast-brass crossbar so it tilts
 *       naturally left & right as you scroll, with organic spring overshoot and settling.
 *     * Both suspended chained hammered-brass pans run independent secondary pendulum ODEs,
 *       staying weighted under gravity while lagging & swaying with realistic chain inertia.
 *     * Physically accurate dynamic cast shadow, directional specular lighting shift,
 *       velocity-coupled micro-motion-blur, subtle volumetric light sweep, and living cloth
 *       micro-breeze simulation isolated exclusively to the Bordeaux wool cloak.
 */
export function LadyJusticeScales({ triggerRef, className = "" }: LadyJusticeScalesProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const statueGroupRef = useRef<HTMLDivElement>(null);
  const cloakRef = useRef<HTMLImageElement>(null);
  const lightSweepRef = useRef<HTMLDivElement>(null);

  const beamRef = useRef<HTMLDivElement>(null);
  const beamShadowRef = useRef<HTMLDivElement>(null);
  const leftPanRef = useRef<HTMLDivElement>(null);
  const rightPanRef = useRef<HTMLDivElement>(null);
  const leftPanShadowRef = useRef<HTMLDivElement>(null);
  const rightPanShadowRef = useRef<HTMLDivElement>(null);

  // Interactive click / touch impulse & decaying lever-arm tilt bias
  const userTorqueRef = useRef<{ impulse: number; leftPanKick: number; rightPanKick: number; bias: number }>({
    impulse: 0,
    leftPanKick: 0,
    rightPanKick: 0,
    bias: 0,
  });

  const applyScaleTap = (sideNorm: number) => {
    // sideNorm in [-1, +1]: negative = clicked left side (tips beam CCW / left down),
    // positive = clicked right side (tips beam CW / right down)
    const dir = sideNorm === 0 ? 1 : Math.sign(sideNorm);
    const leverStrength = Math.max(0.45, Math.min(1, Math.abs(sideNorm)));
    // Genuine physical torque impulse + decaying equilibrium bias in the clicked direction
    userTorqueRef.current.impulse += dir * leverStrength * 62;
    userTorqueRef.current.bias = Math.max(
      -13,
      Math.min(13, userTorqueRef.current.bias * 0.45 + dir * leverStrength * 11.5)
    );
    if (dir < 0) {
      userTorqueRef.current.leftPanKick += -38 * leverStrength;
      userTorqueRef.current.rightPanKick += 18 * leverStrength;
    } else {
      userTorqueRef.current.rightPanKick += 38 * leverStrength;
      userTorqueRef.current.leftPanKick += -18 * leverStrength;
    }
  };

  const handleBeamPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = beamRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pivotX = rect.left + rect.width * BEAM_PIVOT_X;
    const halfSpan = Math.max(1, rect.width * 0.48);
    const sideNorm = Math.max(-1, Math.min(1, (e.clientX - pivotX) / halfSpan));
    applyScaleTap(sideNorm);
  };

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const { ScrollTrigger } = getGsap();
    const rootEl = rootRef.current;
    let rafId = 0;
    let isVisible = false;
    let lastTs = performance.now();
    let lastScrollY = window.scrollY;
    let physics: ScalePhysicsState = createInitialScaleState();
    let smoothScrollVel = 0;
    let clothPhase = 0;
    let parallaxY = 0;

    // Cache document-space rects on mount/resize/ScrollTrigger refresh (ZERO gBCR in tick or pointermove!)
    let cachedTriggerTop = 0;
    let cachedTriggerHeight = 800;
    let cachedRootLeft = 0;
    let cachedRootWidth = 420;
    let cachedVh = window.innerHeight || 800;

    const remeasure = () => {
      cachedVh = window.innerHeight || 800;
      const tEl = triggerRef.current || rootRef.current;
      if (tEl) {
        const tr = measureDocumentRect(tEl);
        cachedTriggerTop = tr.top;
        cachedTriggerHeight = Math.max(1, tr.height);
      }
      if (rootRef.current) {
        const rr = measureDocumentRect(rootRef.current);
        cachedRootLeft = rr.left;
        cachedRootWidth = Math.max(1, rr.width);
      }
    };
    remeasure();
    window.addEventListener("resize", remeasure, { passive: true });
    ScrollTrigger.addEventListener("refresh", remeasure);

    // Gentle hover nudge when cursor moves nearby on desktop (uses cached horizontal span, zero reflow!)
    let pointerOffsetX = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (!isVisible) return;
      const nx = ((e.clientX - cachedRootLeft) / cachedRootWidth - 0.5) * 2;
      pointerOffsetX = Math.max(-1, Math.min(1, nx));
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const curScrollY = window.scrollY;
      const dy = curScrollY - lastScrollY;
      lastScrollY = curScrollY;
      const instScrollVel = dy / dt; // px / s
      smoothScrollVel = stepInertialScalar(smoothScrollVel, instScrollVel, dt, 10);

      // Compute normalized scroll progression through the About section (-1 .. +1) with zero DOM read
      const viewportTop = cachedTriggerTop - curScrollY;
      const centerOffset = viewportTop + cachedTriggerHeight * 0.5 - cachedVh * 0.5;
      const sectionNorm = Math.max(-1, Math.min(1, centerOffset / (cachedVh * 0.85)));

      // Target equilibrium tilts gently left <-> right across scroll + decaying click/touch weight bias
      userTorqueRef.current.bias *= Math.exp(-1.05 * dt);
      const clickImpulse = userTorqueRef.current.impulse;
      userTorqueRef.current.impulse = 0;

      if (userTorqueRef.current.leftPanKick !== 0 || userTorqueRef.current.rightPanKick !== 0) {
        physics = {
          ...physics,
          leftPanVel: physics.leftPanVel + userTorqueRef.current.leftPanKick,
          rightPanVel: physics.rightPanVel + userTorqueRef.current.rightPanKick,
        };
        userTorqueRef.current.leftPanKick = 0;
        userTorqueRef.current.rightPanKick = 0;
      }

      const ambientWave = Math.sin(now * 0.00085) * 0.85 + Math.sin(now * 0.00042) * 0.45;
      const targetAngle =
        Math.sin(sectionNorm * Math.PI * 0.95) * 10.5 +
        userTorqueRef.current.bias +
        pointerOffsetX * 1.6 +
        ambientWave;

      // Scroll velocity + interactive click/touch impart real physical torque impulse
      const clampedVel = Math.max(-2200, Math.min(2200, dy * 60));
      const scrollImpulse = clampedVel * 0.0095 + clickImpulse;

      physics = stepScalePhysics(physics, targetAngle, scrollImpulse, dt);

      const beamAngle = physics.beamAngle;
      // Child pan counter-rotates by -beamAngle to remain vertical, plus its own inertial pendulum angle!
      const leftLocalAngle = -beamAngle + physics.leftPanAngle;
      const rightLocalAngle = -beamAngle + physics.rightPanAngle;

      // Physically accurate directional shadow offset (key light from upper-left -> cast bottom-right)
      const shadowShiftX = 11 + beamAngle * 0.32;
      const shadowShiftY = 14 + Math.abs(beamAngle) * 0.16;

      // Pure GPU compositor transform updates ONLY (zero per-frame .style.filter rasterization!)
      if (beamRef.current) {
        beamRef.current.style.transform = `rotate(${beamAngle.toFixed(3)}deg)`;
      }

      if (beamShadowRef.current) {
        beamShadowRef.current.style.transform = `translate3d(${shadowShiftX.toFixed(
          2
        )}px, ${shadowShiftY.toFixed(2)}px, 0) rotate(${beamAngle.toFixed(3)}deg)`;
      }

      if (leftPanRef.current) {
        leftPanRef.current.style.transform = `rotate(${leftLocalAngle.toFixed(3)}deg)`;
      }

      if (rightPanRef.current) {
        rightPanRef.current.style.transform = `rotate(${rightLocalAngle.toFixed(3)}deg)`;
      }

      if (leftPanShadowRef.current) {
        leftPanShadowRef.current.style.transform = `rotate(${leftLocalAngle.toFixed(3)}deg)`;
      }
      if (rightPanShadowRef.current) {
        rightPanShadowRef.current.style.transform = `rotate(${rightLocalAngle.toFixed(3)}deg)`;
      }

      // Subtle organic scroll parallax on the statue & volumetric studio light shaft
      const targetParallaxY = sectionNorm * -12;
      parallaxY = stepInertialScalar(parallaxY, targetParallaxY, dt, 7);
      if (statueGroupRef.current) {
        statueGroupRef.current.style.transform = `translate3d(0, ${parallaxY.toFixed(2)}px, 0)`;
      }
      if (lightSweepRef.current) {
        const sweepX = sectionNorm * -18 + pointerOffsetX * 8;
        lightSweepRef.current.style.transform = `translate3d(${sweepX.toFixed(2)}px, 0, 0) rotate(-18deg)`;
      }

      // Pure GPU cloth micro-breeze on the Old Bordeaux wool cloak (0 CPU SVG feTurbulence overhead!)
      const breezeEnergy = Math.min(1, Math.abs(smoothScrollVel) / 1400);
      clothPhase += dt * (0.68 + breezeEnergy * 1.45);
      if (cloakRef.current) {
        const swayX = Math.sin(clothPhase) * (0.8 + breezeEnergy * 1.4);
        const skewDeg = Math.sin(clothPhase * 0.82) * (0.35 + breezeEnergy * 0.55);
        const scaleX = 1 + Math.cos(clothPhase * 0.64) * (0.004 + breezeEnergy * 0.005);
        cloakRef.current.style.transform = `translate3d(${swayX.toFixed(2)}px, 0, 0) skewX(${skewDeg.toFixed(3)}deg) scaleX(${scaleX.toFixed(4)})`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId === 0 && isVisible) {
        remeasure();
        lastTs = performance.now();
        lastScrollY = window.scrollY;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    // Completely halt physics whenever About is outside viewport!
    const io =
      typeof IntersectionObserver !== "undefined" && rootEl
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries[0]?.isIntersecting ?? false;
              if (isVisible) {
                startLoop();
              } else if (rafId !== 0) {
                window.cancelAnimationFrame(rafId);
                rafId = 0;
              }
            },
            { rootMargin: "220px 0px" }
          )
        : null;

    if (io && rootEl) {
      io.observe(rootEl);
    } else {
      isVisible = true;
      startLoop();
    }

    return () => {
      io?.disconnect();
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", remeasure);
      ScrollTrigger.removeEventListener("refresh", remeasure);
    };
  }, [triggerRef]);

  const beamLeftPct = HAND_ANCHOR_X_PCT - BEAM_WIDTH_PCT * BEAM_PIVOT_X;
  const beamTopPct = HAND_ANCHOR_Y_PCT - BEAM_HEIGHT_PCT * BEAM_PIVOT_Y;

  return (
    <div
      ref={rootRef}
      className={`relative select-none pointer-events-none overflow-visible ${className}`}
      style={{ aspectRatio: "864 / 1152" }}
      aria-label="Photorealistic classical marble sculpture of Lady Justice holding physically articulated antique brass weighing scales"
      role="img"
    >
      {/* Soft Feathered Volumetric Studio Key Light Glow (zero hard rectangular edge!) */}
      <div
        ref={lightSweepRef}
        aria-hidden="true"
        className="absolute -inset-6 opacity-40 mix-blend-soft-light will-change-transform"
        style={{
          background:
            "radial-gradient(ellipse 58% 64% at 44% 44%, rgba(255, 250, 238, 0.56) 0%, rgba(255, 246, 228, 0.16) 50%, transparent 78%)",
        }}
      />

      {/* Parallax Statue + Articulated Scale Assembly */}
      <div ref={statueGroupRef} className="relative w-full h-full will-change-transform">
        {/* LAYER 1: Physically-Accurate Cast Shadow of the Brass Scale Assembly */}
        <div
          ref={beamShadowRef}
          aria-hidden="true"
          className="absolute z-10 opacity-[0.22] blur-[4.5px] will-change-transform"
          style={{
            left: `${beamLeftPct}%`,
            top: `${beamTopPct}%`,
            width: `${BEAM_WIDTH_PCT}%`,
            height: `${BEAM_HEIGHT_PCT}%`,
            transformOrigin: `${BEAM_PIVOT_X * 100}% ${BEAM_PIVOT_Y * 100}%`,
          }}
        >
          <img
            src="/art/brass-scale-beam.webp"
            alt=""
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain brightness-0"
            draggable={false}
          />
          <div
            ref={leftPanShadowRef}
            className="absolute will-change-transform"
            style={{
              left: `${LEFT_EYELET_X * 100}%`,
              top: `${LEFT_EYELET_Y * 100}%`,
              width: `${PAN_WIDTH_OF_BEAM_PCT}%`,
              transformOrigin: "0 0",
            }}
          >
            <img
              src="/art/brass-scale-pan.webp"
              alt=""
              loading="lazy"
              decoding="async"
              className="w-full h-auto block brightness-0"
              style={{ transform: `translate(-${PAN_RING_X}%, -${PAN_RING_Y}%)` }}
              draggable={false}
            />
          </div>
          <div
            ref={rightPanShadowRef}
            className="absolute will-change-transform"
            style={{
              left: `${RIGHT_EYELET_X * 100}%`,
              top: `${RIGHT_EYELET_Y * 100}%`,
              width: `${PAN_WIDTH_OF_BEAM_PCT}%`,
              transformOrigin: "0 0",
            }}
          >
            <img
              src="/art/brass-scale-pan.webp"
              alt=""
              loading="lazy"
              decoding="async"
              className="w-full h-auto block brightness-0"
              style={{ transform: `translate(-${100 - PAN_RING_X}%, -${PAN_RING_Y}%) scaleX(-1)` }}
              draggable={false}
            />
          </div>
        </div>

        {/* LAYER 2: Museum-Grade PBR Carved Travertine Lady Justice Sculpture */}
        <img
          src="/art/lady-justice-statue.webp"
          alt="Carved limestone classical sculpture of Lady Justice draped in Old Bordeaux wool cloak"
          loading="eager"
          decoding="async"
          draggable={false}
          className="relative z-20 w-full h-full object-contain drop-shadow-[14px_20px_22px_rgba(42,20,21,0.22)]"
        />

        {/* LAYER 3: Pure GPU-Composited Cloak Micro-Breeze Layer Masked Strictly to the Old Bordeaux Cloak */}
        <img
          ref={cloakRef}
          src="/art/lady-justice-cloak.webp"
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="async"
          draggable={false}
          style={{ transformOrigin: "50% 24%" }}
          className="absolute inset-0 z-[25] w-full h-full object-contain opacity-95 will-change-transform"
        />

        {/* LAYER 4: Touch- & Click-Sensitive Physically Articulated Antique Brass Crossbar + Pans */}
        <div
          ref={beamRef}
          onPointerDown={handleBeamPointerDown}
          title="Click or tap either side of the scale to tip the balance"
          className="absolute z-30 pointer-events-auto cursor-pointer touch-manipulation will-change-transform"
          style={{
            left: `${beamLeftPct}%`,
            top: `${beamTopPct}%`,
            width: `${BEAM_WIDTH_PCT}%`,
            height: `${BEAM_HEIGHT_PCT}%`,
            transformOrigin: `${BEAM_PIVOT_X * 100}% ${BEAM_PIVOT_Y * 100}%`,
          }}
        >
          {/* Left Suspended Hammered-Brass Weighing Pan (Click/Tap tips cleanly LEFT!) */}
          <div
            ref={leftPanRef}
            onPointerDown={(e) => {
              e.stopPropagation();
              applyScaleTap(-1);
            }}
            aria-label="Tip weighing scale left"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                applyScaleTap(-1);
              }
            }}
            className="absolute z-10 pointer-events-auto cursor-pointer will-change-transform focus:outline-none"
            style={{
              left: `${LEFT_EYELET_X * 100}%`,
              top: `${LEFT_EYELET_Y * 100}%`,
              width: `${PAN_WIDTH_OF_BEAM_PCT}%`,
              transformOrigin: "0 0",
            }}
          >
            <img
              src="/art/brass-scale-pan.webp"
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              style={{ transform: `translate(-${PAN_RING_X}%, -${PAN_RING_Y}%)` }}
              className="w-full h-auto block drop-shadow-[4px_8px_8px_rgba(42,20,21,0.24)] transition-transform duration-150 active:scale-[0.985]"
            />
          </div>

          {/* Right Suspended Hammered-Brass Weighing Pan (Click/Tap tips cleanly RIGHT!) */}
          <div
            ref={rightPanRef}
            onPointerDown={(e) => {
              e.stopPropagation();
              applyScaleTap(1);
            }}
            aria-label="Tip weighing scale right"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                applyScaleTap(1);
              }
            }}
            className="absolute z-10 pointer-events-auto cursor-pointer will-change-transform focus:outline-none"
            style={{
              left: `${RIGHT_EYELET_X * 100}%`,
              top: `${RIGHT_EYELET_Y * 100}%`,
              width: `${PAN_WIDTH_OF_BEAM_PCT}%`,
              transformOrigin: "0 0",
            }}
          >
            <img
              src="/art/brass-scale-pan.webp"
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              style={{ transform: `translate(-${100 - PAN_RING_X}%, -${PAN_RING_Y}%) scaleX(-1)` }}
              className="w-full h-auto block drop-shadow-[4px_8px_8px_rgba(42,20,21,0.24)] transition-transform duration-150 active:scale-[0.985]"
            />
          </div>

          {/* Antique Cast-Brass Crossbar (Layered cleanly in front of chain top rings) */}
          <img
            src="/art/brass-scale-beam.webp"
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
            className="relative z-20 w-full h-full object-contain drop-shadow-[4px_7px_9px_rgba(42,20,21,0.26)]"
          />
        </div>
      </div>
    </div>
  );
}
