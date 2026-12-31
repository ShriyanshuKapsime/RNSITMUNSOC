import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  CLOTH_CANVAS_H,
  CLOTH_CANVAS_W,
  CLOTH_CANVAS_X,
  CLOTH_CANVAS_Y,
  RIBBON_SAMPLES,
  computeArmKinematics,
  computeClothRibbon,
} from "./blindfoldClothRig";

describe("Lady Justice 2-bone arm & physical blindfold cloth rig", () => {
  it("preserves rigid upper-arm and forearm bone lengths across the full lift", () => {
    const start = computeArmKinematics(0);
    const mid = computeArmKinematics(0.5);
    const end = computeArmKinematics(1);

    const upperLen = (k: ReturnType<typeof computeArmKinematics>) =>
      Math.hypot(k.elbow.x - k.shoulder.x, k.elbow.y - k.shoulder.y);
    const foreLen = (k: ReturnType<typeof computeArmKinematics>) =>
      Math.hypot(k.fingertips.x - k.elbow.x, k.fingertips.y - k.elbow.y);

    assert.ok(Math.abs(upperLen(start) - upperLen(end)) < 0.01);
    assert.ok(Math.abs(upperLen(mid) - upperLen(end)) < 0.01);
    assert.ok(Math.abs(foreLen(start) - foreLen(end)) < 0.01);
    assert.ok(Math.abs(foreLen(mid) - foreLen(end)) < 0.01);

    // Resting OPEN pose (p=1) has zero CSS transform drift
    assert.equal(end.upperTxPct, 0);
    assert.equal(end.upperTyPct, 0);
    assert.equal(end.upperRotDeg, 0);
    assert.equal(end.foreTxPct, 0);
    assert.equal(end.foreTyPct, 0);
    assert.equal(end.foreRotDeg, 0);
  });

  it("locks the blindfold front pinch corner directly to her moving fingertips at every frame", () => {
    for (let i = 0; i <= 10; i++) {
      const p = i / 10;
      const arm = computeArmKinematics(p);
      const cloth = computeClothRibbon(p, arm);
      const pinchMidX = 0.5 * (cloth.top[0].x + cloth.bot[0].x);
      const pinchMidY = 0.5 * (cloth.top[0].y + cloth.bot[0].y);
      const dist = Math.hypot(pinchMidX - arm.fingertips.x, pinchMidY - arm.fingertips.y);
      assert.ok(
        dist <= 4.5,
        `expected fingertip lock <= 4.5px at p=${p}, got ${dist.toFixed(2)}px`
      );
    }
  });

  it("physically moves the cloth strap upward off her eyes onto her forehead without collapsing", () => {
    const closed = computeClothRibbon(0);
    const mid = computeClothRibbon(0.5);
    const open = computeClothRibbon(1);

    // Eye center sits around sample index 8..12 (x ~ 450..490, y ~ 238)
    const eyeIdx = 10;
    assert.ok(closed.top[eyeIdx].y < 220 && closed.bot[eyeIdx].y > 245, "closed strap must cover eyes");
    assert.ok(open.bot[eyeIdx].y < 225, "open strap must clear both eyes onto forehead");
    assert.ok(
      closed.bot[eyeIdx].y > mid.bot[eyeIdx].y && mid.bot[eyeIdx].y > open.bot[eyeIdx].y,
      "lower cloth hem must rise monotonically over eyes"
    );

    // Verify non-self-intersecting linen thickness & canvas bounds at every sample
    for (const p of [0, 0.25, 0.5, 0.75, 1]) {
      const mesh = computeClothRibbon(p);
      assert.equal(mesh.top.length, RIBBON_SAMPLES);
      for (let i = 0; i < RIBBON_SAMPLES; i++) {
        assert.ok(mesh.bot[i].y - mesh.top[i].y >= 8.9, "cloth must keep positive thickness");
        for (const pt of [mesh.top[i], mesh.bot[i]]) {
          assert.ok(
            pt.x > CLOTH_CANVAS_X + 10 && pt.x < CLOTH_CANVAS_X + CLOTH_CANVAS_W - 10,
            `cloth x=${pt.x} out of canvas bounds`
          );
          assert.ok(
            pt.y > CLOTH_CANVAS_Y + 10 && pt.y < CLOTH_CANVAS_Y + CLOTH_CANVAS_H - 10,
            `cloth y=${pt.y} out of canvas bounds`
          );
        }
      }
    }
  });
});
