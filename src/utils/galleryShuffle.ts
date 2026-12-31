import type { GalleryPlate } from "../data/societyData";

/**
 * Unbiased Fisher-Yates shuffle returning a new array without mutating the source.
 */
export function shuffleArray<T>(
  items: readonly T[],
  rng: () => number = Math.random
): T[] {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = result[i];
    result[i] = result[j];
    result[j] = tmp;
  }
  return result;
}

/**
 * Picks a randomized, non-duplicate batch of gallery photographs across events
 * while avoiding consecutive photos from the exact same event where possible.
 */
export function pickRandomizedGalleryBatch(
  plates: readonly GalleryPlate[],
  count: number,
  rng: () => number = Math.random
): GalleryPlate[] {
  if (plates.length === 0 || count <= 0) return [];
  const shuffled = shuffleArray(plates, rng);
  const target = Math.min(count, shuffled.length);

  // Greedily reduce immediate same-event adjacency while preserving randomness
  const picked: GalleryPlate[] = [];
  const pool = shuffled.slice();
  while (picked.length < target && pool.length > 0) {
    const prevTag = picked[picked.length - 1]?.eventTag;
    const altIdx = prevTag ? pool.findIndex((p) => p.eventTag !== prevTag) : 0;
    const takeIdx = altIdx >= 0 ? altIdx : 0;
    picked.push(pool.splice(takeIdx, 1)[0]);
  }
  return picked;
}
