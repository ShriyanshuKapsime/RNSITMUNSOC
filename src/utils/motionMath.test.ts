import test from "node:test";
import assert from "node:assert/strict";
import {
  computeClipMaskInset,
  computePinnedChapterScrollY,
  splitTextIntoLines,
  splitWords,
  windowProgress,
} from "./motionMath.ts";

test("splitTextIntoLines trims blank lines cleanly", () => {
  assert.deepEqual(splitTextIntoLines("First line\n\n  Second line  \nThird"), [
    "First line",
    "Second line",
    "Third",
  ]);
});

test("splitWords collapses arbitrary whitespace", () => {
  assert.deepEqual(splitWords("  Meaningful   dialogue\trequires  listening "), [
    "Meaningful",
    "dialogue",
    "requires",
    "listening",
  ]);
});

test("windowProgress bounds values inside [start, end]", () => {
  assert.equal(windowProgress(0.1, 0.25, 0.75), 0);
  assert.equal(windowProgress(0.5, 0.25, 0.75), 0.5);
  assert.equal(windowProgress(0.95, 0.25, 0.75), 1);
});

test("computeClipMaskInset reveals cleanly from initial inset to 0%", () => {
  assert.equal(computeClipMaskInset(0, 18), "inset(0% 0% 18.00% 0%)");
  assert.equal(computeClipMaskInset(0.5, 18), "inset(0% 0% 9.00% 0%)");
  assert.equal(computeClipMaskInset(1, 18), "inset(0% 0% 0.00% 0%)");
});

test("computePinnedChapterScrollY maps chapter indices accurately across pinned span", () => {
  assert.equal(computePinnedChapterScrollY(1000, 3000, 0, 5), 1000);
  assert.equal(computePinnedChapterScrollY(1000, 3000, 2, 5), 2000);
  assert.equal(computePinnedChapterScrollY(1000, 3000, 4, 5), 3000);
});
