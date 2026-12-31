import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  EVENTS_TIMELINE_CHAPTERS,
  OTHER_SOCIETY_EVENTS,
} from "../data/eventsTimelineData.ts";
import {
  buildTaperedRayPolygonPath,
  evaluateRayYAtX,
  type CubicBezier2D,
} from "./eventsRayGeometry.ts";
import { createInitialScaleState, stepScalePhysics } from "./springPhysics.ts";

const EVENTS_RAY: CubicBezier2D = {
  p0: [1345.9, 289.6],
  p1: [1110, 365],
  p2: [650, 495],
  p3: [-30, 526],
};

test("Events timeline flows chronologically outward from Lady Justice with pure flagship event content", () => {
  assert.equal(EVENTS_TIMELINE_CHAPTERS.length, 5);
  assert.deepEqual(
    EVENTS_TIMELINE_CHAPTERS.map((c) => c.title),
    ["Inauguration", "NEXUS", "ATLAS", "RNSMUN", "Kadalekayi Parishe"]
  );
  assert.deepEqual(
    EVENTS_TIMELINE_CHAPTERS.map((c) => c.side),
    ["up", "down", "up", "down", "up"]
  );
  assert.deepEqual(
    EVENTS_TIMELINE_CHAPTERS.map((c) => c.rayOrder),
    [1, 2, 3, 4, 5]
  );

  const parishe = EVENTS_TIMELINE_CHAPTERS.find((c) => c.id === "kadalekayi-parishe");
  assert.equal(parishe?.editions.length, 1);
  assert.equal(parishe?.editions[0].id, "kadalekayi-2026");

  const inauguration = EVENTS_TIMELINE_CHAPTERS.find((c) => c.id === "inauguration");
  assert.equal(inauguration?.editions.length, 1);

  const nexus = EVENTS_TIMELINE_CHAPTERS.find((c) => c.id === "nexus");
  assert.deepEqual(
    nexus?.editions.map((e) => e.id),
    ["nexus-3", "nexus-2", "nexus-1"]
  );

  const atlas = EVENTS_TIMELINE_CHAPTERS.find((c) => c.id === "atlas");
  assert.deepEqual(
    atlas?.editions.map((e) => e.id),
    ["atlas-2", "atlas-1"]
  );
  const atlas2 = atlas?.editions.find((e) => e.id === "atlas-2");
  assert.equal(atlas2?.gallery.length, 9);
  assert.ok(
    atlas2?.gallery.every((g) => g.startsWith("/photos/events/atlas-2025/")),
    "Atlas 2.0 must use strictly Atlas 2.0 photos"
  );

  // Strictly three Other Initiatives below the ray: First General Meeting, Stormwater Drain Audit, Pedaluru Mobility Drive
  assert.deepEqual(
    OTHER_SOCIETY_EVENTS.map((e) => e.id),
    ["first-general-meeting", "stormwater-audits", "pedaluru-cycling"]
  );
  const pedaluru = OTHER_SOCIETY_EVENTS.find((e) => e.id === "pedaluru-cycling");
  assert.deepEqual(pedaluru?.gallery, ["/photos/events/pedaluru/01.webp"]);

  for (let i = 1; i < EVENTS_TIMELINE_CHAPTERS.length; i++) {
    assert.ok(
      EVENTS_TIMELINE_CHAPTERS[i].anchorX < EVENTS_TIMELINE_CHAPTERS[i - 1].anchorX,
      "Each subsequent ray milestone should move monotonically leftward from Lady Justice"
    );
  }
});

