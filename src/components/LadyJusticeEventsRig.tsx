import { useEffect, useRef, useState } from "react";
import {
  CLOTH_CANVAS_H,
  CLOTH_CANVAS_W,
  CLOTH_CANVAS_X,
  CLOTH_CANVAS_Y,
  ELBOW_OPEN,
  RIBBON_SAMPLES,
  SHOULDER_OPEN,
  STATUE_H,
  STATUE_W,
  computeArmKinematics,
  computeClothRibbon,
  type Vec2,
} from "../utils/blindfoldClothRig";
import { decodeImageUrl } from "../utils/imagePreloader";
import {
  computeMotionBlurPx,
  createInitialScaleState,
  stepScalePhysics,
  type ScalePhysicsState,
} from "../utils/springPhysics";

/**
 * Exact normalized coordinates measured directly from `lady-justice-torso-bare.webp` (900x1200)
 * and existing PBR brass scale assets (`brass-scale-beam.webp`, `brass-scale-pan.webp`):
 * - Lower left-hand bronze clasp loop: (60.2%, 64.8%)
 * - Brass crossbar pivot ring: (49.96%, 14.97%), left eyelet (8.88%, 80.21%), right eyelet (90.98%, 80.18%)
 * - Hammered brass pan top ring: (49.83%, 5.45%)
 */
const HAND_ANCHOR_X_PCT = 60.2;
const HAND_ANCHOR_Y_PCT = 64.8;

const BEAM_WIDTH_PCT = 35.5;
const BEAM_ASPECT = 1204 / 317;
const STATUE_ASPECT = STATUE_W / STATUE_H;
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

/** Permanent equilibrium angle (deg) once eyes are unveiled: left pan tilts decisively toward Events! */
const EVENTS_BIASED_TILT_DEG = -14.5;

const TORSO_BARE_URL = "/art/lady-justice-torso-bare.webp";
const LAUREL_TUCK_URL = "/art/lady-justice-laurel-tuck.webp";
const UPPER_ARM_URL = "/art/lady-justice-upper-arm.webp";
const FOREARM_HAND_URL = "/art/lady-justice-forearm-hand.webp";
const SLEEVE_CUFF_URL = "/art/lady-justice-sleeve-cuff.webp";
const CLOTH_CLOSED_UV_URL = "/art/blindfold-cloth-closed-uv.webp";
const CLOTH_OPEN_UV_URL = "/art/blindfold-cloth-open-uv.webp";
const HEAD_MASK_URL = "/art/lady-justice-head-mask.webp";

export const EVENTS_RIG_PREWARM_URLS = [
  TORSO_BARE_URL,
  CLOTH_CLOSED_UV_URL,
  CLOTH_OPEN_UV_URL,
  HEAD_MASK_URL,
  LAUREL_TUCK_URL,
  UPPER_ARM_URL,
  FOREARM_HAND_URL,
  SLEEVE_CUFF_URL,
] as const;

const SHOULDER_ORIGIN_X_PCT = (SHOULDER_OPEN.x / STATUE_W) * 100;
const SHOULDER_ORIGIN_Y_PCT = (SHOULDER_OPEN.y / STATUE_H) * 100;
const ELBOW_ORIGIN_X_PCT = (ELBOW_OPEN.x / STATUE_W) * 100;
const ELBOW_ORIGIN_Y_PCT = (ELBOW_OPEN.y / STATUE_H) * 100;

const CLOTH_LEFT_PCT = (CLOTH_CANVAS_X / STATUE_W) * 100;
const CLOTH_TOP_PCT = (CLOTH_CANVAS_Y / STATUE_H) * 100;
const CLOTH_WIDTH_PCT = (CLOTH_CANVAS_W / STATUE_W) * 100;
const CLOTH_HEIGHT_PCT = (CLOTH_CANVAS_H / STATUE_H) * 100;

const UV_W = 320;
const UV_H = 96;
const CANVAS_DPR = 2;

/**
 * Draws a seam-free textured triangle on a 2D canvas by gently expanding the triangle clip
 * 0.7px outward from its centroid (eliminates sub-pixel diagonal anti-aliasing seams between adjacent quads)
 * while the caller clips the entire cloth strip once cleanly to its smooth Bezier outer silhouette.
 */
