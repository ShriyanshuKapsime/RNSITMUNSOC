export interface PillRect {
  left: number;
  width: number;
}

/**
 * Compute the intermediate "sticky stretch" capsule rect as the active nav pill
 * bridges from the departing tab (`from`) to the destination tab (`to`):
 * - The leading edge shoots immediately to the destination tab's outer edge.
 * - The trailing edge clings momentarily near the departing tab (`trailRelease = 0.14`)
 *   before snapping cleanly into `to` during Phase 2.
 */
export function computeStickyPillStretch(
  from: PillRect,
  to: PillRect,
  trailRelease = 0.14
): PillRect {
  const fromRight = from.left + from.width;
  const toRight = to.left + to.width;

  if (Math.abs(to.left - from.left) < 1 && Math.abs(to.width - from.width) < 1) {
    return { left: to.left, width: to.width };
  }

  if (to.left >= from.left) {
    // Gliding right: leading right edge grabs `toRight`, trailing left edge sticks near `from.left`
    const stretchLeft = from.left + (to.left - from.left) * trailRelease;
    return {
      left: stretchLeft,
      width: Math.max(to.width, toRight - stretchLeft),
    };
  }

  // Gliding left: leading left edge grabs `to.left`, trailing right edge sticks near `fromRight`
  const stretchRight = fromRight - (fromRight - toRight) * trailRelease;
  return {
    left: to.left,
    width: Math.max(to.width, stretchRight - to.left),
  };
}

/** Returns +1 when moving rightward across committee tabs, -1 when moving leftward. */
export function getCommitteeSwitchDirection(fromIndex: number, toIndex: number): 1 | -1 {
  return toIndex >= fromIndex ? 1 : -1;
}
