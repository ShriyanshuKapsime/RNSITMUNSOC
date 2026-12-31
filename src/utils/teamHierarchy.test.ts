import assert from "node:assert/strict";
import test from "node:test";
import {
  ALL_CORE_COMMITTEE_MEMBERS,
  COMMITTEES_ROSTER,
  CORE_COMMITTEE_LEADERS,
  CORE_COMMITTEE_SECRETARIAT,
} from "../data/teamData.ts";
import {
  buildClippedBrushDashArray,
  computeSmoothRevealFactor,
} from "./coreThreadPath.ts";
import {
  computeStickyPillStretch,
  getCommitteeSwitchDirection,
} from "./committeeTransition.ts";

test("Core Committee maintains exact 18-member count with President & Vice President apex hierarchy", () => {
  assert.equal(ALL_CORE_COMMITTEE_MEMBERS.length, 18);
  assert.equal(CORE_COMMITTEE_LEADERS.length, 2);
  assert.equal(CORE_COMMITTEE_SECRETARIAT.length, 16);
  assert.equal(CORE_COMMITTEE_LEADERS[0].coreTier, "president");
  assert.equal(CORE_COMMITTEE_LEADERS[0].name, "Nikhil Nayak");
  assert.equal(CORE_COMMITTEE_LEADERS[1].coreTier, "vice-president");
  assert.equal(CORE_COMMITTEE_LEADERS[1].name, "V Koushik");
});

test("Four Committees roster maps all real 2026-27 members with alternating Maroon/Blue themes, real Leads, and placeholders for missing photos", () => {
  assert.equal(COMMITTEES_ROSTER.length, 4);
  assert.deepEqual(
    COMMITTEES_ROSTER.map((c) => c.name),
    ["Delegation & Debate", "Technical", "Documentation", "E&D & Photography"]
  );
  assert.deepEqual(
    COMMITTEES_ROSTER.map((c) => c.cardTheme),
    ["maroon", "blue", "maroon", "blue"]
  );
  assert.equal(COMMITTEES_ROSTER[0].overlayLayout, "wall");
  assert.equal(COMMITTEES_ROSTER[0].members.length, 35);
  assert.equal(COMMITTEES_ROSTER[1].members.length, 4);
  assert.equal(COMMITTEES_ROSTER[2].members.length, 3);
  assert.equal(COMMITTEES_ROSTER[3].members.length, 5);

  const delegationWithPhotos = COMMITTEES_ROSTER[0].members.filter((m) => Boolean(m.photo)).length;
  const delegationPlaceholders = COMMITTEES_ROSTER[0].members.filter((m) => !m.photo).length;
  assert.equal(delegationWithPhotos, 30); // Head Vachan + 29 uploaded delegate portraits
  assert.equal(delegationPlaceholders, 5); // 5 delegates without uploaded photo rendered with real names

  for (const committee of COMMITTEES_ROSTER) {
    assert.equal(
      committee.members[0].isLead,
      true,
      `${committee.name} first slot must be its Lead`
    );
    assert.ok(
      committee.members[0].photo,
      `${committee.name} lead must have a portrait photo linked`
    );
    for (const member of committee.members) {
      assert.notEqual(
        member.name,
        "Committee Member",
        `${committee.name} should use real member names, not generic labels`
      );
    }
  }
});

test("Painterly brushstroke dash clipping never leaks past revealedLen and smooth reveal stays continuous", () => {
  assert.equal(buildClippedBrushDashArray([100, 80], 0, 0), "0 12000");

  const dashStr = buildClippedBrushDashArray([100, 80], 230, 0, 9999);
  const nums = dashStr.split(" ").map(Number);
  assert.equal(nums[nums.length - 1] >= 9999, true);
  const visibleSum = nums.slice(0, -1).reduce((a, b) => a + b, 0);
  assert.equal(visibleSum, 230);

  assert.equal(computeSmoothRevealFactor(0.0, 0.2, 0.04, 0.08), 0);
  assert.ok(Math.abs(computeSmoothRevealFactor(0.2, 0.2, 0.04, 0.08) - 0.5) < 1e-9);
  assert.equal(computeSmoothRevealFactor(0.3, 0.2, 0.04, 0.08), 1);
});

test("Sticky committee nav pill stretches smoothly toward destination in both directions", () => {
  const tabA = { left: 4, width: 150 };
  const tabB = { left: 162, width: 96 };

  const rightStretch = computeStickyPillStretch(tabA, tabB);
  assert.ok(rightStretch.left > tabA.left && rightStretch.left < tabB.left);
  assert.equal(
    Math.round(rightStretch.left + rightStretch.width),
    tabB.left + tabB.width
  );
  assert.ok(rightStretch.width > tabB.width);

  const leftStretch = computeStickyPillStretch(tabB, tabA);
  assert.equal(leftStretch.left, tabA.left);
  assert.ok(leftStretch.left + leftStretch.width > tabA.left + tabA.width);
  assert.ok(leftStretch.left + leftStretch.width < tabB.left + tabB.width);

  assert.equal(getCommitteeSwitchDirection(0, 2), 1);
  assert.equal(getCommitteeSwitchDirection(3, 1), -1);
});
