import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { getResponsiveSrcSet, getThumbUrl } from "./responsiveImage";
import { toViewportRect } from "./scrollAnchors";

test("toViewportRect converts document coords to viewport coords without DOM reads", () => {
  const doc = { left: 40, top: 1850, right: 640, bottom: 2450, width: 600, height: 600 };
  const vp = toViewportRect(doc, 1200);
  assert.equal(vp.left, 40);
  assert.equal(vp.top, 650);
  assert.equal(vp.bottom, 1250);
  assert.equal(vp.width, 600);
  assert.equal(vp.height, 600);
});

test("getResponsiveSrcSet maps large event photos to verified 800w Retina thumbs on disk", () => {
  const sample = "/photos/journey/rnsmun-2026.webp";
  const thumb = getThumbUrl(sample);
  assert.equal(thumb, "/photos/thumbs/journey/rnsmun-2026.webp");

  const srcSet = getResponsiveSrcSet(sample);
  assert.ok(srcSet && srcSet.includes("800w") && srcSet.includes(sample));

  const diskThumb = path.join(process.cwd(), "public", thumb.replace(/^\//, ""));
  assert.ok(fs.existsSync(diskThumb), `Expected thumb to exist on disk: ${diskThumb}`);
});

test("getResponsiveSrcSet leaves compact or non-cataloged assets untouched", () => {
  assert.equal(getThumbUrl("/photos/team/president.webp"), "/photos/team/president.webp");
  assert.equal(getResponsiveSrcSet("/photos/team/president.webp"), undefined);
});
