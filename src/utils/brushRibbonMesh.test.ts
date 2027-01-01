import assert from "node:assert/strict";
import test from "node:test";
import { buildCurveRibbonMesh, type CubicBezierSegment } from "./brushRibbonMesh";

test("buildCurveRibbonMesh preserves monotonic arc length and downward normal orientation for LTR and RTL curves", () => {
  const ltr: CubicBezierSegment[] = [
    { p0: [0, 200], p1: [200, 120], p2: [400, 260], p3: [600, 180] },
  ];
  const rtl: CubicBezierSegment[] = [
    { p0: [600, 180], p1: [400, 260], p2: [200, 120], p3: [0, 200] },
  ];

  const meshLtr = buildCurveRibbonMesh(ltr, 24, 24);
  const meshRtl = buildCurveRibbonMesh(rtl, 24, 24);

  assert.equal(meshLtr.vertexCount, 50);
  assert.ok(Math.abs(meshLtr.totalLength - meshRtl.totalLength) < 1e-3);
  assert.ok(meshLtr.totalLength > 600);

  // Verify arc-length s increases monotonically and lower edge (+halfWidth) has y >= upper edge (-halfWidth)
  let prevS = -1;
  for (let i = 0; i < meshLtr.vertexCount; i += 2) {
    const upperY = meshLtr.vertices[i * 4 + 1];
    const s = meshLtr.vertices[i * 4 + 2];
    const lowerY = meshLtr.vertices[(i + 1) * 4 + 1];
    assert.ok(s >= prevS, "arc-length s must be monotonically non-decreasing");
    assert.ok(lowerY > upperY, "LTR +n edge must point downward");
    prevS = s;
  }

  for (let i = 0; i < meshRtl.vertexCount; i += 2) {
    const upperY = meshRtl.vertices[i * 4 + 1];
    const lowerY = meshRtl.vertices[(i + 1) * 4 + 1];
    assert.ok(lowerY > upperY, "RTL +n edge must also point downward for consistent stroke y-offsets");
  }
});
