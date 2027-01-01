import { useEffect, useRef } from "react";
import * as THREE from "three";
import { getGsap } from "../lib/gsapSetup";
import {
  MUNSOC_LETTER_PERCHES,
  computeLetterPerchPoint,
  computeSemicirclePoint,
  evaluateFlightArc,
  pickNextRandomLetterIndex,
  smoothstep01,
  type Point2D,
} from "../utils/doveFlight";
import {
  measureDocumentRect,
  toViewportRect,
  type CachedDocRect,
} from "../utils/scrollAnchors";
import { stepInertialScalar } from "../utils/springPhysics";

const DOVE_ASPECT = 923 / 741;

const DOVE_VERTEX_SHADER = /* glsl */ `
  attribute vec4 aWingParams;
  attribute float aTailWeight;

  uniform float uWingPhase;
  uniform float uWingAmp;
  uniform float uPerchFold;
  uniform float uNowSec;

  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float breathe = sin(uNowSec * 2.1) * 0.018 * uPerchFold;
    float activeFly = 1.0 - uPerchFold * 0.85;

    float nw = aWingParams.x;
    if (nw > 0.0005) {
      float lag = aWingParams.y * 0.92;
      float flyStroke = (0.5 - 0.5 * cos(uWingPhase - lag)) * uWingAmp;
      pos.x += nw * 0.14 * uPerchFold + nw * flyStroke * 0.06 * activeFly;
      pos.y += -nw * 0.29 * uPerchFold - nw * flyStroke * 0.34 * activeFly + nw * breathe;
      pos.z += nw * 0.12 * uPerchFold + nw * flyStroke * 0.30 * activeFly;
    }

    float fw = aWingParams.z;
    if (fw > 0.0005) {
      float lag = aWingParams.w * 0.85 + 0.18;
      float flyStroke = (0.5 - 0.5 * cos(uWingPhase - lag)) * uWingAmp;
      pos.x += -fw * 0.06 * uPerchFold - fw * flyStroke * 0.03 * activeFly;
      pos.y += -fw * 0.24 * uPerchFold - fw * flyStroke * 0.26 * activeFly + fw * breathe * 0.7;
      pos.z += -fw * 0.12 * uPerchFold - fw * flyStroke * 0.24 * activeFly;
    }

    float tw = aTailWeight;
    if (tw > 0.0005) {
      float trim = sin(uWingPhase - 0.75) * uWingAmp * (1.0 - uPerchFold * 0.75) + sin(uNowSec * 1.4) * 0.14 * uPerchFold;
      pos.y += tw * trim * 0.04;
      pos.z += tw * trim * 0.03;
    }

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const DOVE_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;

  varying vec2 vUv;

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    if (tex.a < 0.012) discard;
    gl_FragColor = vec4(tex.rgb, tex.a * uOpacity);
    #include <colorspace_fragment>
  }
`;

