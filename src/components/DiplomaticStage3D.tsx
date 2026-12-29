import { useEffect, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  buildArmillaryGlobe,
  buildCeremonialGavel,
  buildPodiumMicrophone,
  type BuiltStudioModel,
} from "../three/models";

export type StudioSubject = "globe" | "gavel" | "microphone";

interface DiplomaticStage3DProps {
  subject: StudioSubject;
  progressRef: MutableRefObject<number>;
  className?: string;
  ariaLabel: string;
}

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement("canvas");
    const gl = probeCanvas.getContext("webgl2") || probeCanvas.getContext("webgl");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
  }
}

export function DiplomaticStage3D({
  subject,
  progressRef,
  className = "",
  ariaLabel,
}: DiplomaticStage3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftwareGl,
        powerPreference: "high-performance",
      });
    } catch {
      setFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio procedural environment map for realistic brushed brass reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const fov = subject === "gavel" ? 32 : 34;
    const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 40);
    if (subject === "globe") {
      camera.position.set(0.25, 0.42, 6.95);
      camera.lookAt(0, -0.06, 0);
    } else if (subject === "gavel") {
      camera.position.set(0.15, 0.85, 5.65);
      camera.lookAt(0, -0.08, 0);
    } else {
      camera.position.set(0.0, 0.3, 5.65);
      camera.lookAt(0, -0.06, 0);
    }

    // Balanced studio 3-point warm/cool lighting rig
    const hemi = new THREE.HemisphereLight(0xfff4e0, 0x1a3833, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff0d4, 2.35);
    keyLight.position.set(4.5, 5.8, 5.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
      const d = 3.5;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffcbc6, 1.05);
    rimLight.position.set(-4.5, 2.8, -3.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xd9e9e5, 0.65);
    fillLight.position.set(-3.2, 0.5, 4.2);
    scene.add(fillLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    let built: BuiltStudioModel;
    if (subject === "globe") {
      built = buildArmillaryGlobe(maxAniso);
    } else if (subject === "gavel") {
      built = buildCeremonialGavel(maxAniso);
    } else {
      built = buildPodiumMicrophone(maxAniso);
    }
    scene.add(built.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let disposed = false;
    let inView = true;
    let frameId = 0;
    let timeoutId = 0;
    let smoothedProgress = progressRef.current || 0;
    const startTime = performance.now();

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    const drawFrame = () => {
      if (disposed) return;
      const elapsed = prefersReduced ? 0 : (performance.now() - startTime) * 0.001;
      const targetProgress = progressRef.current || 0;
      smoothedProgress += (targetProgress - smoothedProgress) * 0.14;
      built.updateProgress(smoothedProgress, elapsed);
      renderer.render(scene, camera);
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== "function") {
        timeoutId = window.setTimeout(cb, 90);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          timeoutId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 90);
        }
      };
      timeoutId = window.setTimeout(poll, 8);
    };

    const loop = () => {
      if (disposed) return;
      if (inView || Math.abs((progressRef.current || 0) - smoothedProgress) > 0.002) {
        drawFrame();
      }
      if (prefersReduced) return;
      if (isSoftwareGl) {
        afterDraw(loop);
      } else {
        frameId = window.requestAnimationFrame(loop);
      }
    };

    drawFrame();
    if (!prefersReduced) {
      if (isSoftwareGl) {
        afterDraw(loop);
      } else {
        frameId = window.requestAnimationFrame(loop);
      }
    }

    return () => {
      disposed = true;
      ro.disconnect();
      io.disconnect();
      if (frameId) window.cancelAnimationFrame(frameId);
      if (timeoutId) window.clearTimeout(timeoutId);
      built.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [subject, progressRef]);

  if (fallback) {
    return (
      <div
        role="img"
        aria-label={ariaLabel}
        className={`flex items-center justify-center rounded-full border border-[#d9b15e]/40 ${className}`}
      >
        <img
          src="/rnsit-munsoc-logo-trimmed.webp"
          alt={ariaLabel}
          decoding="async"
          className="w-40 opacity-80 object-contain"
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label={ariaLabel}
      className={`relative w-full h-full pointer-events-none select-none ${className}`}
    />
  );
}
