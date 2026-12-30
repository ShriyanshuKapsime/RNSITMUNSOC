import assert from "node:assert/strict";
import test from "node:test";
import {
  ALL_CORE_COMMITTEE_MEMBERS,
  CORE_COMMITTEE_LEADERS,
  CORE_COMMITTEE_SECRETARIAT,
  SIX_COMMITTEES_ROSTER,
} from "../data/teamData.ts";
import {
  getCommitteeBatchCount,
  getCommitteeBatchMembers,
  getDesktopStageSlots,
  normalizeBatchIndex,
} from "./committeeStage.ts";
import {
  buildClippedBrushDashArray,
  computeSmoothRevealFactor,
} from "./coreThreadPath.ts";

test("Core Committee maintains exact 18-member count with President & Vice President apex hierarchy", () => {
  assert.equal(ALL_CORE_COMMITTEE_MEMBERS.length, 18);
  assert.equal(CORE_COMMITTEE_LEADERS.length, 2);
  assert.equal(CORE_COMMITTEE_SECRETARIAT.length, 16);
  assert.equal(CORE_COMMITTEE_LEADERS[0].coreTier, "president");
  assert.equal(CORE_COMMITTEE_LEADERS[0].name, "Nikhil Nayak");
  assert.equal(CORE_COMMITTEE_LEADERS[1].coreTier, "vice-president");
  assert.equal(CORE_COMMITTEE_LEADERS[1].name, "V Koushik");
});

test("Six Committees roster contains exactly 6 committees with variable sizes (3 to 30+), each led by a Team Lead", () => {
  assert.equal(SIX_COMMITTEES_ROSTER.length, 6);
  for (const committee of SIX_COMMITTEES_ROSTER) {
    assert.ok(committee.members.length >= 3, `${committee.name} should have lead + members`);
    assert.equal(
      committee.members[0].isLead,
      true,
      `${committee.name} first slot must be its Team Lead`
    );
  }
  const debate = SIX_COMMITTEES_ROSTER.find((c) => c.id === "debate");
  const design = SIX_COMMITTEES_ROSTER.find((c) => c.id === "design");
  assert.ok(debate && debate.members.length > 30, "Delegation & Debate should support 30+ members");
  assert.equal(design?.members.length, 3, "Editing & Design should have 3 members");
});

test("Committee stage batching & adaptive constellations handle 3-member and 32-member committees cleanly", () => {
  const debate = SIX_COMMITTEES_ROSTER[0];
  const design = SIX_COMMITTEES_ROSTER[1];

  assert.equal(getCommitteeBatchCount(design.members.length), 1);
  assert.equal(getCommitteeBatchCount(debate.members.length), 7);
  assert.equal(normalizeBatchIndex(-1, 7), 6);
  assert.equal(normalizeBatchIndex(7, 7), 0);

  const lastDebateBatch = getCommitteeBatchMembers(debate.members, 6);
  assert.equal(lastDebateBatch.length, 2);
  assert.equal(getDesktopStageSlots(lastDebateBatch.length, 6).length, 2);
  assert.equal(getDesktopStageSlots(design.members.length, 1).length, 3);
  assert.equal(getDesktopStageSlots(5, 0).length, 5);
});

test("Painterly brushstroke dash clipping never leaks past revealedLen and smooth reveal stays continuous", () => {
  assert.equal(buildClippedBrushDashArray([100, 80], 0, 0), "0 12000");

  const dashStr = buildClippedBrushDashArray([100, 80], 230, 0, 9999);
  const nums = dashStr.split(" ").map(Number);
  // Sum of drawn + gap segments before the trailing hide gap must equal 230
  assert.equal(nums[nums.length - 1] >= 9999, true);
  const visibleSum = nums.slice(0, -1).reduce((a, b) => a + b, 0);
  assert.equal(visibleSum, 230);

  // Smooth cubic reveal starts at 0, reaches ~0.5 at midpoint, and settles at 1
  assert.equal(computeSmoothRevealFactor(0.0, 0.2, 0.04, 0.08), 0);
  assert.ok(Math.abs(computeSmoothRevealFactor(0.2, 0.2, 0.04, 0.08) - 0.5) < 1e-9);
  assert.equal(computeSmoothRevealFactor(0.3, 0.2, 0.04, 0.08), 1);
});
