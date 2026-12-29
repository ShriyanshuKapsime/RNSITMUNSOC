import test from "node:test";
import assert from "node:assert/strict";
import {
  clampProgress,
  computeDeckCardTransform,
  computeScrollChapterTarget,
  filterByCategory,
  getCircularOffset,
  scrollProgressToIndex,
  validateContactDraft,
  wrapIndex,
} from "./deckLogic";

test("wrapIndex loops negative and overflow indices correctly", () => {
  assert.equal(wrapIndex(0, 4), 0);
  assert.equal(wrapIndex(-1, 4), 3);
  assert.equal(wrapIndex(4, 4), 0);
  assert.equal(wrapIndex(5, 4), 1);
  assert.equal(wrapIndex(3, 0), 0);
});

test("getCircularOffset returns shortest signed distance in ring", () => {
  assert.equal(getCircularOffset(0, 0, 4), 0);
  assert.equal(getCircularOffset(1, 0, 4), 1);
  assert.equal(getCircularOffset(3, 0, 4), -1);
  assert.equal(getCircularOffset(0, 3, 4), 1);
});

test("computeDeckCardTransform highlights active card at center with top zIndex", () => {
  const active = computeDeckCardTransform(1, 1, 4);
  const next = computeDeckCardTransform(2, 1, 4);
  const prev = computeDeckCardTransform(0, 1, 4);

  assert.equal(active.isActive, true);
  assert.equal(active.x, 0);
  assert.equal(active.rotate, 0);
  assert.ok(active.zIndex > next.zIndex);
  assert.ok(next.x > 0 && next.rotate > 0);
  assert.ok(prev.x < 0 && prev.rotate < 0);
});

test("clampProgress bounds arbitrary numbers into [0, 1]", () => {
  assert.equal(clampProgress(-0.5), 0);
  assert.equal(clampProgress(0.42), 0.42);
  assert.equal(clampProgress(2.1), 1);
  assert.equal(clampProgress(Number.NaN), 0);
});

test("scrollProgressToIndex maps scroll progress accurately to slide index", () => {
  assert.equal(scrollProgressToIndex(0, 4), 0);
  assert.equal(scrollProgressToIndex(0.33, 4), 1);
  assert.equal(scrollProgressToIndex(0.67, 4), 2);
  assert.equal(scrollProgressToIndex(1, 4), 3);
  assert.equal(scrollProgressToIndex(1.5, 4), 3);
  assert.equal(scrollProgressToIndex(0.5, 1), 0);
});

test("computeScrollChapterTarget computes exact scroll positions inside sticky tracks", () => {
  assert.equal(computeScrollChapterTarget(1000, 1500, 0, 4), 1000);
  assert.equal(computeScrollChapterTarget(1000, 1500, 1, 4), 1500);
  assert.equal(computeScrollChapterTarget(1000, 1500, 3, 4), 2500);
});

test("filterByCategory filters cleanly and preserves All", () => {
  const sample = [
    { id: "1", category: "MUN" },
    { id: "2", category: "Quiz" },
    { id: "3", category: "Impact" },
  ];
  assert.equal(filterByCategory(sample, "All").length, 3);
  assert.deepEqual(
    filterByCategory(sample, "MUN").map((x) => x.id),
    ["1"]
  );
});

test("validateContactDraft enforces required fields and email format", () => {
  const invalid = validateContactDraft({
    name: "A",
    email: "not-an-email",
    topic: "General",
    message: "Hi",
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.message);

  const valid = validateContactDraft({
    name: "Aarav Rao",
    email: "aarav@example.com",
    topic: "Join Society",
    message: "I would love to join the Delegation & Debate wing.",
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});
