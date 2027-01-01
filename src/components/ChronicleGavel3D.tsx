import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { getGsap } from "../lib/gsapSetup";
import { measureDocumentRect } from "../utils/scrollAnchors";
import {
  createInitialGavelState,
  stepGavelPhysics,
  stepInertialScalar,
  type GavelPhysicsState,
} from "../utils/springPhysics";

const GAVEL_WALNUT_ALBEDO_URL = "/art/gavel-walnut-albedo.webp";
const GAVEL_WALNUT_BUMP_URL = "/art/gavel-walnut-bump.webp";
const GAVEL_BRASS_ALBEDO_URL = "/art/gavel-brass-albedo.webp";
const GAVEL_BRASS_ROUGHNESS_URL = "/art/gavel-brass-roughness.webp";

interface ChronicleGavel3DProps {
  /** Monotonically increasing signal from parent (e.g. clicking a year tab) to trigger a strike */
  externalStrikeSignal: number;
  /** Invoked when user clicks the gavel itself to advance to the next chapter */
  onGavelClick: () => void;
  /** Invoked at the EXACT physical millisecond the walnut gavel strikes the sounding block */
  onStrikeImpact: () => void;
  /** Label describing the next chapter enacted by striking the gavel */
  nextYearLabel: string;
  className?: string;
}

/**
 * Loads pre-baked dark walnut & brushed antique-brass PBR WebP maps (identical pixel formulas
 * to the original procedural generator, eliminating 327,680 sync Math.sin loops mid-scroll!).
 */
function loadPrebakedGavelMaps(onAnyLoad: () => void) {
  const loader = new THREE.TextureLoader();

  const loadTex = (url: string, isColor: boolean) => {
    const tex = loader.load(url, onAnyLoad);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  };

  return {
    walnutMap: loadTex(GAVEL_WALNUT_ALBEDO_URL, true),
    walnutBump: loadTex(GAVEL_WALNUT_BUMP_URL, false),
    brassMap: loadTex(GAVEL_BRASS_ALBEDO_URL, true),
    brassRough: loadTex(GAVEL_BRASS_ROUGHNESS_URL, false),
  };
}

/**
 * Paints an inlaid brushed antique-brass medallion plaque directly onto the walnut sounding block
 * displaying "NEXT" + the upcoming Chronicle year ("2024" etc.) so no external button text is needed!
 */
function paintBlockNextPlaque(canvas: HTMLCanvasElement, nextYear: string) {
  const ctx = canvas.getContext("2d")!;
  const s = canvas.width;
  const cx = s / 2;
  const cy = s / 2;

  // Brushed antique-brass metallic base
  const grad = ctx.createLinearGradient(0, 0, s, s);
  grad.addColorStop(0, "#E7CF9B");
  grad.addColorStop(0.45, "#C7A76A");
  grad.addColorStop(1, "#8C6D38");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);

  // Fine radial brushed metal rings
  ctx.strokeStyle = "rgba(62, 42, 16, 0.14)";
  ctx.lineWidth = 2;
  for (let r = 36; r < s * 0.49; r += 18) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Deep engraved double border bezel
  ctx.strokeStyle = "#3E1810";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.45, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(62, 24, 16, 0.45)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.4, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp engraved "NEXT" label + live upcoming year right on the striking face
  ctx.fillStyle = "#360A0B";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '800 94px Georgia, serif';
  ctx.fillText("NEXT", cx, cy - 36);

  ctx.fillStyle = "#4E0B0C";
  ctx.font = '700 66px Georgia, serif';
  ctx.fillText(`${nextYear} →`, cx, cy + 58);
}

/**
 * Interactive WebGL PBR Ceremonial Walnut & Antique-Brass Gavel — THE Next Chapter Button!
 * - Zero side text clutter: "NEXT · YEAR →" is inlaid directly on the brushed brass medallion
 *   of the walnut sounding block itself!
 * - Generous camera headroom guarantees the mallet NEVER clips on hover or 32° wind-up.
 * - Fires `onStrikeImpact()` at the exact physical frame of collision onto the block.
 */
