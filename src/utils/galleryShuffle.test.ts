import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { GALLERY_PLATES } from "../data/societyData.ts";
import { pickRandomizedGalleryBatch, shuffleArray } from "./galleryShuffle.ts";

test("GALLERY_PLATES includes all newly added event photographs and every WebP exists on disk", () => {
  const pubRoot = path.resolve(process.cwd(), "public");
  const images = new Set(GALLERY_PLATES.map((p) => p.image));

  // Verify every newly added event family is represented in the unified gallery
  for (const required of [
    "/photos/events/inauguration/01.webp",
    "/photos/events/atlas-2024/01.webp",
    "/photos/events/atlas-2025/01.webp",
    "/photos/events/atlas-2025/09.webp",
    "/photos/events/nexus-2024/05.webp",
    "/photos/events/nexus-2025/05.webp",
    "/photos/events/pedaluru/01.webp",
    "/photos/drive/rnsmun-13.webp",
    "/photos/drive/kadlekayi-parishe-09.webp",
  ]) {
    assert.ok(images.has(required), `Missing ${required} in GALLERY_PLATES`);
  }

  for (const plate of GALLERY_PLATES) {
    const abs = path.join(pubRoot, plate.image.replace(/^\//, ""));
    assert.ok(fs.existsSync(abs), `Missing gallery file on disk: ${plate.image}`);
  }
});

test("shuffleArray and pickRandomizedGalleryBatch produce randomized unique selections", () => {
  let seed = 42;
  const seededRng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const shuffled = shuffleArray(GALLERY_PLATES, seededRng);
  assert.equal(shuffled.length, GALLERY_PLATES.length);
  assert.notDeepEqual(
    shuffled.map((p) => p.id),
    GALLERY_PLATES.map((p) => p.id),
    "Shuffled order should differ from source order"
  );

  const batch = pickRandomizedGalleryBatch(GALLERY_PLATES, 24, seededRng);
  assert.equal(batch.length, 24);
  assert.equal(new Set(batch.map((p) => p.id)).size, 24, "Batch must contain strictly unique plates");
});
