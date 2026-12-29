import assert from "node:assert/strict";
import test from "node:test";
import {
  MUNSOC_LETTER_PERCHES,
  computeLetterPerchPoint,
  computeSemicirclePoint,
  evaluateFlightArc,
  pickNextRandomLetterIndex,
} from "./doveFlight.ts";

test("computeSemicirclePoint rises symmetrically to apex at progress = 0.5", () => {
  const rect = { left: 100, top: 200, width: 760, height: 265 };
  const left = computeSemicirclePoint(rect, 0);
  const apex = computeSemicirclePoint(rect, 0.5);
  const right = computeSemicirclePoint(rect, 1);

  assert.ok(apex.y < left.y && apex.y < right.y, "apex should be higher than both ends");
  assert.ok(Math.abs(left.y - right.y) < 0.01, "left and right endpoints should be symmetrical");
  assert.ok(Math.abs(apex.x - (rect.left + rect.width / 2)) < 0.01, "apex x should sit at center");
  assert.ok(Math.abs(apex.tangentRad) < 0.001, "tangent at apex should be horizontal");
});

test("pickNextRandomLetterIndex always returns a valid different MUNSOC letter index", () => {
  for (let current = 0; current < MUNSOC_LETTER_PERCHES.length; current++) {
    for (const r of [0, 0.19, 0.42, 0.77, 0.999]) {
      const next = pickNextRandomLetterIndex(current, r);
      assert.ok(next >= 0 && next < MUNSOC_LETTER_PERCHES.length);
      assert.notEqual(next, current, "next letter must differ from current perched letter");
    }
  }
});

test("evaluateFlightArc starts at start, arcs higher at midpoint, and lands cleanly at end", () => {
  const start = { x: 200, y: 400 };
  const end = { x: 700, y: 410 };
  const p0 = evaluateFlightArc(start, end, 0, 120);
  const pMid = evaluateFlightArc(start, end, 0.5, 120);
  const p1 = evaluateFlightArc(start, end, 1, 120);

  assert.ok(Math.abs(p0.x - start.x) < 0.01 && Math.abs(p0.y - start.y) < 0.01);
  assert.ok(Math.abs(p1.x - end.x) < 0.01 && Math.abs(p1.y - end.y) < 0.01);
  assert.ok(pMid.y < Math.min(start.y, end.y) - 40, "midpoint should soar cleanly above both letters");
});

test("computeLetterPerchPoint orders M through C monotonically left-to-right", () => {
  const wordRect = { left: 60, top: 300, width: 1220, height: 270 };
  let prevX = -Infinity;
  for (let i = 0; i < MUNSOC_LETTER_PERCHES.length; i++) {
    const pt = computeLetterPerchPoint(wordRect, i, 120, 1);
    assert.ok(pt.x > prevX, `letter ${MUNSOC_LETTER_PERCHES[i].letter} should sit to the right of previous`);
    prevX = pt.x;
  }
});