test("All flagship and other event copy omits em dashes, en dashes, and middle dots and references real WebP files", () => {
  const forbidden = /[—–·]/;
  const pubRoot = path.resolve(process.cwd(), "public");

  const verifyAsset = (webPath: string) => {
    const abs = path.join(pubRoot, webPath.replace(/^\//, ""));
    assert.ok(fs.existsSync(abs), `Missing referenced event image on disk: ${webPath}`);
  };

  for (const ch of EVENTS_TIMELINE_CHAPTERS) {
    for (const txt of [ch.title, ch.yearLabel, ch.editionsBadge, ch.categoryLabel, ch.shortLine]) {
      assert.ok(!forbidden.test(txt), `Forbidden punctuation found in chapter "${txt}"`);
    }
    verifyAsset(ch.coverImage);
    for (const ed of ch.editions) {
      for (const txt of [ed.label, ed.year, ed.dateLabel, ed.location, ed.highlightMeta, ed.summary, ed.details]) {
        assert.ok(!forbidden.test(txt), `Forbidden punctuation found in edition "${txt}"`);
      }
      verifyAsset(ed.image);
      assert.ok(ed.gallery.length >= 3, `Expected rich gallery for ${ed.id}`);
      for (const g of ed.gallery) verifyAsset(g);
    }
  }

  for (const item of OTHER_SOCIETY_EVENTS) {
    for (const txt of [
      item.title,
      item.yearLabel,
      item.categoryLabel,
      item.dateLabel,
      item.location,
      item.highlightMeta,
      item.shortLine,
      item.summary,
      item.details,
    ]) {
      assert.ok(!forbidden.test(txt), `Forbidden punctuation found in other event "${txt}"`);
    }
    verifyAsset(item.coverImage);
    for (const g of item.gallery) verifyAsset(g);
  }
});

test("All five compact 250px desktop plates fit strictly inside the single 1600x840 viewport without overlapping ray or masthead", () => {
  const halfW = 125;
  const approxCardH = 224;
  for (const ch of EVENTS_TIMELINE_CHAPTERS) {
    const rayCenterY = evaluateRayYAtX(EVENTS_RAY, ch.anchorX);
    if (ch.side === "up") {
      const cardBottomY = rayCenterY - ch.stemGap;
      const cardTopY = cardBottomY - approxCardH;
      const rayTopAtRightCorner = evaluateRayYAtX(EVENTS_RAY, ch.anchorX + halfW) - 18;
      assert.ok(
        rayTopAtRightCorner - cardBottomY >= 8,
        `${ch.title} right corner too close to ray: ${(rayTopAtRightCorner - cardBottomY).toFixed(1)}px`
      );
      assert.ok(cardTopY >= 60, `${ch.title} overflows top of single screen: top=${cardTopY.toFixed(1)}`);
      if (ch.id === "kadalekayi-parishe") {
        // Masthead ends cleanly at y <= 145px -> guarantee >80px pure breathing air below OUR JOURNEY!
        assert.ok(
          cardTopY >= 225,
          `Kadalekayi Parishe too close to OUR JOURNEY masthead: top=${cardTopY.toFixed(1)}`
        );
      }
    } else {
      const cardTopY = rayCenterY + ch.stemGap;
      const cardBottomY = cardTopY + approxCardH;
      const rayBottomAtLeftCorner = evaluateRayYAtX(EVENTS_RAY, ch.anchorX - halfW) + 24;
      assert.ok(
        cardTopY - rayBottomAtLeftCorner >= 8,
        `${ch.title} left corner too close to ray/meridian: ${(cardTopY - rayBottomAtLeftCorner).toFixed(1)}px`
      );
      assert.ok(
        cardBottomY <= 810,
        `${ch.title} overflows bottom of single screen: bottom=${cardBottomY.toFixed(1)}`
      );
    }
  }
});

test("Lady Justice unveiled scale stays biased toward the Events side even after user taps the opposite pan", () => {
  const eventsBiasDeg = -13.5;
  let state = createInitialScaleState();

  for (let i = 0; i < 180; i++) {
    state = stepScalePhysics(state, eventsBiasDeg, 0, 1 / 60);
  }
  assert.ok(state.beamAngle < -10, `Expected scale tilted toward events (<-10°), got ${state.beamAngle}`);

  state = stepScalePhysics(state, eventsBiasDeg, 85, 1 / 60);
  for (let i = 0; i < 240; i++) {
    state = stepScalePhysics(state, eventsBiasDeg, 0, 1 / 60);
  }
  assert.ok(
    state.beamAngle < -11,
    `Scale must inevitably re-tilt toward Events side (<-11°), settled at ${state.beamAngle}`
  );
});

test("Lady Justice ray cubic Bézier evaluator and tapered brush polygon produce valid smooth geometry", () => {
  const yRight = evaluateRayYAtX(EVENTS_RAY, 964);
  const yMid = evaluateRayYAtX(EVENTS_RAY, 608);
  const yLeft = evaluateRayYAtX(EVENTS_RAY, 162);

  assert.ok(yRight > 289.6 && yRight < yMid, "Ray sweeps gently downward from Lady Justice eye");
  assert.ok(yMid < yLeft && yLeft <= 530, "Ray continues gracefully toward left edge");

  const poly = buildTaperedRayPolygonPath(EVENTS_RAY, 4, 19, 32);
  assert.ok(poly.startsWith("M ") && poly.endsWith(" Z"));
});
