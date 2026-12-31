/**
 * Pure 3D physical book kinematics & stacking helpers modeled after Urbanworks' monograph reader.
 *
 * A book with `spreadCount` open double spreads consists of `totalLeaves = spreadCount + 1` physical
 * hinged paper leaves:
 * - Leaf 0: Front = Hardcover Front Cover, Back = Spread 0 Left Page (Page 01)
 * - Leaf k (1 <= k < spreadCount): Front = Spread (k-1) Right Page, Back = Spread k Left Page
 * - Leaf spreadCount: Front = Final Spread Right Page, Back = Hardcover Back Cover
 *
 * `openIndex` ranges from `0` (closed on front cover) through `1..spreadCount` (open on spread `openIndex - 1`)
 * up to `spreadCount + 1` (closed on back cover).
 */

export function getTotalLeaves(spreadCount: number): number {
  return Math.max(1, spreadCount + 1);
}

export function clampOpenIndex(openIndex: number, spreadCount: number): number {
  const maxIdx = getTotalLeaves(spreadCount);
  if (openIndex < 0) return 0;
  if (openIndex > maxIdx) return maxIdx;
  return Math.round(openIndex);
}

/**
 * Computes the horizontal book shift percentage so:
 * - Closed on Front Cover (`openIndex === 0`) centers the right-half front cover (`-25%`)
 * - Open on any double spread (`1 <= openIndex <= spreadCount`) centers the full open spread (`0%`)
 * - Closed on Back Cover (`openIndex === totalLeaves`) centers the left-half back cover (`+25%`)
 */
export function computeBookCenterShiftPct(
  openIndex: number,
  spreadCount: number
): number {
  const totalLeaves = getTotalLeaves(spreadCount);
  if (openIndex <= 0) return -25;
  if (openIndex >= totalLeaves) return 25;
  return 0;
}

/**
 * Computes deterministic non-fighting z-index for every hinged leaf so:
 * - Unturned leaves on the right stack cleanly top-to-bottom (`leafIndex = openIndex` on top!)
 * - Turned leaves on the left stack cleanly top-to-bottom (`leafIndex = openIndex - 1` on top!)
 * - Currently turning leaf always clears both stacks smoothly without clipping!
 */
export function computeLeafZIndex(
  leafIndex: number,
  openIndex: number,
  totalLeaves: number,
  activeTurningLeaf: number | null
): number {
  if (activeTurningLeaf === leafIndex) {
    return totalLeaves * 3 + 10;
  }
  const isTurned = leafIndex < openIndex;
  if (isTurned) {
    // Higher leafIndex among turned leaves sits closer to the top on the LEFT side
    return 10 + leafIndex;
  }
  // Lower leafIndex among unturned leaves sits closer to the top on the RIGHT side
  return 10 + (totalLeaves - leafIndex);
}

/**
 * Computes how many pages remain stacked on left vs right outer edges for subtle 3D book thickness.
 */
export function computeStackThicknessPx(
  openIndex: number,
  spreadCount: number
): { leftPx: number; rightPx: number } {
  const total = getTotalLeaves(spreadCount);
  const clamped = clampOpenIndex(openIndex, spreadCount);
  const leftRatio = clamped / total;
  const rightRatio = (total - clamped) / total;
  return {
    leftPx: Math.round(leftRatio * 10),
    rightPx: Math.round(rightRatio * 10),
  };
}
