/**
 * Physically-accurate coupled spring & damped-pendulum dynamics engine.
 * Used across the site for:
 * - Lady Justice antique-brass balance beam torque + damped spring equilibrium
 * - Independent left & right suspended pan secondary pendulum inertia
 * - Scroll-velocity organic inertial tilt & filmstrip momentum skew
 */

export interface ScalePhysicsState {
  /** Balance beam angle in degrees (positive = tilts right down, negative = tilts left down) */
  beamAngle: number;
  /** Beam angular velocity in deg/s */
  beamVel: number;
  /** Left suspended pan absolute world angle in degrees (0 = strictly vertical under gravity) */
  leftPanAngle: number;
  /** Left pan angular velocity in deg/s */
  leftPanVel: number;
  /** Right suspended pan absolute world angle in degrees (0 = strictly vertical under gravity) */
  rightPanAngle: number;
  /** Right pan angular velocity in deg/s */
  rightPanVel: number;
}

export interface ScalePhysicsParams {
  /** Beam restoring spring stiffness (higher = crisper return to balance) */
  beamStiffness: number;
  /** Beam viscous damping (controls subtle organic overshoot) */
  beamDamping: number;
  /** Gravitational restoring constant for hanging chains/pans (g / L) */
  panGravity: number;
  /** Air & pivot friction damping on suspended chains */
  panDamping: number;
  /** Coupling factor translating beam angular acceleration into pan swing impulse */
  pivotCoupling: number;
  /** Hard safety clamp on beam tilt in degrees */
  maxBeamAngle: number;
  /** Hard safety clamp on pan swing in degrees */
  maxPanAngle: number;
}

export const DEFAULT_SCALE_PHYSICS: ScalePhysicsParams = {
  beamStiffness: 24,
  beamDamping: 4.1,
  panGravity: 42,
  panDamping: 2.8,
  pivotCoupling: 0.42,
  maxBeamAngle: 17,
  maxPanAngle: 16,
};

