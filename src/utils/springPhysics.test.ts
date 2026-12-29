import assert from "node:assert/strict";
import test from "node:test";
import {
  computeMotionBlurPx,
  createInitialGavelState,
  createInitialScaleState,
  stepGavelPhysics,
  stepInertialScalar,
  stepScalePhysics,
} from "./springPhysics";

test("stepScalePhysics responds to scroll impulse and settles cleanly toward target", () => {
  let state = createInitialScaleState();
  // Apply an impulsive scroll torque to the right
  state = stepScalePhysics(state, 8, 45, 0.016);
  assert.ok(state.beamAngle > 0, "beam should tilt right after positive torque");

  // Advance 3 seconds with zero additional impulse -> settles near target (8 deg)
  for (let i = 0; i < 180; i++) {
    state = stepScalePhysics(state, 8, 0, 0.016);
  }
  assert.ok(Math.abs(state.beamAngle - 8) < 0.35, `expected near 8, got ${state.beamAngle}`);
  assert.ok(Math.abs(state.leftPanAngle) < 0.6, "left hanging pan should settle vertical under gravity");
  assert.ok(Math.abs(state.rightPanAngle) < 0.6, "right hanging pan should settle vertical under gravity");
});

test("stepScalePhysics induces real secondary inertial swing on suspended pans", () => {
  let state = createInitialScaleState();
  // Sharp left scroll impulse
  state = stepScalePhysics(state, -10, -70, 0.016);
  state = stepScalePhysics(state, -10, 0, 0.016);
  assert.ok(
    Math.abs(state.leftPanVel) > 0.5 && Math.abs(state.rightPanVel) > 0.5,
    "hanging pans should pick up coupled secondary angular velocity"
  );
});

test("computeMotionBlurPx returns 0 at rest and caps smoothly at high speed", () => {
  assert.equal(computeMotionBlurPx(0), 0);
  assert.equal(computeMotionBlurPx(10), 0);
  const fast = computeMotionBlurPx(90);
  assert.ok(fast > 0.4 && fast < 1.35);
  assert.equal(computeMotionBlurPx(600), 1.35);
});

test("stepInertialScalar converges exponentially toward target", () => {
  let val = 0;
  for (let i = 0; i < 60; i++) {
    val = stepInertialScalar(val, 10, 0.016, 10);
  }
  assert.ok(Math.abs(val - 10) < 0.01);
});

test("stepGavelPhysics strikes sounding block cleanly with rebound and impact pulse", () => {
  let state = { ...createInitialGavelState(), angle: 34, vel: -40 };
  let maxImpact = 0;
  for (let i = 0; i < 35; i++) {
    state = stepGavelPhysics(state, 10, 0.016, true);
    if (state.impactPulse > maxImpact) maxImpact = state.impactPulse;
    assert.ok(state.angle >= 0, "gavel must never pass through the sounding block");
  }
  assert.ok(maxImpact > 0.25, `expected measurable strike impact pulse, got ${maxImpact}`);
});