export function ChronicleGavel3D({
  externalStrikeSignal,
  onGavelClick,
  onStrikeImpact,
  nextYearLabel,
  className = "",
}: ChronicleGavel3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const onImpactRef = useRef(onStrikeImpact);
  onImpactRef.current = onStrikeImpact;

  const plaqueCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const plaqueTexRef = useRef<THREE.CanvasTexture | null>(null);
  const isHoveredRef = useRef(false);

  const strikePhaseRef = useRef<{
    phase: "idle" | "windup" | "striking";
    windupUntil: number;
    strikeUntil: number;
    impactFired: boolean;
  }>({
    phase: "idle",
    windupUntil: 0,
    strikeUntil: 0,
    impactFired: true,
  });

  const gavelStateRef = useRef<GavelPhysicsState>(createInitialGavelState());

  const startRealisticStrike = () => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      onImpactRef.current();
      return;
    }

    const now = performance.now();
    strikePhaseRef.current = {
      phase: "windup",
      windupUntil: now + 95,
      strikeUntil: now + 420,
      impactFired: false,
    };
  };

  useEffect(() => {
    if (externalStrikeSignal > 0) {
      startRealisticStrike();
    }
  }, [externalStrikeSignal]);

  // Live-update the inlaid brass "NEXT · YEAR →" plaque on the sounding block
  useEffect(() => {
    if (plaqueCanvasRef.current && plaqueTexRef.current) {
      paintBlockNextPlaque(plaqueCanvasRef.current, nextYearLabel);
      plaqueTexRef.current.needsUpdate = true;
    }
  }, [nextYearLabel]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const w = host.clientWidth || 260;
    const h = host.clientHeight || 165;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.8;

    // Generous elevated 3/4 camera framing: full headroom for 32° wind-up + crystal clear view of inlaid NEXT plaque!
    const camera = new THREE.PerspectiveCamera(28, w / h, 0.1, 45);
    camera.position.set(0.18, 3.2, 6.75);
    camera.lookAt(-0.08, 0.62, 0.04);

    const keyLight = new THREE.DirectionalLight(0xfff3de, 2.25);
    keyLight.position.set(-4.4, 7.2, 4.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(512, 512);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -3.4;
    keyLight.shadow.camera.right = 3.4;
    keyLight.shadow.camera.top = 3.4;
    keyLight.shadow.camera.bottom = -3.4;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.radius = 3.5;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xc8d5de, 0.92);
    fillLight.position.set(5.2, 3.2, 3.0);
    scene.add(fillLight);

    const rimLight = new THREE.SpotLight(0xf6e6c8, 1.4, 16, Math.PI / 4, 0.6);
    rimLight.position.set(2.4, 5.2, -4.6);
    scene.add(rimLight);

    let needsRenderOnce = true;
    const pbrMaps = loadPrebakedGavelMaps(() => {
      needsRenderOnce = true;
    });

    const walnutMat = new THREE.MeshPhysicalMaterial({
      map: pbrMaps.walnutMap,
      bumpMap: pbrMaps.walnutBump,
      bumpScale: 0.018,
      roughness: 0.34,
      metalness: 0.04,
      clearcoat: 0.58,
      clearcoatRoughness: 0.22,
    });

    const brassMat = new THREE.MeshPhysicalMaterial({
      map: pbrMaps.brassMap,
      roughnessMap: pbrMaps.brassRough,
      bumpMap: pbrMaps.brassRough,
      bumpScale: 0.008,
      metalness: 0.94,
      roughness: 0.26,
      clearcoat: 0.2,
      clearcoatRoughness: 0.18,
    });

    const rootStage = new THREE.Group();
    scene.add(rootStage);

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 10),
      new THREE.ShadowMaterial({ opacity: 0.24, color: 0x2a1415 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0;
    shadowPlane.receiveShadow = true;
    rootStage.add(shadowPlane);

    const shockMat = new THREE.MeshBasicMaterial({
      color: 0x4e0b0c,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const shockRing = new THREE.Mesh(new THREE.RingGeometry(0.92, 0.98, 64), shockMat);
    shockRing.rotation.x = -Math.PI / 2;
    shockRing.position.set(-0.85, 0.012, 0);
    rootStage.add(shockRing);

    // 1. Turned Walnut & Antique-Brass Sounding Block
    const blockProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.92, 0.0),
      new THREE.Vector2(0.94, 0.05),
      new THREE.Vector2(0.9, 0.12),
      new THREE.Vector2(0.84, 0.16),
      new THREE.Vector2(0.82, 0.24),
      new THREE.Vector2(0.74, 0.29),
      new THREE.Vector2(0.7, 0.36),
      new THREE.Vector2(0.66, 0.38),
      new THREE.Vector2(0.0, 0.375),
    ];
    const blockGeo = new THREE.LatheGeometry(blockProfile, 96);
    const blockMesh = new THREE.Mesh(blockGeo, walnutMat);
    blockMesh.position.set(-0.85, 0, 0);
    blockMesh.castShadow = true;
    blockMesh.receiveShadow = true;
    rootStage.add(blockMesh);

    const blockTrim = new THREE.Mesh(new THREE.TorusGeometry(0.79, 0.022, 24, 96), brassMat);
    blockTrim.rotation.x = Math.PI / 2;
    blockTrim.position.set(-0.85, 0.255, 0);
    blockTrim.castShadow = true;
    rootStage.add(blockTrim);

    // Inlaid Engraved Antique-Brass "NEXT · YEAR →" Striking Medallion right on top of the block!
    const plaqueCanvas = document.createElement("canvas");
    plaqueCanvas.width = 512;
    plaqueCanvas.height = 512;
    paintBlockNextPlaque(plaqueCanvas, nextYearLabel);
    const plaqueTex = new THREE.CanvasTexture(plaqueCanvas);
    plaqueTex.colorSpace = THREE.SRGBColorSpace;
    plaqueTex.anisotropy = 4;
    plaqueCanvasRef.current = plaqueCanvas;
    plaqueTexRef.current = plaqueTex;

    const plaqueMat = new THREE.MeshPhysicalMaterial({
      map: plaqueTex,
      metalness: 0.72,
      roughness: 0.34,
      clearcoat: 0.25,
    });
    const plaqueDisc = new THREE.Mesh(new THREE.CircleGeometry(0.62, 64), plaqueMat);
    plaqueDisc.rotation.x = -Math.PI / 2;
    plaqueDisc.rotation.z = 0.16;
    plaqueDisc.position.set(-0.85, 0.382, 0);
    plaqueDisc.receiveShadow = true;
    rootStage.add(plaqueDisc);

    // 2. Ceremonial Gavel Assembly pivoted at exact world Y = 0.38 (flush contact at angle = 0)
    const gavelPivot = new THREE.Group();
    gavelPivot.position.set(1.55, 0.38, 0);
    rootStage.add(gavelPivot);

    const malletGroup = new THREE.Group();
    malletGroup.position.set(-2.4, 0.44, 0);
    gavelPivot.add(malletGroup);

    const headProfile = [
      new THREE.Vector2(0.0, -0.44),
      new THREE.Vector2(0.32, -0.44),
      new THREE.Vector2(0.38, -0.4),
      new THREE.Vector2(0.38, -0.32),
      new THREE.Vector2(0.33, -0.26),
      new THREE.Vector2(0.34, -0.18),
      new THREE.Vector2(0.34, 0.18),
      new THREE.Vector2(0.33, 0.26),
      new THREE.Vector2(0.38, 0.32),
      new THREE.Vector2(0.38, 0.4),
      new THREE.Vector2(0.32, 0.44),
      new THREE.Vector2(0.0, 0.44),
    ];
    const headMesh = new THREE.Mesh(new THREE.LatheGeometry(headProfile, 96), walnutMat);
    headMesh.castShadow = true;
    headMesh.receiveShadow = true;
    malletGroup.add(headMesh);

    const bandMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.348, 0.348, 0.34, 96),
      brassMat
    );
    bandMesh.castShadow = true;
    malletGroup.add(bandMesh);

    const topBead = new THREE.Mesh(new THREE.TorusGeometry(0.348, 0.018, 20, 96), brassMat);
    topBead.rotation.x = Math.PI / 2;
    topBead.position.y = 0.17;
    malletGroup.add(topBead);

    const botBead = new THREE.Mesh(new THREE.TorusGeometry(0.348, 0.018, 20, 96), brassMat);
    botBead.rotation.x = Math.PI / 2;
    botBead.position.y = -0.17;
    malletGroup.add(botBead);

    const handleProfile = [
      new THREE.Vector2(0.11, 0.3),
      new THREE.Vector2(0.135, 0.42),
      new THREE.Vector2(0.095, 0.56),
      new THREE.Vector2(0.082, 0.85),
      new THREE.Vector2(0.115, 1.45),
      new THREE.Vector2(0.128, 2.05),
      new THREE.Vector2(0.092, 2.38),
      new THREE.Vector2(0.122, 2.52),
      new THREE.Vector2(0.08, 2.6),
      new THREE.Vector2(0.0, 2.62),
    ];
    const handleMesh = new THREE.Mesh(new THREE.LatheGeometry(handleProfile, 72), walnutMat);
    handleMesh.rotation.z = -Math.PI / 2;
    handleMesh.castShadow = true;
    handleMesh.receiveShadow = true;
    malletGroup.add(handleMesh);

    const ferrule = new THREE.Mesh(
      new THREE.CylinderGeometry(0.136, 0.12, 0.12, 48),
      brassMat
    );
    ferrule.rotation.z = -Math.PI / 2;
    ferrule.position.x = 0.38;
    ferrule.castShadow = true;
    malletGroup.add(ferrule);

    const pommelRing = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.02, 18, 48), brassMat);
    pommelRing.rotation.y = Math.PI / 2;
    pommelRing.position.x = 2.42;
    malletGroup.add(pommelRing);

    const { ScrollTrigger } = getGsap();
    let pointerX = 0;
    let pointerY = 0;
    let smoothRotY = -0.2;
    let smoothRotX = 0.04;
    let isVisible = false;
    let lastPointerTs = 0;

    // Cache document-space bounds of the gavel canvas so pointermove causes ZERO reflows!
    let hostDocRect = measureDocumentRect(host);
    const remeasureHost = () => {
      hostDocRect = measureDocumentRect(host);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isVisible) return;
      lastPointerTs = performance.now();
      const top = hostDocRect.top - window.scrollY;
      pointerX = Math.max(
        -1,
        Math.min(1, ((e.clientX - hostDocRect.left) / Math.max(1, hostDocRect.width) - 0.5) * 2)
      );
      pointerY = Math.max(
        -1,
        Math.min(1, ((e.clientY - top) / Math.max(1, hostDocRect.height) - 0.5) * 2)
      );
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", remeasureHost, { passive: true });
    ScrollTrigger.addEventListener("refresh", remeasureHost);

    const onResize = () => {
      const nw = host.clientWidth || 260;
      const nh = host.clientHeight || 135;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh, false);
      remeasureHost();
      needsRenderOnce = true;
    };
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(host);

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let lastTs = performance.now();
    let lastRenderTs = 0;

    const animate = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }

      // Full 60fps during active strike, hover, or recent pointer movement; gentle 30fps during calm idle breath
      const isActive =
        strikePhaseRef.current.phase !== "idle" ||
        isHoveredRef.current ||
        gavelStateRef.current.impactPulse > 0.01 ||
        now - lastPointerTs < 650 ||
        needsRenderOnce;

      if (!isActive && now - lastRenderTs < 32) {
        rafId = window.requestAnimationFrame(animate);
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      lastRenderTs = now;
      needsRenderOnce = false;

      if (!prefersReduced) {
        const sp = strikePhaseRef.current;

        if (sp.phase === "windup") {
          // Natural ceremonial lift before striking downward
          gavelStateRef.current = stepGavelPhysics(gavelStateRef.current, 32, dt, false);
          if (now >= sp.windupUntil) {
            sp.phase = "striking";
            gavelStateRef.current = {
              ...gavelStateRef.current,
              vel: Math.min(gavelStateRef.current.vel, -65),
            };
          }
        } else if (sp.phase === "striking") {
          const prevImpact = gavelStateRef.current.impactPulse;
          gavelStateRef.current = stepGavelPhysics(gavelStateRef.current, 10, dt, true);

          // Fire chapter switch callback on the EXACT millisecond of walnut collision!
          if (!sp.impactFired && gavelStateRef.current.impactPulse > prevImpact + 0.08) {
            sp.impactFired = true;
            onImpactRef.current();
          }

          if (now >= sp.strikeUntil) {
            if (!sp.impactFired) {
              sp.impactFired = true;
              onImpactRef.current();
            }
            sp.phase = "idle";
          }
        } else {
          // Subtle poised lift whenever hovering anywhere on the unified Next Chapter capsule
          const hoverPoise = isHoveredRef.current ? 16.5 : 9.5;
          const idleBreath = hoverPoise + Math.sin(now * 0.0015) * 1.1;
          gavelStateRef.current = stepGavelPhysics(gavelStateRef.current, idleBreath, dt, false);
        }
      } else {
        gavelStateRef.current = { angle: 8, vel: 0, impactPulse: 0 };
      }

      gavelPivot.rotation.z = -(gavelStateRef.current.angle * Math.PI) / 180;

      smoothRotY = stepInertialScalar(smoothRotY, -0.2 + pointerX * 0.14, dt, 6);
      smoothRotX = stepInertialScalar(smoothRotX, 0.04 + pointerY * 0.05, dt, 6);
      rootStage.rotation.y = smoothRotY;
      rootStage.rotation.x = smoothRotX;

      const pulse = gavelStateRef.current.impactPulse;
      blockMesh.position.y = -pulse * 0.02;
      blockTrim.position.y = 0.255 - pulse * 0.02;
      plaqueDisc.position.y = 0.382 - pulse * 0.02;
      if (pulse > 0.01) {
        const s = 1 + (1 - pulse) * 0.92;
        shockRing.scale.set(s, s, 1);
        shockMat.opacity = pulse * 0.42;
      } else {
        shockMat.opacity = 0;
      }

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (rafId === 0 && isVisible) {
        lastTs = performance.now();
        rafId = window.requestAnimationFrame(animate);
      }
    };

    // Pause WebGL PBR shadow-mapped rendering completely whenever Chronicle is off-screen!
    const io =
      typeof IntersectionObserver !== "undefined"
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
            { rootMargin: "260px 0px" }
          )
        : null;

    if (io) {
      io.observe(host);
    } else {
      isVisible = true;
      startLoop();
    }

    return () => {
      io?.disconnect();
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", remeasureHost);
      ScrollTrigger.removeEventListener("refresh", remeasureHost);
      resizeObs.disconnect();
      envRT.dispose();
      pmrem.dispose();
      pbrMaps.walnutMap.dispose();
      pbrMaps.walnutBump.dispose();
      pbrMaps.brassMap.dispose();
      pbrMaps.brassRough.dispose();
      plaqueTex.dispose();
      plaqueMat.dispose();
      walnutMat.dispose();
      brassMat.dispose();
      blockGeo.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <button
      type="button"
      onClick={onGavelClick}
      onPointerEnter={() => {
        isHoveredRef.current = true;
      }}
      onPointerLeave={() => {
        isHoveredRef.current = false;
      }}
      aria-label={`Strike gavel to advance to ${nextYearLabel}`}
      title={`Strike gavel for ${nextYearLabel}`}
      className={`group relative inline-flex flex-col items-center cursor-pointer focus:outline-none touch-manipulation ${className}`}
    >
      {/* Standalone Hero-Scale 3D PBR Walnut & Antique-Brass Gavel directly on the Sky-Slate stage */}
      <div
        ref={hostRef}
        className="w-[205px] min-[400px]:w-[235px] sm:w-[285px] h-[120px] min-[400px]:h-[136px] sm:h-[164px] -mt-4 sm:-mt-5 -mb-2.5 sm:-mb-3 shrink-0"
      />

      {/* Quiet Editorial Under-Rule Anchoring the Gavel as the Primary Next Action (Zero Pill Container) */}
      <span className="inline-flex items-center gap-2 border-b border-[#4e0b0c]/30 group-hover:border-[#4e0b0c] pb-0.5 transition-colors duration-300">
        <span className="font-serif italic font-semibold text-base sm:text-lg text-[#4e0b0c]">
          Next
        </span>
        <span className="text-[#4e0b0c]/35" aria-hidden="true">|</span>
        <span className="font-monument font-bold text-sm sm:text-base tracking-wide text-[#4e0b0c]">
          {nextYearLabel}
        </span>
        <span className="text-[#4e0b0c] font-semibold inline-block transition-transform duration-300 group-hover:translate-x-1">
          →
        </span>
      </span>
    </button>
  );
}
