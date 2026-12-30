import type { TeamMember } from "../data/teamData";

export const STAGE_BATCH_SIZE = 5;

export interface DesktopStageSlot {
  /** Tailwind absolute positioning & width classes on the desktop "Our Team" stage */
  posClass: string;
  /** Subtle scroll parallax shift amplitude in px */
  parallaxY: number;
  /** Optional subtle architectural poise angle in deg (0 to ±1 deg, matching video cleanliness) */
  restRotateDeg: number;
}

/**
 * Three subtly varied 5-slot constellations modeled directly on the video's
 * Designers / Developers / 3D Artists compositions so switching committees or
 * batches feels organically art-directed rather than rigidly identical.
 */
const FIVE_SLOT_PRESETS: readonly (readonly DesktopStageSlot[])[] = [
  // Preset A — Designers composition (video 00:02.000)
  [
    { posClass: "top-[4%] left-[21%] w-[24%]", parallaxY: -18, restRotateDeg: 0 },
    { posClass: "top-[2%] right-[3%] w-[22%]", parallaxY: 20, restRotateDeg: 0 },
    { posClass: "top-[33%] left-[49%] w-[22%]", parallaxY: -14, restRotateDeg: 0 },
    { posClass: "bottom-[10%] left-[9%] w-[23.5%]", parallaxY: 18, restRotateDeg: 0 },
    { posClass: "bottom-[3%] right-[3%] w-[21.5%]", parallaxY: -16, restRotateDeg: 0 },
  ],
  // Preset B — Developers composition (video 00:03.500)
  [
    { posClass: "top-[12%] left-[19%] w-[23.5%]", parallaxY: -16, restRotateDeg: 0 },
    { posClass: "top-[2%] right-[2%] w-[22.5%]", parallaxY: 18, restRotateDeg: 0 },
    { posClass: "top-[24%] left-[47%] w-[22%]", parallaxY: -18, restRotateDeg: 0 },
    { posClass: "bottom-[15%] left-[5%] w-[23%]", parallaxY: 16, restRotateDeg: 0 },
    { posClass: "bottom-[3%] right-[3%] w-[22%]", parallaxY: -14, restRotateDeg: 0 },
  ],
  // Preset C — 3D Artists composition (video 00:05.000)
  [
    { posClass: "top-[4%] left-[22%] w-[23.5%]", parallaxY: -20, restRotateDeg: 0 },
    { posClass: "top-[2%] right-[5%] w-[22%]", parallaxY: 16, restRotateDeg: 0 },
    { posClass: "top-[38%] left-[48%] w-[22.5%]", parallaxY: -16, restRotateDeg: 0 },
    { posClass: "bottom-[11%] left-[11%] w-[23%]", parallaxY: 20, restRotateDeg: 0 },
    { posClass: "bottom-[4%] right-[2%] w-[21.5%]", parallaxY: -14, restRotateDeg: 0 },
  ],
];

/** Balanced constellations for smaller committees or final batches (< 5 members) */
const COMPACT_SLOT_CONSTELLATIONS: Record<number, readonly DesktopStageSlot[]> = {
  1: [{ posClass: "top-[20%] left-[37%] w-[26.5%]", parallaxY: -14, restRotateDeg: 0 }],
  2: [
    { posClass: "top-[10%] left-[22%] w-[25.5%]", parallaxY: -16, restRotateDeg: 0 },
    { posClass: "bottom-[12%] right-[13%] w-[25%]", parallaxY: 16, restRotateDeg: 0 },
  ],
  // 3 members (e.g. Editing & Design): balanced asymmetrical editorial triangle over "Our Team"
  3: [
    { posClass: "top-[5%] left-[20%] w-[25.5%]", parallaxY: -18, restRotateDeg: 0 },
    { posClass: "top-[9%] right-[5%] w-[24%]", parallaxY: 18, restRotateDeg: 0 },
    { posClass: "bottom-[9%] left-[36%] w-[24.5%]", parallaxY: -14, restRotateDeg: 0 },
  ],
  4: [
    { posClass: "top-[5%] left-[20%] w-[24.5%]", parallaxY: -18, restRotateDeg: 0 },
    { posClass: "top-[4%] right-[4%] w-[23%]", parallaxY: 18, restRotateDeg: 0 },
    { posClass: "bottom-[10%] left-[10%] w-[24%]", parallaxY: 16, restRotateDeg: 0 },
    { posClass: "bottom-[7%] right-[10%] w-[23.5%]", parallaxY: -16, restRotateDeg: 0 },
  ],
};

export function getCommitteeBatchCount(totalMembers: number, batchSize = STAGE_BATCH_SIZE): number {
  if (totalMembers <= 0) return 1;
  return Math.max(1, Math.ceil(totalMembers / batchSize));
}

export function normalizeBatchIndex(pageIndex: number, totalPages: number): number {
  if (totalPages <= 1) return 0;
  return ((pageIndex % totalPages) + totalPages) % totalPages;
}

export function getCommitteeBatchMembers(
  members: readonly TeamMember[],
  pageIndex: number,
  batchSize = STAGE_BATCH_SIZE
): readonly TeamMember[] {
  const totalPages = getCommitteeBatchCount(members.length, batchSize);
  const safePage = normalizeBatchIndex(pageIndex, totalPages);
  const start = safePage * batchSize;
  return members.slice(start, start + batchSize);
}

export function getDesktopStageSlots(
  memberCount: number,
  variantSeed: number
): readonly DesktopStageSlot[] {
  const clamped = Math.max(1, Math.min(STAGE_BATCH_SIZE, memberCount));
  if (clamped < STAGE_BATCH_SIZE) {
    return COMPACT_SLOT_CONSTELLATIONS[clamped];
  }
  const presetIdx = Math.abs(variantSeed) % FIVE_SLOT_PRESETS.length;
  return FIVE_SLOT_PRESETS[presetIdx];
}