function smoothstepRange(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-6, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

type DoveMode = "semicircle" | "flying_to_letter" | "perched" | "returning_to_arc";

/**
 * Unified 60fps Three.js Photorealistic Theme-Matched Peace Dove Overlay:
 * 1. Scroll-responsive flight along the Contact Semicircular Diplomatic Horizon (`[data-dove-arc]`).
 * 2. When the Old Bordeaux Footer opens (`[data-dove-wordmark]` enters the viewport), the exact same
 *    dove swoops smoothly down into the footer, lands atop `MUNSOC`, folds its wings to perch calmly,
 *    and then randomly takes flight from letter to letter (`M`, `U`, `N`, `S`, `O`, `C`), turning
 *    naturally in 3D space so it always flies head-first!
 * 3. Scrolling back up seamlessly guides the dove back onto the semicircular horizon arc.
 */
export function DiplomaticDoveOverlay() {
  const canvasHostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        // Skip 4x MSAA full-viewport buffer on HiDPI screens where the alpha-feathered sprite is already anti-aliased
        antialias: dpr < 1.5,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    let vw = window.innerWidth || 1280;
    let vh = window.innerHeight || 760;
    renderer.setSize(vw, vh, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fovDeg = 34;
    const camZ = 14;
    const camera = new THREE.PerspectiveCamera(fovDeg, vw / vh, 0.1, 60);
    camera.position.set(0, 0, camZ);
    camera.lookAt(0, 0, 0);

    const visibleH = 2 * camZ * Math.tan((fovDeg * Math.PI) / 360);
    const getVisibleW = () => visibleH * camera.aspect;

    // Load spotless, edge-decontaminated, theme-graded WebP photorealistic dove cutout
    const texLoader = new THREE.TextureLoader();
    const doveTex = texLoader.load("/art/peace-dove-themed.webp");
    doveTex.colorSpace = THREE.SRGBColorSpace;
    doveTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // Unit-height 56x44 subdivided 3D feathered mesh with static GPU wing-weight attributes (0 CPU vertex loops!)
    const geo = new THREE.PlaneGeometry(DOVE_ASPECT, 1.0, 56, 44);
    const uvAttr = geo.attributes.uv as THREE.BufferAttribute;
    const vCount = uvAttr.count;

    const wingParams = new Float32Array(vCount * 4);
    const tailWeights = new Float32Array(vCount);

    for (let i = 0; i < vCount; i++) {
      const u = uvAttr.getX(i);
      const v = uvAttr.getY(i);

      const uSplit = 0.405 + (v - 0.65) * 0.14;

      // Near foreground wing
      const nearMaskX = 1 - smoothstepRange(uSplit - 0.035, uSplit + 0.02, u);
      const nearMaskY = smoothstepRange(0.35, 0.47, v);
      const nDist = Math.min(1, Math.hypot(Math.max(0, 0.44 - u) * 1.45, Math.max(0, v - 0.40) * 1.35));
      const nw = nearMaskX * nearMaskY * smoothstepRange(0.06, 0.88, nDist);

      // Far upper wing (strictly left of head/olive branch)
      const farMaskL = smoothstepRange(uSplit - 0.015, uSplit + 0.035, u);
      const farMaskR = 1 - smoothstepRange(0.64, 0.68, u);
      const farMaskY = smoothstepRange(0.47, 0.58, v);
      const fDist = Math.min(1, Math.hypot((u - 0.48) * 1.6, Math.max(0, v - 0.48) * 1.9));
      const fw = farMaskL * farMaskR * farMaskY * smoothstepRange(0.05, 0.85, fDist);

      // Fanned tail feathers
      const tMaskX = 1 - smoothstepRange(0.24, 0.33, u);
      const tMaskY = 1 - smoothstepRange(0.24, 0.34, v);
      const tDist = Math.min(1, Math.hypot(Math.max(0, 0.32 - u) * 3.1, Math.max(0, 0.25 - v) * 2.5));
      const tw = tMaskX * tMaskY * smoothstepRange(0.05, 0.9, tDist);

      const o = i * 4;
      wingParams[o] = nw;
      wingParams[o + 1] = nDist;
      wingParams[o + 2] = fw;
      wingParams[o + 3] = fDist;
      tailWeights[i] = tw;
    }

    geo.setAttribute("aWingParams", new THREE.BufferAttribute(wingParams, 4));
    geo.setAttribute("aTailWeight", new THREE.BufferAttribute(tailWeights, 1));

    const doveUniforms = {
      uMap: { value: doveTex },
      uWingPhase: { value: 0.4 },
      uWingAmp: { value: 0.55 },
      uPerchFold: { value: 0.0 },
      uNowSec: { value: 0.0 },
      uOpacity: { value: 0.0 },
    };

    const doveMat = new THREE.ShaderMaterial({
      uniforms: doveUniforms,
      vertexShader: DOVE_VERTEX_SHADER,
      fragmentShader: DOVE_FRAGMENT_SHADER,
      transparent: true,
      side: THREE.DoubleSide,
    });

    const doveMesh = new THREE.Mesh(geo, doveMat);
    const doveGroup = new THREE.Group();
    doveGroup.add(doveMesh);
    scene.add(doveGroup);

    const { ScrollTrigger } = getGsap();

    // Cached document-space anchor rects (recomputed ONLY on mount, resize, route change, or ScrollTrigger refresh!)
    let cachedArcEl: HTMLElement | null = null;
    let cachedWordEl: HTMLElement | null = null;
    let cachedShadowEl: HTMLElement | null = null;
    let cachedArcDoc: CachedDocRect | null = null;
    let cachedWordDoc: CachedDocRect | null = null;

    const refreshAnchors = () => {
      cachedArcEl = document.querySelector<HTMLElement>('[data-dove-arc="true"]');
      cachedWordEl = document.querySelector<HTMLElement>('[data-dove-wordmark="true"]');
      cachedShadowEl = document.getElementById("contact-dove-shadow");
      cachedArcDoc = cachedArcEl ? measureDocumentRect(cachedArcEl) : null;
      cachedWordDoc = cachedWordEl ? measureDocumentRect(cachedWordEl) : null;
    };

    const onResize = () => {
      vw = window.innerWidth || 1280;
      vh = window.innerHeight || 760;
      camera.aspect = vw / vh;
      camera.updateProjectionMatrix();
      renderer.setSize(vw, vh, false);
      refreshAnchors();
    };
    window.addEventListener("resize", onResize, { passive: true });
    ScrollTrigger.addEventListener("refresh", refreshAnchors);

    const pxToWorld = (pxX: number, pxY: number) => {
      const worldW = getVisibleW();
      return {
        wx: ((pxX / vw) - 0.5) * worldW,
        wy: (0.5 - pxY / vh) * visibleH,
      };
    };

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let lastTs = performance.now();
    let lastScrollY = window.scrollY;

    // Unified Flight State Machine
    let mode: DoveMode = "semicircle";
    let smoothArcProgress = 0.22;
    let currentX = vw * 0.5;
    let currentY = vh * 0.5;
    let currentFacing: 1 | -1 = 1;
    let smoothYawRad = 0; // 0 = facing right, Math.PI = facing left
    let smoothPitchRad = 0;
    let smoothBankRad = 0;
    let smoothAlpha = 0;
    let smoothFold = 0;
    let smoothWingAmp = 0.55;
    let wingPhase = 0.4;
    let smoothDovePxH = 124;

    // MUNSOC random letter-hopping state
    let currentLetterIdx = 0;
    let targetLetterIdx = 2; // Start graceful landing toward N / U / M
    let hopStart: Point2D = { x: vw * 0.5, y: vh * 0.4 };
    let hopElapsed = 0;
    let hopDuration = 1.25;
    let hopArcLift = 115;
    let perchTimer = 0;
    let perchDuration = 2.2;
    let hasInitializedPos = false;

    let awake = false;

    const getLiveAnchorRects = (scrollY: number) => {
      if ((cachedArcEl && !cachedArcEl.isConnected) || (cachedWordEl && !cachedWordEl.isConnected)) {
        refreshAnchors();
      } else if (!cachedArcDoc && !cachedWordDoc) {
        refreshAnchors();
      }
      return {
        arcRect: cachedArcDoc ? toViewportRect(cachedArcDoc, scrollY) : null,
        wordRect: cachedWordDoc ? toViewportRect(cachedWordDoc, scrollY) : null,
        shadowEl: cachedShadowEl,
      };
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const nowSec = now / 1000;

      const curScrollY = window.scrollY;
      const dyScroll = curScrollY - lastScrollY;
      lastScrollY = curScrollY;
      const scrollSpeed = Math.abs(dyScroll) / dt;

      // Keep active flight origins & perched position locked to document coordinates during scroll
      if (dyScroll !== 0) {
        hopStart.y -= dyScroll;
        if (mode === "perched") {
          currentY -= dyScroll;
        }
      }

      const { arcRect, wordRect, shadowEl } = getLiveAnchorRects(curScrollY);

      const arcNear = !!arcRect && arcRect.bottom > -180 && arcRect.top < vh + 240;
      const footerOpen = !!wordRect && wordRect.top < vh * 0.89 && wordRect.bottom > 40;
      const wordNear = !!wordRect && wordRect.bottom > -160 && wordRect.top < vh + 220;

      // Completely halt rAF loop (zero CPU & zero WebGL cost!) when user is above Contact & Footer
      if (!arcNear && !wordNear) {
        if (host.style.opacity !== "0") {
          host.style.opacity = "0";
        }
        hasInitializedPos = false;
        awake = false;
        rafId = 0;
        return;
      }

      if (host.style.opacity !== "1") {
        host.style.opacity = "1";
      }

      // Compute responsive dove pixel size across iPhone SE (375px) through Ultrawide (2560px+)
      const arcDoveH = arcRect ? Math.max(68, Math.min(160, arcRect.width * 0.205)) : 116;
      const footerDoveH = wordRect ? Math.max(48, Math.min(148, wordRect.height * 0.58)) : 104;
      const targetDoveH = footerOpen ? footerDoveH : arcDoveH;
      smoothDovePxH = stepInertialScalar(smoothDovePxH, targetDoveH, dt, 5.5);

      // Compute scroll-driven progress along Contact Semicircle (0 as it enters bottom -> 1 as it nears top)
      let rawArcProgress = 0.5;
      if (arcRect) {
        const enterY = vh * 0.96;
        const exitY = vh * 0.14;
        rawArcProgress = Math.max(0, Math.min(1, (enterY - arcRect.top) / Math.max(1, enterY - exitY)));
      }

      // Mode transitions triggered smoothly by scroll position
      if (footerOpen && wordRect) {
        if (mode === "semicircle" || mode === "returning_to_arc") {
          // Swoop smoothly from current semicircle position onto a random letter of MUNSOC!
          const firstIdx = Math.floor(Math.random() * MUNSOC_LETTER_PERCHES.length);
          targetLetterIdx = firstIdx;
          const landingPt = computeLetterPerchPoint(wordRect, targetLetterIdx, footerDoveH, 1);
          currentFacing = landingPt.x >= currentX ? 1 : -1;
          hopStart = {
            x: hasInitializedPos ? currentX : wordRect.left + wordRect.width * 0.25,
            y: hasInitializedPos ? currentY : Math.max(40, wordRect.top - 120),
          };
          const dist = Math.hypot(landingPt.x - hopStart.x, landingPt.y - hopStart.y);
          hopDuration = Math.max(0.95, Math.min(1.55, 0.72 + dist / 650));
          hopArcLift = Math.max(44, Math.min(155, vh * 0.2, dist * 0.26 + 44));
          hopElapsed = 0;
          mode = "flying_to_letter";
        }
      } else if (arcRect && arcNear) {
        if (mode === "perched" || mode === "flying_to_letter") {
          // User scrolled back UP out of footer -> take off gracefully back to semicircle!
          hopStart = { x: currentX, y: currentY };
          hopElapsed = 0;
          hopDuration = 0.9;
          hopArcLift = 85;
          mode = "returning_to_arc";
        }
      }

      let targetX = currentX;
      let targetY = currentY;
      let targetPitch = 0;
      let targetBank = 0;
      let targetWingAmp = 0.55;
      let targetFold = 0;
      let targetAlpha = 1;
      let shadowOpacity = 0;

      if (prefersReduced) {
        if (footerOpen && wordRect) {
          const p = computeLetterPerchPoint(wordRect, 4, footerDoveH, 1); // Perched calmly on UN globe 'O'
          targetX = p.x;
          targetY = p.y;
          currentFacing = 1;
          targetFold = 1;
          targetWingAmp = 0;
        } else if (arcRect) {
          const pt = computeSemicirclePoint(arcRect, rawArcProgress);
          targetX = pt.x;
          targetY = pt.y;
          targetPitch = -pt.tangentRad * 0.72;
          currentFacing = 1;
          shadowOpacity = 0.17;
          if (shadowEl) {
            shadowEl.setAttribute("cx", pt.shadowSvgX.toFixed(2));
            shadowEl.setAttribute("cy", pt.shadowSvgY.toFixed(2));
          }
        }
        currentX = targetX;
        currentY = targetY;
        smoothYawRad = 0;
        smoothPitchRad = targetPitch;
        smoothFold = targetFold;
        smoothAlpha = 1;
      } else if (mode === "semicircle" && arcRect) {
        // PHASE 1: Scroll-responsive gliding along the Semicircular Diplomatic Horizon
        const prevProgress = smoothArcProgress;
        smoothArcProgress = stepInertialScalar(smoothArcProgress, rawArcProgress, dt, 4.6);
        const progressDelta = smoothArcProgress - prevProgress;

        // Turn naturally if user intentionally scrolls backward, default forward left-to-right
        if (progressDelta > 0.0005) currentFacing = 1;
        else if (progressDelta < -0.0005) currentFacing = -1;

        const pt = computeSemicirclePoint(arcRect, smoothArcProgress);
        const hoverBob = Math.sin(nowSec * 2.2) * 4.5;
        targetX = pt.x;
        targetY = pt.y + hoverBob;
        currentX = hasInitializedPos ? stepInertialScalar(currentX, targetX, dt, 10) : targetX;
        currentY = hasInitializedPos ? stepInertialScalar(currentY, targetY, dt, 10) : targetY;
        hasInitializedPos = true;

        // Tangent banking along the semicircle
        targetPitch = -pt.tangentRad * 0.78 * currentFacing;
        targetBank = Math.sin(pt.angle) * 0.09;

        // Gentle soaring idle wingbeats that smoothly intensify when scrolling
        const scrollBeatBoost = Math.min(0.65, scrollSpeed / 1600);
        const isNearApex = Math.abs(pt.angle) < 0.28;
        targetWingAmp = (isNearApex ? 0.34 : 0.62) + scrollBeatBoost;
        targetFold = 0;

        // Soft emergence fade near very ends of semicircle
        const edgeFade = smoothstep01(Math.min(smoothArcProgress / 0.12, (1 - smoothArcProgress) / 0.12));
        targetAlpha = Math.max(0.18, edgeFade);
        shadowOpacity = 0.18 * targetAlpha * (1 - Math.abs(pt.angle) * 0.18);

        if (shadowEl) {
          shadowEl.setAttribute("cx", pt.shadowSvgX.toFixed(2));
          shadowEl.setAttribute("cy", pt.shadowSvgY.toFixed(2));
          shadowEl.setAttribute("rx", (32 * (1 - Math.abs(pt.angle) * 0.18)).toFixed(2));
        }
      } else if (mode === "flying_to_letter" && wordRect) {
        // PHASE 2 / 3B: Swooping from semicircle OR hopping randomly from letter to letter on MUNSOC!
        hopElapsed += dt;
        const u = Math.min(1, hopElapsed / Math.max(0.2, hopDuration));
        const liveEnd = computeLetterPerchPoint(wordRect, targetLetterIdx, footerDoveH, currentFacing);
        const arcPos = evaluateFlightArc(hopStart, liveEnd, u, hopArcLift);

        currentX = arcPos.x;
        currentY = arcPos.y;
        hasInitializedPos = true;

        if (Math.abs(arcPos.dx) > 1) {
          currentFacing = arcPos.dx >= 0 ? 1 : -1;
        }
        // Pitch along flight tangent during climb & cruise, then flare upright smoothly for landing!
        const flareWeight = 1 - smoothstepRange(0.74, 1.0, u);
        const tangentSlope = Math.atan2(arcPos.dy, Math.abs(arcPos.dx) + 25);
        targetPitch = -Math.max(-0.48, Math.min(0.45, tangentSlope)) * flareWeight;
        targetBank = Math.sin(u * Math.PI) * 0.12 * currentFacing;

        // Energetic takeoff beats -> brief mid-arc glide -> soft braking flare -> perch
        targetWingAmp = u < 0.38 ? 0.98 : u < 0.72 ? 0.52 : 0.78 * (1 - (u - 0.72) * 1.4);
        targetFold = smoothstepRange(0.84, 1.0, u);
        targetAlpha = 1;
        shadowOpacity = 0;

        if (u >= 1) {
          currentLetterIdx = targetLetterIdx;
          perchTimer = 0;
          // Natural randomized resting dwell on each letter before flying to the next letter
          perchDuration = 1.7 + Math.random() * 1.45;
          mode = "perched";
        }
      } else if (mode === "perched" && wordRect) {
        // PHASE 3A: Sitting peacefully atop M, U, N, S, O, or C before launching to another random letter!
        const livePerch = computeLetterPerchPoint(wordRect, currentLetterIdx, footerDoveH, currentFacing);
        // Glue cleanly to the live letter crown even while user nudges scroll
        currentX = stepInertialScalar(currentX, livePerch.x, dt, 16);
        currentY = stepInertialScalar(currentY, livePerch.y, dt, 16);
        hasInitializedPos = true;

        // Subtle calm perched posture: upright poise, gently tucked wings, occasional tiny settle bob
        targetPitch = 0.04 + Math.sin(nowSec * 1.7) * 0.025;
        targetBank = Math.sin(nowSec * 1.1) * 0.03;
        targetWingAmp = 0.08;
        targetFold = 1;
        targetAlpha = 1;
        shadowOpacity = 0;

        perchTimer += dt;
        if (perchTimer >= perchDuration) {
          // Pick a different random letter in M-U-N-S-O-C and launch gracefully!
          const nextIdx = pickNextRandomLetterIndex(currentLetterIdx, Math.random());
          const nextPt = computeLetterPerchPoint(wordRect, nextIdx, footerDoveH, 1);
          currentFacing = nextPt.x >= currentX ? 1 : -1;
          targetLetterIdx = nextIdx;
          hopStart = { x: currentX, y: currentY };
          const dist = Math.hypot(nextPt.x - hopStart.x, nextPt.y - hopStart.y);
          hopDuration = Math.max(0.85, Math.min(1.5, 0.68 + dist / 620));
          // Proportional playful loop arc so it visibly flies around MUNSOC on both iPhone SE and 4K!
          hopArcLift = Math.max(42, Math.min(168, vh * 0.21, dist * 0.32 + 42 + Math.random() * 22));
          hopElapsed = 0;
          mode = "flying_to_letter";
        }
      } else if (mode === "returning_to_arc" && arcRect) {
        // Smooth flight back up from MUNSOC onto the Contact Semicircle when user scrolls up
        hopElapsed += dt;
        const u = Math.min(1, hopElapsed / Math.max(0.25, hopDuration));
        smoothArcProgress = stepInertialScalar(smoothArcProgress, rawArcProgress, dt, 6);
        const liveArcPt = computeSemicirclePoint(arcRect, smoothArcProgress);
        const arcPos = evaluateFlightArc(hopStart, liveArcPt, u, hopArcLift);

        currentX = arcPos.x;
        currentY = arcPos.y;
        currentFacing = arcPos.dx >= 0 ? 1 : -1;
        const tangentSlope = Math.atan2(arcPos.dy, Math.abs(arcPos.dx) + 25);
        targetPitch = -Math.max(-0.45, Math.min(0.45, tangentSlope));
        targetBank = 0.08;
        targetWingAmp = 0.85;
        targetFold = 0;
        targetAlpha = 1;
        shadowOpacity = 0.16 * u;

        if (u >= 1) {
          mode = "semicircle";
        }
      } else {
        targetAlpha = 0;
      }

      // Smooth inertial blending of yaw (3D turn between right=0 and left=PI), pitch, fold, wing amplitude
      const targetYaw = currentFacing === 1 ? 0 : Math.PI;
      smoothYawRad = stepInertialScalar(smoothYawRad, targetYaw, dt, 7.2);
      smoothPitchRad = stepInertialScalar(smoothPitchRad, targetPitch, dt, 7.5);
      smoothBankRad = stepInertialScalar(smoothBankRad, targetBank, dt, 6.0);
      smoothFold = stepInertialScalar(smoothFold, targetFold, dt, 6.2);
      smoothWingAmp = stepInertialScalar(smoothWingAmp, targetWingAmp, dt, 5.0);
      smoothAlpha = stepInertialScalar(smoothAlpha, targetAlpha, dt, 7.0);

      // Integrate wingbeat phase monotonically & pass 5 tiny scalars to the GPU vertex shader!
      if (!prefersReduced) {
        wingPhase += dt * (2.6 + smoothWingAmp * 3.1);
      }

      doveUniforms.uWingPhase.value = wingPhase;
      doveUniforms.uWingAmp.value = smoothWingAmp;
      doveUniforms.uPerchFold.value = smoothFold;
      doveUniforms.uNowSec.value = nowSec;
      doveUniforms.uOpacity.value = smoothAlpha;

      // Map screen pixels -> Three.js world coordinates & exact responsive pixel height
      const worldScale = (smoothDovePxH / vh) * visibleH;
      const { wx, wy } = pxToWorld(currentX, currentY);
      doveGroup.position.set(wx, wy, 0);
      doveGroup.scale.setScalar(worldScale);

      // Apply 3D yaw turn (left/right) + natural aerodynamic pitch & subtle roll
      doveGroup.rotation.set(smoothBankRad, smoothYawRad, smoothPitchRad, "YXZ");

      if (shadowEl) {
        shadowEl.setAttribute("opacity", shadowOpacity.toFixed(3));
      }

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(tick);
    };

    // Demand-driven wakeup on scroll/resize using cached document rects (ZERO gBCR during scroll!)
    let wakeProbePending = false;
    const checkWake = () => {
      wakeProbePending = false;
      if (awake) return;
      const { arcRect, wordRect } = getLiveAnchorRects(window.scrollY);
      const near =
        (!!arcRect && arcRect.bottom > -180 && arcRect.top < vh + 240) ||
        (!!wordRect && wordRect.bottom > -160 && wordRect.top < vh + 220);
      if (near) {
        // One-time crisp re-measure on wakeup in case layout expanded before ScrollTrigger refreshed
        refreshAnchors();
        awake = true;
        lastTs = performance.now();
        lastScrollY = window.scrollY;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const scheduleWakeCheck = () => {
      if (!awake && !wakeProbePending) {
        wakeProbePending = true;
        window.requestAnimationFrame(checkWake);
      }
    };

    refreshAnchors();
    checkWake();
    window.addEventListener("scroll", scheduleWakeCheck, { passive: true });
    window.addEventListener("resize", scheduleWakeCheck, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleWakeCheck);
      window.removeEventListener("resize", scheduleWakeCheck);
      window.removeEventListener("resize", onResize);
      ScrollTrigger.removeEventListener("refresh", refreshAnchors);
      doveTex.dispose();
      doveMat.dispose();
      geo.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={canvasHostRef}
      aria-hidden="true"
      className="fixed inset-0 z-[45] pointer-events-none select-none transition-opacity duration-300"
      style={{ opacity: 0 }}
    />
  );
}
