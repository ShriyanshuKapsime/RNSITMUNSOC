export interface DeckTransform {
  x: number;
  y: number;
  rotate: number;
  scale: number;
  opacity: number;
  zIndex: number;
  isActive: boolean;
}

export interface ContactDraft {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactDraft, string>>;
}

/**
 * Wrap an index cleanly around [0, total - 1].
 */
export function wrapIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return ((index % total) + total) % total;
}

/**
 * Shortest circular offset from activeIndex to cardIndex in [-floor(total/2), floor(total/2)].
 */
export function getCircularOffset(cardIndex: number, activeIndex: number, total: number): number {
  if (total <= 1) return 0;
  const raw = wrapIndex(cardIndex - activeIndex, total);
  if (raw > total / 2) {
    return raw - total;
  }
  return raw;
}

/**
 * Compute deterministic CSS transform parameters for a fanned dossier deck.
 */
export function computeDeckCardTransform(
  cardIndex: number,
  activeIndex: number,
  total: number
): DeckTransform {
  const offset = getCircularOffset(cardIndex, activeIndex, total);
  const absOffset = Math.abs(offset);

  if (absOffset === 0) {
    return {
      x: 0,
      y: 0,
      rotate: 0,
      scale: 1,
      opacity: 1,
      zIndex: 30,
      isActive: true,
    };
  }

  if (absOffset === 1) {
    const dir = offset > 0 ? 1 : -1;
    return {
      x: dir * 36,
      y: 12,
      rotate: dir * 3.5,
      scale: 0.94,
      opacity: 0.9,
      zIndex: 20,
      isActive: false,
    };
  }

  if (absOffset === 2) {
    const dir = offset > 0 ? 1 : -1;
    return {
      x: dir * 64,
      y: 24,
      rotate: dir * 6.5,
      scale: 0.88,
      opacity: 0.65,
      zIndex: 10,
      isActive: false,
    };
  }

  const dir = offset > 0 ? 1 : -1;
  return {
    x: dir * 82,
    y: 32,
    rotate: dir * 9,
    scale: 0.82,
    opacity: 0,
    zIndex: 1,
    isActive: false,
  };
}

/**
 * Clamp normalized scroll progress between 0 and 1.
 */
export function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/**
 * Map normalized scroll progress [0..1] to a discrete active slide index [0..total-1].
 */
export function scrollProgressToIndex(progress: number, total: number): number {
  if (total <= 1) return 0;
  const clamped = clampProgress(progress);
  return Math.min(total - 1, Math.round(clamped * (total - 1)));
}

/**
 * Compute target scrollTop offset to land squarely on a given chapter index inside a sticky track.
 */
export function computeScrollChapterTarget(
  sectionTop: number,
  scrollableHeight: number,
  chapterIndex: number,
  total: number
): number {
  if (total <= 1) return Math.max(0, sectionTop);
  const clampedIndex = Math.max(0, Math.min(total - 1, chapterIndex));
  const ratio = clampedIndex / (total - 1);
  return Math.max(0, Math.round(sectionTop + scrollableHeight * ratio));
}

/**
 * Filter a list of categorized items while returning "All" intact.
 */
export function filterByCategory<T extends { category: string }>(
  items: readonly T[],
  category: string
): T[] {
  if (category === "All") return [...items];
  return items.filter((item) => item.category === category);
}

/**
 * Validate contact inquiry fields before displaying confirmation.
 */
export function validateContactDraft(draft: ContactDraft): ContactValidationResult {
  const errors: Partial<Record<keyof ContactDraft, string>> = {};
  const name = draft.name.trim();
  const email = draft.email.trim();
  const message = draft.message.trim();

  if (name.length < 2) {
    errors.name = "Please enter your name.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (message.length < 10) {
    errors.message = "Please write a short message (at least 10 characters).";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
