/**
 * Pure helpers for split-text line choreography, image clip-path masks, and staggered timings.
 */

export function splitTextIntoLines(text: string): string[] {
  return text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function splitWords(text: string): string[] {
  return text
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0);
}

/**
 * Compute normalized sub-window progress [0..1] inside a global scroll timeline progress.
 */
export function windowProgress(
  globalProgress: number,
  start: number,
  end: number
): number {
  if (end <= start) return globalProgress >= end ? 1 : 0;
  return Math.max(0, Math.min(1, (globalProgress - start) / (end - start)));
}

/**
 * Map progress [0..1] to an editorial CSS clip-path inset percentage for smooth bottom-up mask reveals.
 */
export function computeClipMaskInset(progress: number, initialBottomPercent = 14): string {
  const clamped = Math.max(0, Math.min(1, progress));
  const bottom = initialBottomPercent * (1 - clamped);
  return `inset(0% 0% ${bottom.toFixed(2)}% 0%)`;
}

/**
 * Compute target scroll position for jumping directly to a chapter inside a GSAP pinned section.
 */
export function computePinnedChapterScrollY(
  triggerStart: number,
  triggerEnd: number,
  chapterIndex: number,
  totalChapters: number
): number {
  if (totalChapters <= 1) return Math.max(0, Math.round(triggerStart));
  const idx = Math.max(0, Math.min(totalChapters - 1, chapterIndex));
  const span = Math.max(0, triggerEnd - triggerStart);
  const ratio = idx / (totalChapters - 1);
  return Math.max(0, Math.round(triggerStart + span * ratio));
}