function drawTexturedTriangle(
  ctx: CanvasRenderingContext2D,
  img: HTMLCanvasElement,
  sx0: number,
  sy0: number,
  sx1: number,
  sy1: number,
  sx2: number,
  sy2: number,
  dx0: number,
  dy0: number,
  dx1: number,
  dy1: number,
  dx2: number,
  dy2: number
) {
  const denom = (sx0 - sx2) * (sy1 - sy2) - (sx1 - sx2) * (sy0 - sy2);
  if (Math.abs(denom) < 1e-4) return;

  const m11 = ((dx0 - dx2) * (sy1 - sy2) - (dx1 - dx2) * (sy0 - sy2)) / denom;
  const m12 = ((dx1 - dx2) * (sx0 - sx2) - (dx0 - dx2) * (sx1 - sx2)) / denom;
  const m21 = ((dy0 - dy2) * (sy1 - sy2) - (dy1 - dy2) * (sy0 - sy2)) / denom;
  const m22 = ((dy1 - dy2) * (sx0 - sx2) - (dy0 - dy2) * (sx1 - sx2)) / denom;
  const dx = dx2 - m11 * sx2 - m12 * sy2;
  const dy = dy2 - m21 * sx2 - m22 * sy2;

  const cx = (dx0 + dx1 + dx2) / 3;
  const cy = (dy0 + dy1 + dy2) / 3;
  const pad = 0.75;
  const expand = (px: number, py: number): [number, number] => {
    const vx = px - cx;
    const vy = py - cy;
    const len = Math.hypot(vx, vy) || 1;
    return [px + (vx / len) * pad, py + (vy / len) * pad];
  };
  const [ex0, ey0] = expand(dx0, dy0);
  const [ex1, ey1] = expand(dx1, dy1);
  const [ex2, ey2] = expand(dx2, dy2);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(ex0, ey0);
  ctx.lineTo(ex1, ey1);
  ctx.lineTo(ex2, ey2);
  ctx.closePath();
  ctx.clip();
  ctx.transform(m11, m21, m12, m22, dx, dy);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

interface ClothCanvasBuffers {
  texCanvas: HTMLCanvasElement;
  texCtx: CanvasRenderingContext2D;
  shadowCanvas: HTMLCanvasElement;
  shadowCtx: CanvasRenderingContext2D;
  closedImg: HTMLImageElement | null;
  openImg: HTMLImageElement | null;
  headMaskImg: HTMLImageElement | null;
  lastBlendWeight: number;
}

/** Smooth easeInOutCubic curve for organic physical marble hand & blindfold lift */
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

interface LadyJusticeEventsRigProps {
  /** Incremented when user clicks Replay to re-run the physical 60fps blindfold lift */
  replayCount: number;
  /** Fired once when the rising blindfold clears her eyes (72% progress) */
  onRayRelease: () => void;
  /** True once eyes have opened and scales should hold permanent bias toward the Events side */
  isUnveiled: boolean;
  className?: string;
}

/**
 * True 60+ FPS Physical Cloth & 2-Bone Articulated Marble Lady Justice Unveiling Rig:
 * 1. 100% STATIC blindfold-free bare-forehead travertine statue (`lady-justice-torso-bare.webp`)
 *    — her head, forehead, wavy hair, laurel wreath, and both open marble eyes NEVER move a single pixel!
 * 2. SINGLE physical woven-linen blindfold strap rendered live on a Retina 320x270 `<canvas>` via
 *    continuous parametric UV mesh (`computeClothRibbon`) with real-time face-clipped cast shadow —
 *    physically sliding and gathering UP off her eyes onto her bare forehead (never fading or duplicating!).
 * 3. Static back-hair & bronze laurel tuck layer (`lady-justice-laurel-tuck.webp`) so the right cloth
 *    tail cleanly tucks behind her hair & laurel leaves at every angle.
 * 4. True 2-bone forward-kinematics marble right arm (`lady-justice-upper-arm.webp` pivoting inside her
 *    hollow tunic sleeve + `lady-justice-forearm-hand.webp` riding her elbow) keeping her pinching
 *    fingertips locked 1:1 to the rising front corner of the blindfold from 0% to 100%.
 * 5. Real-time coupled damped spring-pendulum PBR antique brass scales (`stepScalePhysics`) permanently
 *    biased toward the Events side (-14.5°) once unveiled, continuously moving & touch-interactive.
 */
export function LadyJusticeEventsRig({
  replayCount,
  onRayRelease,
  isUnveiled,
  className = "",
}: LadyJusticeEventsRigProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const clothCanvasRef = useRef<HTMLCanvasElement>(null);
  const upperArmRef = useRef<HTMLImageElement>(null);
  const forearmRef = useRef<HTMLImageElement>(null);
  const clothBuffersRef = useRef<ClothCanvasBuffers | null>(null);
  const latestProgressRef = useRef(0);
  const onRayReleaseRef = useRef(onRayRelease);
  onRayReleaseRef.current = onRayRelease;
  const [rigReady, setRigReady] = useState(false);

  const beamRef = useRef<HTMLDivElement>(null);
  const beamShadowRef = useRef<HTMLDivElement>(null);
  const leftPanRef = useRef<HTMLDivElement>(null);
  const rightPanRef = useRef<HTMLDivElement>(null);
  const leftPanShadowRef = useRef<HTMLDivElement>(null);
  const rightPanShadowRef = useRef<HTMLDivElement>(null);

  const isUnveiledRef = useRef(isUnveiled);
  const prevUnveiledRef = useRef(isUnveiled);

  const userTorqueRef = useRef<{
    impulse: number;
    leftPanKick: number;
    rightPanKick: number;
    bias: number;
  }>({
    impulse: 0,
    leftPanKick: 0,
    rightPanKick: 0,
    bias: 0,
  });

  // Helper: draw the live pure woven-linen blindfold strap + soft face-clipped cast shadow at progress p
  const drawBlindfoldAtProgress = (progress: number) => {
    const canvas = clothCanvasRef.current;
    const buf = clothBuffersRef.current;
    if (!canvas || !buf || !buf.closedImg) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const arm = computeArmKinematics(progress);
    const mesh = computeClothRibbon(progress, arm);

    // Apply exact 2-bone arm transforms directly to GPU DOM layers (zero React re-renders!)
    if (upperArmRef.current) {
      upperArmRef.current.style.transform = `translate3d(${arm.upperTxPct.toFixed(
        3
      )}%, ${arm.upperTyPct.toFixed(3)}%, 0) rotate(${arm.upperRotDeg.toFixed(3)}deg)`;
    }
    if (forearmRef.current) {
      forearmRef.current.style.transform = `translate3d(${arm.foreTxPct.toFixed(
        3
      )}%, ${arm.foreTyPct.toFixed(3)}%, 0) rotate(${arm.foreRotDeg.toFixed(3)}deg)`;
    }

    // Update reusable 320x96 blended carved-linen UV texture only when blend shifts noticeably
    if (Math.abs(buf.lastBlendWeight - mesh.openTextureWeight) > 0.005 || buf.lastBlendWeight < 0) {
      const tctx = buf.texCtx;
      tctx.clearRect(0, 0, UV_W, UV_H);
      tctx.globalAlpha = 1;
      tctx.drawImage(buf.closedImg, 0, 0, UV_W, UV_H);
      if (buf.openImg && mesh.openTextureWeight > 0.005) {
        tctx.globalAlpha = mesh.openTextureWeight;
        tctx.drawImage(buf.openImg, 0, 0, UV_W, UV_H);
        tctx.globalAlpha = 1;
      }
      // Subtle sculpted bottom-hem bevel ambient occlusion (bottom 15% of woven band)
      const bevel = tctx.createLinearGradient(0, UV_H * 0.84, 0, UV_H);
      bevel.addColorStop(0, "rgba(38, 22, 14, 0)");
      bevel.addColorStop(1, "rgba(38, 22, 14, 0.22)");
      tctx.fillStyle = bevel;
      tctx.fillRect(0, UV_H * 0.84, UV_W, UV_H * 0.16);
      buf.lastBlendWeight = mesh.openTextureWeight;
    }

    // Clear main Retina 640x540 cloth canvas
    ctx.setTransform(CANVAS_DPR, 0, 0, CANVAS_DPR, 0, 0);
    ctx.clearRect(0, 0, CLOTH_CANVAS_W, CLOTH_CANVAS_H);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const toLocal = (pt: Vec2): Vec2 => ({
      x: pt.x - CLOTH_CANVAS_X,
      y: pt.y - CLOTH_CANVAS_Y,
    });
    const topL = mesh.top.map(toLocal);
    const botL = mesh.bot.map(toLocal);

    // 1) REAL-TIME SOFT CAST SHADOW DIRECTLY UNDER RISING LOWER HEM (strictly clipped to head silhouette!)
    const sctx = buf.shadowCtx;
    sctx.globalCompositeOperation = "source-over";
    sctx.clearRect(0, 0, CLOTH_CANVAS_W, CLOTH_CANVAS_H);
    sctx.lineCap = "round";
    sctx.lineJoin = "round";
    const strokeShadowBand = (offsetY: number, width: number, alpha: number) => {
      sctx.beginPath();
      for (let i = 0; i < RIBBON_SAMPLES; i++) {
        const pt = botL[i];
        if (i === 0) sctx.moveTo(pt.x, pt.y + offsetY);
        else sctx.lineTo(pt.x, pt.y + offsetY);
      }
      sctx.strokeStyle = `rgba(38, 20, 14, ${alpha})`;
      sctx.lineWidth = width;
      sctx.stroke();
    };
    strokeShadowBand(4.8, 14, 0.1);
    strokeShadowBand(3.6, 8.5, 0.14);
    strokeShadowBand(2.2, 4.5, 0.16);

    if (buf.headMaskImg) {
      sctx.globalCompositeOperation = "destination-in";
      sctx.drawImage(buf.headMaskImg, 0, 0, CLOTH_CANVAS_W, CLOTH_CANVAS_H);
      sctx.globalCompositeOperation = "source-over";
    }
    ctx.drawImage(buf.shadowCanvas, 0, 0, CLOTH_CANVAS_W, CLOTH_CANVAS_H);

    // 2) SUBTLE SHADED FAR-LEFT TEMPLE UNDERSIDE WRAP (connects raised pinch cleanly to far brow!)
    if (mesh.templeWrapAlpha > 0.01) {
      const [q0, q1, q2, q3] = mesh.templeWrapQuad.map(toLocal);
      ctx.save();
      ctx.globalAlpha = mesh.templeWrapAlpha;
      const grad = ctx.createLinearGradient(q0.x, q0.y, q3.x, q3.y);
      grad.addColorStop(0, "rgb(176, 150, 120)");
      grad.addColorStop(1, "rgb(122, 102, 80)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(q0.x, q0.y);
      ctx.lineTo(q1.x, q1.y);
      ctx.lineTo(q2.x, q2.y);
      ctx.lineTo(q3.x, q3.y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 3) PURE CARVED-LINEN BLINDFOLD RIBBON (smooth outer silhouette clip + seam-free UV quads!)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(topL[0].x, topL[0].y);
    for (let i = 1; i < RIBBON_SAMPLES; i++) {
      ctx.lineTo(topL[i].x, topL[i].y);
    }
    for (let i = RIBBON_SAMPLES - 1; i >= 0; i--) {
      ctx.lineTo(botL[i].x, botL[i].y);
    }
    ctx.closePath();
    ctx.clip();

    for (let i = 0; i < RIBBON_SAMPLES - 1; i++) {
      const u0 = i / (RIBBON_SAMPLES - 1);
      const u1 = (i + 1) / (RIBBON_SAMPLES - 1);
      const sx0 = u0 * (UV_W - 1);
      const sx1 = u1 * (UV_W - 1);

      const t0 = topL[i];
      const t1 = topL[i + 1];
      const b1 = botL[i + 1];
      const b0 = botL[i];

      drawTexturedTriangle(
        ctx,
        buf.texCanvas,
        sx0,
        0,
        sx1,
        0,
        sx1,
        UV_H - 1,
        t0.x,
        t0.y,
        t1.x,
        t1.y,
        b1.x,
        b1.y
      );
      drawTexturedTriangle(
        ctx,
        buf.texCanvas,
        sx0,
        0,
        sx1,
        UV_H - 1,
        sx0,
        UV_H - 1,
        t0.x,
        t0.y,
        b1.x,
        b1.y,
        b0.x,
        b0.y
      );
    }
    ctx.restore();
  };

  // Preload & decode ALL statue + woven-linen blindfold textures BEFORE revealing statue
  // so cold deployed loads NEVER flash a bare unveiled face before the blindfold appears!
  useEffect(() => {
    const texCanvas = document.createElement("canvas");
    texCanvas.width = UV_W;
    texCanvas.height = UV_H;
    const texCtx = texCanvas.getContext("2d");

    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = CLOTH_CANVAS_W;
    shadowCanvas.height = CLOTH_CANVAS_H;
    const shadowCtx = shadowCanvas.getContext("2d");

    if (!texCtx || !shadowCtx) {
      setRigReady(true);
      return;
    }

    const buffers: ClothCanvasBuffers = {
      texCanvas,
      texCtx,
      shadowCanvas,
      shadowCtx,
      closedImg: null,
      openImg: null,
      headMaskImg: null,
      lastBlendWeight: -1,
    };
    clothBuffersRef.current = buffers;

    let cancelled = false;
    let revealed = false;
    const markReady = () => {
      if (cancelled || revealed) return;
      revealed = true;
      buffers.lastBlendWeight = -1;
      drawBlindfoldAtProgress(latestProgressRef.current);
      setRigReady(true);
    };

    // Safety fallback so slow connections never stay hidden forever
    const fallbackTimer = window.setTimeout(markReady, 1800);

    Promise.all([
      decodeImageUrl(CLOTH_CLOSED_UV_URL),
      decodeImageUrl(CLOTH_OPEN_UV_URL),
      decodeImageUrl(HEAD_MASK_URL),
      decodeImageUrl(TORSO_BARE_URL),
      decodeImageUrl(LAUREL_TUCK_URL),
      decodeImageUrl(UPPER_ARM_URL),
      decodeImageUrl(FOREARM_HAND_URL),
      decodeImageUrl(SLEEVE_CUFF_URL),
    ]).then(([closedImg, openImg, headMaskImg]) => {
      if (cancelled) return;
      window.clearTimeout(fallbackTimer);
      buffers.closedImg = closedImg;
      buffers.openImg = openImg;
      buffers.headMaskImg = headMaskImg;
      markReady();
    });

    return () => {
      cancelled = true;
      window.clearTimeout(fallbackTimer);
      clothBuffersRef.current = null;
    };
  }, []);

  // Self-contained 60+ FPS blindfold lift & 2-bone arm rAF loop (starts ONLY once rigReady === true!)
  useEffect(() => {
    if (!rigReady) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      latestProgressRef.current = 1;
      drawBlindfoldAtProgress(1);
      onRayReleaseRef.current();
      return;
    }

    latestProgressRef.current = 0;
    drawBlindfoldAtProgress(0);

    let rafId = 0;
    const holdMs = 460;
    const liftDurationMs = 1350;
    const rayTriggerRatio = 0.72;
    const startTs = performance.now();
    let released = false;

    const step = (now: number) => {
      const elapsed = now - startTs;
      if (elapsed < holdMs) {
        rafId = window.requestAnimationFrame(step);
        return;
      }
      const raw = Math.min(1, (elapsed - holdMs) / liftDurationMs);
      const eased = easeInOutCubic(raw);
      latestProgressRef.current = eased;
      drawBlindfoldAtProgress(eased);

      if (!released && raw >= rayTriggerRatio) {
        released = true;
        onRayReleaseRef.current();
      }

      if (raw < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [replayCount, rigReady]);

  // Trigger an organic leftward drop impulse the exact moment her blindfold finishes lifting!
  useEffect(() => {
    isUnveiledRef.current = isUnveiled;
    if (isUnveiled && !prevUnveiledRef.current) {
      userTorqueRef.current.impulse -= 36;
      userTorqueRef.current.leftPanKick -= 22;
      userTorqueRef.current.rightPanKick += 16;
    } else if (!isUnveiled && prevUnveiledRef.current) {
      userTorqueRef.current.impulse += 26;
      userTorqueRef.current.bias = 0;
    }
    prevUnveiledRef.current = isUnveiled;
  }, [isUnveiled]);

  const applyScaleTap = (sideNorm: number) => {
    const dir = sideNorm === 0 ? 1 : Math.sign(sideNorm);
    const strength = Math.max(0.55, Math.min(1, Math.abs(sideNorm)));
    userTorqueRef.current.impulse += dir * strength * 76;
    userTorqueRef.current.bias = Math.max(
      -10,
      Math.min(22, userTorqueRef.current.bias * 0.4 + dir * strength * 17)
    );
    if (dir < 0) {
      userTorqueRef.current.leftPanKick -= 44 * strength;
      userTorqueRef.current.rightPanKick += 22 * strength;
    } else {
      userTorqueRef.current.rightPanKick += 48 * strength;
      userTorqueRef.current.leftPanKick -= 24 * strength;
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
    if (prefersReduced) {
      const staticAngle = isUnveiledRef.current ? EVENTS_BIASED_TILT_DEG : 0;
      if (beamRef.current) beamRef.current.style.transform = `rotate(${staticAngle}deg)`;
      if (leftPanRef.current) leftPanRef.current.style.transform = `rotate(${-staticAngle}deg)`;
      if (rightPanRef.current) rightPanRef.current.style.transform = `rotate(${-staticAngle}deg)`;
      return;
    }

    const rootEl = rootRef.current;
    let rafId = 0;
    let isVisible = false;
    let lastTs = performance.now();
    let lastScrollY = window.scrollY;
    let physics: ScalePhysicsState = createInitialScaleState();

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

      // User's interactive nudge decays smoothly so the scale ALWAYS returns tilted toward Events!
      userTorqueRef.current.bias *= Math.exp(-1.18 * dt);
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

      const ambientWave =
        Math.sin(now * 0.00105) * 1.15 + Math.sin(now * 0.00048) * 0.62;
      const baseEquilibrium = isUnveiledRef.current ? EVENTS_BIASED_TILT_DEG : 0;
      const targetAngle = baseEquilibrium + userTorqueRef.current.bias + ambientWave;

      const clampedVel = Math.max(-1800, Math.min(1800, dy * 55));
      const totalImpulse = clampedVel * 0.0065 + clickImpulse;

      physics = stepScalePhysics(physics, targetAngle, totalImpulse, dt);

      const beamAngle = physics.beamAngle;
      const leftLocalAngle = -beamAngle + physics.leftPanAngle;
      const rightLocalAngle = -beamAngle + physics.rightPanAngle;

      const beamSpecular = 1 + Math.max(-0.07, Math.min(0.08, -beamAngle * 0.0045));
      const leftSpecular = 1 + Math.max(-0.06, Math.min(0.07, -physics.leftPanAngle * 0.005));
      const rightSpecular = 1 + Math.max(-0.06, Math.min(0.07, physics.rightPanAngle * 0.005));

      const beamBlur = computeMotionBlurPx(physics.beamVel, 0.85);
      const leftBlur = computeMotionBlurPx(physics.leftPanVel + physics.beamVel * 0.6, 1.0);
      const rightBlur = computeMotionBlurPx(physics.rightPanVel + physics.beamVel * 0.6, 1.0);

      const shadowShiftX = 8 + beamAngle * 0.28;
      const shadowShiftY = 12 + Math.abs(beamAngle) * 0.14;

      if (beamRef.current) {
        beamRef.current.style.transform = `rotate(${beamAngle.toFixed(3)}deg)`;
        beamRef.current.style.filter =
          beamBlur > 0.08
            ? `brightness(${beamSpecular.toFixed(3)}) blur(${beamBlur.toFixed(2)}px)`
            : `brightness(${beamSpecular.toFixed(3)})`;
      }
      if (beamShadowRef.current) {
        beamShadowRef.current.style.transform = `translate3d(${shadowShiftX.toFixed(
          2
        )}px, ${shadowShiftY.toFixed(2)}px, 0) rotate(${beamAngle.toFixed(3)}deg)`;
      }
      if (leftPanRef.current) {
        leftPanRef.current.style.transform = `rotate(${leftLocalAngle.toFixed(3)}deg)`;
        leftPanRef.current.style.filter =
          leftBlur > 0.08
            ? `brightness(${leftSpecular.toFixed(3)}) blur(${leftBlur.toFixed(2)}px)`
            : `brightness(${leftSpecular.toFixed(3)})`;
      }
      if (rightPanRef.current) {
        rightPanRef.current.style.transform = `rotate(${rightLocalAngle.toFixed(3)}deg)`;
        rightPanRef.current.style.filter =
          rightBlur > 0.08
            ? `brightness(${rightSpecular.toFixed(3)}) blur(${rightBlur.toFixed(2)}px)`
            : `brightness(${rightSpecular.toFixed(3)})`;
      }
      if (leftPanShadowRef.current) {
        leftPanShadowRef.current.style.transform = `rotate(${leftLocalAngle.toFixed(3)}deg)`;
      }
      if (rightPanShadowRef.current) {
        rightPanShadowRef.current.style.transform = `rotate(${rightLocalAngle.toFixed(3)}deg)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId === 0 && isVisible) {
        lastTs = performance.now();
        lastScrollY = window.scrollY;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const io =
      typeof IntersectionObserver !== "undefined" && rootEl
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries[0]?.isIntersecting ?? false;
              if (isVisible) startLoop();
              else if (rafId !== 0) {
                window.cancelAnimationFrame(rafId);
                rafId = 0;
              }
            },
            { rootMargin: "180px 0px" }
          )
        : null;

    if (io && rootEl) io.observe(rootEl);
    else {
      isVisible = true;
      startLoop();
    }

    return () => {
      io?.disconnect();
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const beamLeftPct = HAND_ANCHOR_X_PCT - BEAM_WIDTH_PCT * BEAM_PIVOT_X;
  const beamTopPct = HAND_ANCHOR_Y_PCT - BEAM_HEIGHT_PCT * BEAM_PIVOT_Y;

  // Initial 2-bone closed resting pose (subsequent 60fps updates mutate DOM refs directly!)
  const initialArm = computeArmKinematics(0);

  return (
    <div
      ref={rootRef}
      className={`relative select-none overflow-visible ${className}`}
      style={{
        aspectRatio: `${STATUE_W} / ${STATUE_H}`,
        opacity: rigReady ? 1 : 0,
        transform: rigReady ? "translate3d(0, 0, 0)" : "translate3d(0, 10px, 0)",
        transition:
          "opacity 420ms cubic-bezier(0.22, 1, 0.36, 1), transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      {/* Unified Statue Silhouette Wrapper: single clean drop-shadow around outer contour */}
      <div className="pointer-events-none relative z-10 w-full h-full drop-shadow-[-10px_16px_22px_rgba(42,20,21,0.18)]">
        {/* LAYER 1: 100% STATIC Bare-Forehead Travertine Sculpture & Open Marble Eyes (NEVER moves!) */}
        <img
          src={TORSO_BARE_URL}
          alt="Carved travertine sculpture of Lady Justice lifting her blindfold onto her forehead"
          loading="eager"
          fetchPriority="high"
          decoding="async"
          draggable={false}
          className="relative z-10 w-full h-full object-contain object-bottom"
        />

        {/* LAYER 2: Live 60+ FPS Single Physical Woven-Linen Blindfold Strap + Cast Shadow */}
        <canvas
          ref={clothCanvasRef}
          width={CLOTH_CANVAS_W * CANVAS_DPR}
          height={CLOTH_CANVAS_H * CANVAS_DPR}
          aria-hidden="true"
          style={{
            left: `${CLOTH_LEFT_PCT}%`,
            top: `${CLOTH_TOP_PCT}%`,
            width: `${CLOTH_WIDTH_PCT}%`,
            height: `${CLOTH_HEIGHT_PCT}%`,
          }}
          className="absolute z-[15] pointer-events-none"
        />

        {/* LAYER 3: Static Back Hair & Bronze Laurel Leaves (cloth right tail tucks cleanly behind hair!) */}
        <img
          src={LAUREL_TUCK_URL}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="async"
          draggable={false}
          className="absolute inset-0 z-[16] w-full h-full object-contain object-bottom"
        />

        {/* LAYER 4: Upper Marble Arm Pivoting Cleanly Inside Hollow Tunic Sleeve */}
        <img
          ref={upperArmRef}
          src={UPPER_ARM_URL}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="async"
          draggable={false}
          style={{
            transformOrigin: `${SHOULDER_ORIGIN_X_PCT.toFixed(4)}% ${SHOULDER_ORIGIN_Y_PCT.toFixed(4)}%`,
            transform: `translate3d(${initialArm.upperTxPct.toFixed(3)}%, ${initialArm.upperTyPct.toFixed(3)}%, 0) rotate(${initialArm.upperRotDeg.toFixed(3)}deg)`,
          }}
          className="absolute inset-0 z-[18] w-full h-full object-contain object-bottom will-change-transform"
        />

        {/* LAYER 5: Marble Forearm + Pinching Hand Locked 1:1 to Rising Blindfold Edge */}
        <img
          ref={forearmRef}
          src={FOREARM_HAND_URL}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="async"
          draggable={false}
          style={{
            transformOrigin: `${ELBOW_ORIGIN_X_PCT.toFixed(4)}% ${ELBOW_ORIGIN_Y_PCT.toFixed(4)}%`,
            transform: `translate3d(${initialArm.foreTxPct.toFixed(3)}%, ${initialArm.foreTyPct.toFixed(3)}%, 0) rotate(${initialArm.foreRotDeg.toFixed(3)}deg)`,
          }}
          className="absolute inset-0 z-[19] w-full h-full object-contain object-bottom will-change-transform"
        />

        {/* LAYER 6: Static Front Tunic Sleeve Lip Overlapping Bicep Entry (0% Gap at Every Angle!) */}
        <img
          src={SLEEVE_CUFF_URL}
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="async"
          draggable={false}
          className="absolute inset-0 z-[21] w-full h-full object-contain object-bottom"
        />
      </div>

      {/* LAYER 7: Cast Shadow of Articulated Brass Scales onto Old Bordeaux Wool Cloak */}
      <div
        ref={beamShadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute z-[24] opacity-[0.26] blur-[4px] will-change-transform"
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
          loading="eager"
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
            loading="eager"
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
            loading="eager"
            decoding="async"
            className="w-full h-auto block brightness-0"
            style={{
              transform: `translate(-${100 - PAN_RING_X}%, -${PAN_RING_Y}%) scaleX(-1)`,
            }}
            draggable={false}
          />
        </div>
      </div>

      {/* LAYER 8: Touch- & Click-Interactive Articulated Antique Brass Weighing Scales */}
      <div
        ref={beamRef}
        onPointerDown={handleBeamPointerDown}
        title="Tap either brass pan: her unveiled gaze always pulls the balance back toward our events"
        className="absolute z-30 pointer-events-auto cursor-pointer touch-manipulation will-change-transform"
        style={{
          left: `${beamLeftPct}%`,
          top: `${beamTopPct}%`,
          width: `${BEAM_WIDTH_PCT}%`,
          height: `${BEAM_HEIGHT_PCT}%`,
          transformOrigin: `${BEAM_PIVOT_X * 100}% ${BEAM_PIVOT_Y * 100}%`,
        }}
      >
        <div
          ref={leftPanRef}
          onPointerDown={(e) => {
            e.stopPropagation();
            applyScaleTap(-1);
          }}
          aria-label="Tip weighing scale toward events"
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
            loading="eager"
            decoding="async"
            draggable={false}
            style={{ transform: `translate(-${PAN_RING_X}%, -${PAN_RING_Y}%)` }}
            className="w-full h-auto block drop-shadow-[4px_8px_8px_rgba(24,8,9,0.34)] transition-transform duration-150 active:scale-[0.985]"
          />
        </div>

        <div
          ref={rightPanRef}
          onPointerDown={(e) => {
            e.stopPropagation();
            applyScaleTap(1);
          }}
          aria-label="Try tipping weighing scale back right"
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
            loading="eager"
            decoding="async"
            draggable={false}
            style={{
              transform: `translate(-${100 - PAN_RING_X}%, -${PAN_RING_Y}%) scaleX(-1)`,
            }}
            className="w-full h-auto block drop-shadow-[4px_8px_8px_rgba(24,8,9,0.34)] transition-transform duration-150 active:scale-[0.985]"
          />
        </div>

        <img
          src="/art/brass-scale-beam.webp"
          alt=""
          loading="eager"
          decoding="async"
          draggable={false}
          className="relative z-20 w-full h-full object-contain drop-shadow-[3px_6px_8px_rgba(24,8,9,0.34)]"
        />
      </div>
    </div>
  );
}
