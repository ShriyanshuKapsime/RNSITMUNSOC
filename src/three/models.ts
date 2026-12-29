import * as THREE from "three";
import {
  createBrushedMetalBump,
  createContactShadowTexture,
  createGlobeTextures,
  createMicGrilleTextures,
  createWalnutTextures,
} from "./proceduralTextures";

export interface BuiltStudioModel {
  root: THREE.Group;
  updateProgress: (progress: number, time: number) => void;
  dispose: () => void;
}

function trackCleanup<T extends { dispose: () => void }>(
  disposables: Array<{ dispose: () => void }>,
  item: T
): T {
  disposables.push(item);
  return item;
}

/**
 * Studio-lit Armillary Globe inspired by diplomatic chambers:
 * stepped marble/brass base, brushed meridian rings, tilted emerald relief globe, degree tick instancing.
 */
export function buildArmillaryGlobe(maxAniso: number): BuiltStudioModel {
  const disposables: Array<{ dispose: () => void }> = [];
  const root = new THREE.Group();

  const brushedBump = trackCleanup(disposables, createBrushedMetalBump(maxAniso));
  const globeTex = createGlobeTextures(maxAniso);
  trackCleanup(disposables, globeTex.map);
  trackCleanup(disposables, globeTex.bumpMap);
  const shadowTex = trackCleanup(disposables, createContactShadowTexture());

  const brassMat = trackCleanup(
    disposables,
    new THREE.MeshPhysicalMaterial({
      color: 0xd9b05a,
      metalness: 0.94,
      roughness: 0.22,
      bumpMap: brushedBump,
      bumpScale: 0.008,
      clearcoat: 0.28,
      clearcoatRoughness: 0.35,
    })
  );

  const darkBronzeMat = trackCleanup(
    disposables,
    new THREE.MeshStandardMaterial({
      color: 0x3b3124,
      metalness: 0.78,
      roughness: 0.38,
      bumpMap: brushedBump,
      bumpScale: 0.006,
    })
  );

  const plinthMat = trackCleanup(
    disposables,
    new THREE.MeshPhysicalMaterial({
      color: 0x102e2a,
      metalness: 0.08,
      roughness: 0.26,
      clearcoat: 0.72,
      clearcoatRoughness: 0.18,
    })
  );

  const globeMat = trackCleanup(
    disposables,
    new THREE.MeshPhysicalMaterial({
      map: globeTex.map,
      bumpMap: globeTex.bumpMap,
      bumpScale: 0.032,
      metalness: 0.18,
      roughness: 0.36,
      clearcoat: 0.65,
      clearcoatRoughness: 0.24,
    })
  );

  // Soft contact shadow grounded at y = -1.62
  const shadowPlane = new THREE.Mesh(
    trackCleanup(disposables, new THREE.PlaneGeometry(4.4, 4.4)),
    trackCleanup(
      disposables,
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.65,
      })
    )
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -1.62;
  root.add(shadowPlane);

  // 1. Stepped architectural lathe pedestal
  const plinthPoints = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(1.08, 0),
    new THREE.Vector2(1.06, 0.12),
    new THREE.Vector2(0.92, 0.18),
    new THREE.Vector2(0.86, 0.28),
    new THREE.Vector2(0.68, 0.34),
    new THREE.Vector2(0.32, 0.44),
    new THREE.Vector2(0.14, 0.62),
    new THREE.Vector2(0.01, 0.62),
  ];
  const plinthGeo = trackCleanup(disposables, new THREE.LatheGeometry(plinthPoints, 48));
  const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
  plinthMesh.position.y = -1.62;
  plinthMesh.castShadow = true;
  plinthMesh.receiveShadow = true;
  root.add(plinthMesh);

  // 2. Brass plinth collars
  const collarLow = new THREE.Mesh(
    trackCleanup(disposables, new THREE.TorusGeometry(0.93, 0.025, 16, 64)),
    brassMat
  );
  collarLow.rotation.x = Math.PI / 2;
  collarLow.position.y = -1.43;
  root.add(collarLow);

  const collarTop = new THREE.Mesh(
    trackCleanup(disposables, new THREE.CylinderGeometry(0.16, 0.22, 0.16, 32)),
    brassMat
  );
  collarTop.position.y = -0.96;
  root.add(collarTop);

  // Armillary cradle pivot above pedestal
  const assembly = new THREE.Group();
  assembly.position.y = 0.28;
  root.add(assembly);

  // 3. Outer stationary vertical meridian ring
  const outerMeridian = new THREE.Mesh(
    trackCleanup(disposables, new THREE.TorusGeometry(1.42, 0.042, 24, 96)),
    brassMat
  );
  outerMeridian.castShadow = true;
  assembly.add(outerMeridian);

  // 4. Instanced brass degree ticks along meridian ring
  const tickGeo = trackCleanup(disposables, new THREE.BoxGeometry(0.018, 0.085, 0.068));
  const tickCount = 36;
  const ticks = new THREE.InstancedMesh(tickGeo, darkBronzeMat, tickCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < tickCount; i++) {
    const a = (i / tickCount) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 1.375, Math.sin(a) * 1.375, 0);
    dummy.rotation.set(0, 0, a - Math.PI / 2);
    const s = i % 3 === 0 ? 1.25 : 0.72;
    dummy.scale.set(1, s, 1);
    dummy.updateMatrix();
    ticks.setMatrixAt(i, dummy.matrix);
  }
  ticks.instanceMatrix.needsUpdate = true;
  ticks.computeBoundingSphere();
  assembly.add(ticks);

  // 5. Tilted inner gimbal & equatorial ring
  const gimbal = new THREE.Group();
  gimbal.rotation.z = THREE.MathUtils.degToRad(23.5);
  assembly.add(gimbal);

  const axisRod = new THREE.Mesh(
    trackCleanup(disposables, new THREE.CylinderGeometry(0.022, 0.022, 2.95, 20)),
    brassMat
  );
  gimbal.add(axisRod);

  const northFinial = new THREE.Mesh(
    trackCleanup(disposables, new THREE.SphereGeometry(0.072, 24, 24)),
    brassMat
  );
  northFinial.position.y = 1.5;
  gimbal.add(northFinial);

  const southFinial = northFinial.clone();
  southFinial.position.y = -1.5;
  gimbal.add(southFinial);

  // Inner spinning globe sphere
  const globeSphere = new THREE.Mesh(
    trackCleanup(disposables, new THREE.SphereGeometry(1.06, 64, 48)),
    globeMat
  );
  globeSphere.castShadow = true;
  globeSphere.receiveShadow = true;
  gimbal.add(globeSphere);

  // Equatorial tilted brass orbital ring
  const orbitRing = new THREE.Mesh(
    trackCleanup(disposables, new THREE.TorusGeometry(1.24, 0.028, 18, 96)),
    brassMat
  );
  orbitRing.rotation.x = Math.PI / 2;
  orbitRing.castShadow = true;
  gimbal.add(orbitRing);

  // Secondary cross-ecliptic delicate ring
  const eclipticRing = new THREE.Mesh(
    trackCleanup(disposables, new THREE.TorusGeometry(1.56, 0.018, 16, 96)),
    darkBronzeMat
  );
  eclipticRing.rotation.x = THREE.MathUtils.degToRad(62);
  eclipticRing.rotation.y = THREE.MathUtils.degToRad(28);
  assembly.add(eclipticRing);

  const updateProgress = (progress: number, time: number) => {
    const gentleDrift = time * 0.16;
    globeSphere.rotation.y = gentleDrift + progress * Math.PI * 1.45;
    orbitRing.rotation.z = -time * 0.08 + progress * 0.9;
    eclipticRing.rotation.z = progress * 1.2 + Math.sin(time * 0.25) * 0.06;
    assembly.rotation.y = -0.35 + progress * 0.95 + Math.sin(time * 0.22) * 0.04;
    assembly.rotation.x = 0.08 + progress * 0.18;
  };

  return {
    root,
    updateProgress,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

/**
 * Studio-lit Turned Walnut Ceremonial Gavel and Slate/Brass Sounding Block.
 * Pivots smoothly onto the block as scroll progress advances.
 */
export function buildCeremonialGavel(maxAniso: number): BuiltStudioModel {
  const disposables: Array<{ dispose: () => void }> = [];
  const root = new THREE.Group();

  const walnut = createWalnutTextures(maxAniso);
  trackCleanup(disposables, walnut.map);
  trackCleanup(disposables, walnut.bumpMap);
  const brushedBump = trackCleanup(disposables, createBrushedMetalBump(maxAniso));
  const shadowTex = trackCleanup(disposables, createContactShadowTexture());

  const woodMat = trackCleanup(
    disposables,
    new THREE.MeshPhysicalMaterial({
      map: walnut.map,
      bumpMap: walnut.bumpMap,
      bumpScale: 0.025,
      roughness: 0.34,
      metalness: 0.02,
      clearcoat: 0.58,
      clearcoatRoughness: 0.28,
    })
  );

  const brassMat = trackCleanup(
    disposables,
    new THREE.MeshPhysicalMaterial({
      color: 0xddb45e,
      metalness: 0.95,
      roughness: 0.2,
      bumpMap: brushedBump,
      bumpScale: 0.008,
    })
  );

  const slateMat = trackCleanup(
    disposables,
    new THREE.MeshPhysicalMaterial({
      color: 0x162b28,
      roughness: 0.42,
      metalness: 0.12,
      clearcoat: 0.35,
      clearcoatRoughness: 0.42,
    })
  );

  // Soft studio contact shadow plane at y = -0.92
  const shadow = new THREE.Mesh(
    trackCleanup(disposables, new THREE.PlaneGeometry(5.2, 3.2)),
    trackCleanup(
      disposables,
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.52,
      })
    )
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0.25, -0.92, 0);
  root.add(shadow);

  // 1. Turned sounding block (grounded on y = -0.92)
  const blockProfile = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(1.18, 0),
    new THREE.Vector2(1.16, 0.14),
    new THREE.Vector2(1.06, 0.2),
    new THREE.Vector2(1.0, 0.34),
    new THREE.Vector2(0.86, 0.38),
    new THREE.Vector2(0.01, 0.38),
  ];
  const blockGeo = trackCleanup(disposables, new THREE.LatheGeometry(blockProfile, 56));
  const blockMesh = new THREE.Mesh(blockGeo, slateMat);
  blockMesh.position.set(-0.78, -0.92, 0);
  blockMesh.castShadow = true;
  blockMesh.receiveShadow = true;
  root.add(blockMesh);

  // 2. Brass inlay ring on sounding block
  const blockInlay = new THREE.Mesh(
    trackCleanup(disposables, new THREE.TorusGeometry(0.95, 0.022, 16, 64)),
    brassMat
  );
  blockInlay.rotation.x = Math.PI / 2;
  blockInlay.position.set(-0.78, -0.58, 0);
  root.add(blockInlay);

  // Subtle brass striking disc center
  const strikeDisc = new THREE.Mesh(
    trackCleanup(disposables, new THREE.CylinderGeometry(0.45, 0.48, 0.02, 40)),
    brassMat
  );
  strikeDisc.position.set(-0.78, -0.535, 0);
  root.add(strikeDisc);

  // Pivoting gavel assembly anchored at handle rear
  const gavelPivot = new THREE.Group();
  gavelPivot.position.set(1.52, -0.34, 0);
  root.add(gavelPivot);

  // 3. Turned hardwood handle (extends left along -X)
  const handleProfile = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.115, 0.02),
    new THREE.Vector2(0.145, 0.14),
    new THREE.Vector2(0.11, 0.42),
    new THREE.Vector2(0.132, 0.56),
    new THREE.Vector2(0.105, 0.72),
    new THREE.Vector2(0.095, 1.45),
    new THREE.Vector2(0.12, 1.85),
    new THREE.Vector2(0.088, 2.38),
    new THREE.Vector2(0.01, 2.4),
  ];
  const handleGeo = trackCleanup(disposables, new THREE.LatheGeometry(handleProfile, 36));
  const handleMesh = new THREE.Mesh(handleGeo, woodMat);
  handleMesh.rotation.z = Math.PI / 2;
  handleMesh.position.x = 0.15;
  handleMesh.castShadow = true;
  gavelPivot.add(handleMesh);

  // 4. Brass handle ferrule & pommel
  const pommel = new THREE.Mesh(
    trackCleanup(disposables, new THREE.CylinderGeometry(0.125, 0.13, 0.12, 32)),
    brassMat
  );
  pommel.rotation.z = Math.PI / 2;
  pommel.position.x = 0.02;
  gavelPivot.add(pommel);

  const neckCollar = new THREE.Mesh(
    trackCleanup(disposables, new THREE.CylinderGeometry(0.12, 0.12, 0.14, 32)),
    brassMat
  );
  neckCollar.rotation.z = Math.PI / 2;
  neckCollar.position.x = -1.68;
  gavelPivot.add(neckCollar);

  // 5. Turned mallet head perpendicular to handle (aligned along Z)
  const headProfile = [
    new THREE.Vector2(0.01, -0.68),
    new THREE.Vector2(0.32, -0.66),
    new THREE.Vector2(0.37, -0.56),
    new THREE.Vector2(0.35, -0.44),
    new THREE.Vector2(0.31, -0.2),
    new THREE.Vector2(0.33, 0),
    new THREE.Vector2(0.31, 0.2),
    new THREE.Vector2(0.35, 0.44),
    new THREE.Vector2(0.37, 0.56),
    new THREE.Vector2(0.32, 0.66),
    new THREE.Vector2(0.01, 0.68),
  ];
  const headGeo = trackCleanup(disposables, new THREE.LatheGeometry(headProfile, 40));
  const headMesh = new THREE.Mesh(headGeo, woodMat);
  headMesh.rotation.x = Math.PI / 2;
  headMesh.position.set(-2.22, 0.0, 0);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  gavelPivot.add(headMesh);

  // 6. Dual brushed brass mallet head bands
  const bandGeo = trackCleanup(disposables, new THREE.CylinderGeometry(0.382, 0.382, 0.09, 40));
  const bandFront = new THREE.Mesh(bandGeo, brassMat);
  bandFront.rotation.x = Math.PI / 2;
  bandFront.position.set(-2.22, 0, 0.48);
  gavelPivot.add(bandFront);

  const bandBack = bandFront.clone();
  bandBack.position.z = -0.48;
  gavelPivot.add(bandBack);

  const centerBand = new THREE.Mesh(
    trackCleanup(disposables, new THREE.CylinderGeometry(0.338, 0.338, 0.14, 40)),
    brassMat
  );
  centerBand.rotation.x = Math.PI / 2;
  centerBand.position.set(-2.22, 0, 0);
  gavelPivot.add(centerBand);

  // Whole scene gently angled for 3/4 editorial product shot
  root.rotation.y = -0.36;
  root.rotation.x = 0.22;

  const updateProgress = (progress: number, time: number) => {
    const p = Math.max(0, Math.min(1, progress));
    // Slow ceremonial descent: raised (-0.42 rad) -> rests gently over block (+0.11 rad)
    const strikeCurve = THREE.MathUtils.smoothstep(p, 0.08, 0.85);
    gavelPivot.rotation.z = THREE.MathUtils.lerp(-0.42, 0.06, strikeCurve) + Math.sin(time * 0.6) * 0.012;
    root.rotation.y = -0.44 + p * 0.34;
  };

  return {
    root,
    updateProgress,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

/**
 * Studio-lit Assembly Podium Condenser Microphone with woven brass capsule mesh.
 */
export function buildPodiumMicrophone(maxAniso: number): BuiltStudioModel {
  const disposables: Array<{ dispose: () => void }> = [];
  const root = new THREE.Group();

  const grilleTex = createMicGrilleTextures(maxAniso);
  trackCleanup(disposables, grilleTex.map);
  trackCleanup(disposables, grilleTex.bumpMap);
  const brushedBump = trackCleanup(disposables, createBrushedMetalBump(maxAniso));
  const shadowTex = trackCleanup(disposables, createContactShadowTexture());

  const brassMat = trackCleanup(
    disposables,
    new THREE.MeshPhysicalMaterial({
      color: 0xdcb45f,
      metalness: 0.94,
      roughness: 0.22,
      bumpMap: brushedBump,
      bumpScale: 0.008,
    })
  );

  const matteBodyMat = trackCleanup(
    disposables,
    new THREE.MeshPhysicalMaterial({
      color: 0x102825,
      metalness: 0.55,
      roughness: 0.42,
      clearcoat: 0.35,
      clearcoatRoughness: 0.3,
    })
  );

  const grilleMat = trackCleanup(
    disposables,
    new THREE.MeshStandardMaterial({
      map: grilleTex.map,
      bumpMap: grilleTex.bumpMap,
      bumpScale: 0.04,
      metalness: 0.82,
      roughness: 0.3,
    })
  );

  // Soft contact shadow
  const shadow = new THREE.Mesh(
    trackCleanup(disposables, new THREE.PlaneGeometry(3.2, 3.2)),
    trackCleanup(
      disposables,
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.48,
      })
    )
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.55;
  root.add(shadow);

  // 1. Weighted lathe desk base
  const baseProfile = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.92, 0),
    new THREE.Vector2(0.88, 0.1),
    new THREE.Vector2(0.68, 0.22),
    new THREE.Vector2(0.24, 0.34),
    new THREE.Vector2(0.01, 0.34),
  ];
  const baseMesh = new THREE.Mesh(
    trackCleanup(disposables, new THREE.LatheGeometry(baseProfile, 48)),
    matteBodyMat
  );
  baseMesh.position.y = -1.55;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  root.add(baseMesh);

  // 2. Stem and brass lock collar
  const stem = new THREE.Mesh(
    trackCleanup(disposables, new THREE.CylinderGeometry(0.065, 0.085, 1.38, 28)),
    matteBodyMat
  );
  stem.position.y = -0.62;
  root.add(stem);

  const lockCollar = new THREE.Mesh(
    trackCleanup(disposables, new THREE.CylinderGeometry(0.115, 0.115, 0.16, 28)),
    brassMat
  );
  lockCollar.position.y = -1.16;
  root.add(lockCollar);

  // 3. Brass U-yoke cradle
  const yokeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.56, 0.65, 0),
    new THREE.Vector3(-0.52, 0.15, 0),
    new THREE.Vector3(0, -0.02, 0),
    new THREE.Vector3(0.52, 0.15, 0),
    new THREE.Vector3(0.56, 0.65, 0),
  ]);
  const yoke = new THREE.Mesh(
    trackCleanup(disposables, new THREE.TubeGeometry(yokeCurve, 32, 0.048, 16, false)),
    brassMat
  );
  root.add(yoke);

  // 4. Side thumbscrew pivots
  const boltGeo = trackCleanup(disposables, new THREE.CylinderGeometry(0.082, 0.082, 0.12, 24));
  const boltL = new THREE.Mesh(boltGeo, brassMat);
  boltL.rotation.z = Math.PI / 2;
  boltL.position.set(-0.59, 0.56, 0);
  root.add(boltL);

  const boltR = boltL.clone();
  boltR.position.x = 0.59;
  root.add(boltR);

  // 5. Tilting condenser microphone capsule group
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.56;
  root.add(headGroup);

  const body = new THREE.Mesh(
    trackCleanup(disposables, new THREE.CylinderGeometry(0.35, 0.34, 0.62, 40)),
    matteBodyMat
  );
  body.position.y = -0.18;
  body.castShadow = true;
  headGroup.add(body);

  const midRing = new THREE.Mesh(
    trackCleanup(disposables, new THREE.CylinderGeometry(0.375, 0.375, 0.1, 40)),
    brassMat
  );
  midRing.position.y = 0.14;
  headGroup.add(midRing);

  const meshCage = new THREE.Mesh(
    trackCleanup(disposables, new THREE.CylinderGeometry(0.36, 0.36, 0.62, 40)),
    grilleMat
  );
  meshCage.position.y = 0.48;
  headGroup.add(meshCage);

  const domeCap = new THREE.Mesh(
    trackCleanup(
      disposables,
      new THREE.SphereGeometry(0.36, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2)
    ),
    grilleMat
  );
  domeCap.position.y = 0.79;
  headGroup.add(domeCap);

  const crownRing = new THREE.Mesh(
    trackCleanup(disposables, new THREE.TorusGeometry(0.365, 0.024, 16, 48)),
    brassMat
  );
  crownRing.rotation.x = Math.PI / 2;
  crownRing.position.y = 0.79;
  headGroup.add(crownRing);

  const updateProgress = (progress: number, time: number) => {
    root.rotation.y = -0.3 + progress * 0.95 + Math.sin(time * 0.28) * 0.05;
    headGroup.rotation.x = -0.14 + Math.sin(progress * Math.PI) * 0.22;
  };

  return {
    root,
    updateProgress,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