export function createInitialScaleState(): ScalePhysicsState {
  return {
    beamAngle: 0,
    beamVel: 0,
    leftPanAngle: 0,
    leftPanVel: 0,
    rightPanAngle: 0,
    rightPanVel: 0,
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Advances the coupled beam + twin-pendulum system by `dt` seconds using semi-implicit Euler
 * sub-stepping (4 substeps per frame for unconditionally stable, silky-smooth spring physics).
 *
 * @param state Previous physics state (not mutated)
 * @param targetAngle Equilibrium beam target in degrees (driven by scroll progress + gentle sway)
 * @param scrollImpulse Instantaneous torque impulse from scroll velocity
 * @param dt Frame delta in seconds (clamped to <= 0.05s to survive tab switches cleanly)
 * @param params Physical spring & pendulum constants
 */
export function stepScalePhysics(
  state: ScalePhysicsState,
  targetAngle: number,
  scrollImpulse: number,
  dt: number,
  params: ScalePhysicsParams = DEFAULT_SCALE_PHYSICS
): ScalePhysicsState {
  const safeDt = clamp(dt, 0.001, 0.05);
  const substeps = 4;
  const h = safeDt / substeps;

  let beamAngle = state.beamAngle;
  let beamVel = state.beamVel + scrollImpulse;
  let leftPanAngle = state.leftPanAngle;
  let leftPanVel = state.leftPanVel;
  let rightPanAngle = state.rightPanAngle;
  let rightPanVel = state.rightPanVel;

  const clampedTarget = clamp(targetAngle, -params.maxBeamAngle, params.maxBeamAngle);

  for (let i = 0; i < substeps; i++) {
    // 1. Damped harmonic oscillator for the cast-brass balance beam
    const beamAccel =
      params.beamStiffness * (clampedTarget - beamAngle) - params.beamDamping * beamVel;
    beamVel += beamAccel * h;
    beamAngle = clamp(beamAngle + beamVel * h, -params.maxBeamAngle, params.maxBeamAngle);

    // 2. Coupled secondary inertia on left & right hanging chains/pans
    // When beam accelerates clockwise (+beamAccel), upper-left hook moves right-up and
    // upper-right hook moves right-down -> imparts subtle opposing & tangential lag
    const leftDrive = -beamAccel * params.pivotCoupling - beamVel * 0.08;
    const rightDrive = -beamAccel * params.pivotCoupling + beamVel * 0.06;

    const leftAccel =
      -params.panGravity * Math.sin((leftPanAngle * Math.PI) / 180) * (180 / Math.PI) -
      params.panDamping * leftPanVel +
      leftDrive;
    leftPanVel += leftAccel * h;
    leftPanAngle = clamp(
      leftPanAngle + leftPanVel * h,
      -params.maxPanAngle,
      params.maxPanAngle
    );

    const rightAccel =
      -params.panGravity * Math.sin((rightPanAngle * Math.PI) / 180) * (180 / Math.PI) -
      params.panDamping * rightPanVel +
      rightDrive;
    rightPanVel += rightAccel * h;
    rightPanAngle = clamp(
      rightPanAngle + rightPanVel * h,
      -params.maxPanAngle,
      params.maxPanAngle
    );
  }

  return {
    beamAngle,
    beamVel,
    leftPanAngle,
    leftPanVel,
    rightPanAngle,
    rightPanVel,
  };
}

/**
 * Computes physically motivated micro-motion-blur radius (px) proportional to angular speed.
 * Remains razor-sharp (0px) when settling or slow; adds cinematic velocity blur during brisk swings.
 */
export function computeMotionBlurPx(angularVelocityDegPerSec: number, maxBlurPx = 1.35): number {
  const speed = Math.abs(angularVelocityDegPerSec);
  if (speed < 14) return 0;
  return clamp(((speed - 14) / 110) * maxBlurPx, 0, maxBlurPx);
}

/**
 * Computes smooth inertial value (used for organic scroll-velocity skew & parallax lag).
 */
export function stepInertialScalar(
  current: number,
  target: number,
  dt: number,
  responsiveness = 9.5
): number {
  const safeDt = clamp(dt, 0.001, 0.05);
  const alpha = 1 - Math.exp(-responsiveness * safeDt);
  return current + (target - current) * alpha;
}

export interface GavelPhysicsState {
  /** Mallet handle angle in degrees: 0 = resting solidly on sounding block, positive = lifted back */
  angle: number;
  /** Angular velocity in deg/s */
  vel: number;
  /** Residual block impact shockwave energy in [0, 1] */
  impactPulse: number;
}

export function createInitialGavelState(): GavelPhysicsState {
  return { angle: 12, vel: 0, impactPulse: 0 };
}

/**
 * Physically accurate ceremonial gavel strike integrator with rigid sounding-block collision
 * and elastic wooden rebound (coefficient of restitution ~ 0.34).
 *
 * @param state Previous gavel state
 * @param restTarget Resting hover angle when idle (e.g. 10 deg poised, or 0 deg during strike)
 * @param dt Frame delta in seconds
 * @param striking Whether currently accelerating downward into a ceremonial strike
 */
export function stepGavelPhysics(
  state: GavelPhysicsState,
  restTarget: number,
  dt: number,
  striking: boolean
): GavelPhysicsState {
  const safeDt = clamp(dt, 0.001, 0.05);
  const substeps = 4;
  const h = safeDt / substeps;

  let angle = state.angle;
  let vel = state.vel;
  let impactPulse = state.impactPulse * Math.exp(-6.5 * safeDt);

  const stiffness = striking ? 145 : 32;
  const damping = striking ? 6.2 : 6.8;
  const target = striking ? -2 : restTarget;

  for (let i = 0; i < substeps; i++) {
    const accel = stiffness * (target - angle) - damping * vel;
    vel += accel * h;
    angle += vel * h;

    // Hard collision against solid walnut sounding block at angle = 0 deg
    if (angle <= 0) {
      angle = 0;
      if (vel < -18) {
        impactPulse = Math.min(1, Math.max(impactPulse, Math.abs(vel) / 260));
        // Authentic damped hardwood rebound (restitution ~ 0.34)
        vel = -vel * 0.34;
      } else {
        vel = 0;
      }
    }
    angle = clamp(angle, 0, 42);
  }

  return { angle, vel, impactPulse };
}

