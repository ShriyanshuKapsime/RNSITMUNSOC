import assert from "node:assert/strict";
import test from "node:test";
import {
  ALL_CORE_COMMITTEE_MEMBERS,
  CORE_COMMITTEE_LEADERS,
  CORE_COMMITTEE_SECRETARIAT,
  SIX_COMMITTEES_ROSTER,
} from "../data/teamData.ts";

test("Core Committee maintains exact 19-member count with President & Vice President apex hierarchy", () => {
  assert.equal(ALL_CORE_COMMITTEE_MEMBERS.length, 19);
  assert.equal(CORE_COMMITTEE_LEADERS.length, 2);
  assert.equal(CORE_COMMITTEE_SECRETARIAT.length, 17);
  assert.equal(CORE_COMMITTEE_LEADERS[0].coreTier, "president");
  assert.equal(CORE_COMMITTEE_LEADERS[1].coreTier, "vice-president");
});

test("Six Committees roster contains exactly 6 committees, each led by a designated Team Lead", () => {
  assert.equal(SIX_COMMITTEES_ROSTER.length, 6);
  for (const committee of SIX_COMMITTEES_ROSTER) {
    assert.ok(committee.members.length >= 4, `${committee.name} should have lead + members`);
    assert.equal(
      committee.members[0].isLead,
      true,
      `${committee.name} first slot must be its Team Lead`
    );
  }
});
