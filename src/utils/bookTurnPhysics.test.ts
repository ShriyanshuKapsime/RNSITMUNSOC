import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  COMPLETE_COMPENDIUM_PDF,
  RESOURCE_BOOKS,
} from "../data/resourcesBooksData.ts";
import {
  clampOpenIndex,
  computeBookCenterShiftPct,
  computeLeafZIndex,
  computeStackThicknessPx,
  getTotalLeaves,
} from "./bookTurnPhysics.ts";

test("All four RNSIT MUNSOC RoP resource books have real downloadable PDFs on disk and clean copy", () => {
  assert.equal(RESOURCE_BOOKS.length, 4);
  const pubRoot = path.resolve(process.cwd(), "public");
  const forbidden = /[—–·]/;

  const compendiumAbs = path.join(pubRoot, COMPLETE_COMPENDIUM_PDF.pdfUrl.replace(/^\//, ""));
  assert.ok(fs.existsSync(compendiumAbs), "Complete compendium PDF must exist in public/resources");

  for (const book of RESOURCE_BOOKS) {
    const abs = path.join(pubRoot, book.pdfUrl.replace(/^\//, ""));
    assert.ok(fs.existsSync(abs), `Missing book PDF on disk: ${book.pdfUrl}`);
    assert.ok(book.spreads.length >= 3, `Expected >= 3 spreads for ${book.id}`);
    assert.ok(!forbidden.test(book.coverTitle), `Forbidden dash/dot in ${book.coverTitle}`);
    assert.ok(!forbidden.test(book.coverSubtitle), `Forbidden dash/dot in ${book.coverSubtitle}`);
  }
});

test("3D book center-shift aligns closed front (-25%), open spreads (0%), and closed back (+25%)", () => {
  const spreadCount = 5;
  const totalLeaves = getTotalLeaves(spreadCount);
  assert.equal(totalLeaves, 6);

  assert.equal(computeBookCenterShiftPct(0, spreadCount), -25);
  assert.equal(computeBookCenterShiftPct(1, spreadCount), 0);
  assert.equal(computeBookCenterShiftPct(3, spreadCount), 0);
  assert.equal(computeBookCenterShiftPct(5, spreadCount), 0);
  assert.equal(computeBookCenterShiftPct(6, spreadCount), 25);
  assert.equal(clampOpenIndex(-3, spreadCount), 0);
  assert.equal(clampOpenIndex(99, spreadCount), 6);
});

test("3D book leaf z-index stacking orders turned left stack and unturned right stack without z-fighting", () => {
  const total = 6;
  const openIndex = 3; // Leaves 0,1,2 turned on left; leaves 3,4,5 unturned on right

  // On left stack, leaf 2 must sit above leaf 1 above leaf 0
  assert.ok(computeLeafZIndex(2, openIndex, total, null) > computeLeafZIndex(1, openIndex, total, null));
  assert.ok(computeLeafZIndex(1, openIndex, total, null) > computeLeafZIndex(0, openIndex, total, null));

  // On right stack, leaf 3 must sit above leaf 4 above leaf 5
  assert.ok(computeLeafZIndex(3, openIndex, total, null) > computeLeafZIndex(4, openIndex, total, null));
  assert.ok(computeLeafZIndex(4, openIndex, total, null) > computeLeafZIndex(5, openIndex, total, null));

  // Active turning leaf always clears both stacks
  assert.ok(computeLeafZIndex(3, openIndex, total, 3) > computeLeafZIndex(2, openIndex, total, 3));

  const thickStart = computeStackThicknessPx(0, 5);
  const thickEnd = computeStackThicknessPx(6, 5);
  assert.equal(thickStart.leftPx, 0);
  assert.ok(thickStart.rightPx > 0);
  assert.equal(thickEnd.rightPx, 0);
  assert.ok(thickEnd.leftPx > 0);
});
