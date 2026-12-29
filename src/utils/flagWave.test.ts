import assert from "node:assert/strict";
import test from "node:test";
import { computeWavingFlagPaths, type FlagWaveSpec } from "./flagWave";

const SAMPLE_FLAG: FlagWaveSpec = {
  poleX: 600,
  hoistY: 204,
  hoistHeight: 62,
  flyLength: 56,
  dir: 1,
  drapeDrop: 18,
  phase: 0.4,
};

test("computeWavingFlagPaths keeps hoist edge rigidly pinned to the flagpole", () => {
  const a = computeWavingFlagPaths(SAMPLE_FLAG, 0, 0);
  const b = computeWavingFlagPaths(SAMPLE_FLAG, 1.35, 0.8);
  assert.ok(a.clothPath.startsWith("M 600.00 204.00"), `unexpected start: ${a.clothPath.slice(0, 32)}`);
  assert.ok(b.clothPath.startsWith("M 600.00 204.00"), `hoist moved over time: ${b.clothPath.slice(0, 32)}`);
  assert.notEqual(a.clothPath, b.clothPath, "fly tip should wave continuously over time");
});

test("computeWavingFlagPaths respects leftward direction for left-wing flags", () => {
  const left = computeWavingFlagPaths({ ...SAMPLE_FLAG, dir: -1, poleX: 400 }, 0.5, 0.2);
  assert.ok(left.clothPath.startsWith("M 400.00 204.00"));
  assert.ok(left.highlightPath.includes("35"), "leftward flag should extend to X < 400");
  assert.ok(left.shadowPath.startsWith("M 400.00"), "shadow fold should anchor cleanly at pole");
});
