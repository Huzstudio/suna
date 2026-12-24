import assert from "node:assert/strict";
import { test } from "node:test";
import { calculatePosition } from "../../../dist/primitives/positioner/positioner.js";

const rect = (left, top, width, height) => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
  width,
  height,
});

test("Positioner applies side offset and centers a bottom placement", () => {
  const position = calculatePosition({
    anchor: rect(80, 60, 40, 20),
    floating: { width: 100, height: 50 },
    boundary: rect(0, 0, 300, 200),
    placement: "bottom",
    direction: "ltr",
    offset: 8,
    alignmentOffset: 0,
    collisionPadding: 0,
  });

  assert.deepEqual(position, {
    x: 50,
    y: 88,
    side: "bottom",
    placement: "bottom",
    availableWidth: 300,
    availableHeight: 112,
    arrowX: null,
    arrowY: null,
  });
});

test("Positioner flips to the side with more room and computes an arrow offset", () => {
  const position = calculatePosition({
    anchor: rect(90, 4, 40, 20),
    floating: { width: 100, height: 50 },
    boundary: rect(0, 0, 200, 200),
    placement: "top-start",
    direction: "ltr",
    offset: 8,
    alignmentOffset: 0,
    collisionPadding: 8,
    arrow: { width: 8, height: 8 },
  });

  assert.equal(position.side, "bottom");
  assert.equal(position.placement, "bottom-start");
  assert.equal(position.y, 32);
  assert.equal(position.arrowX, 16);
  assert.equal(position.arrowY, null);
});

test("logical start alignment follows the requested text direction", () => {
  const input = {
    anchor: rect(90, 60, 40, 20),
    floating: { width: 80, height: 30 },
    boundary: rect(0, 0, 300, 200),
    placement: "bottom-start",
    offset: 0,
    alignmentOffset: 0,
    collisionPadding: 0,
  };

  assert.equal(calculatePosition({ ...input, direction: "ltr" }).x, 90);
  assert.equal(calculatePosition({ ...input, direction: "rtl" }).x, 50);
});

test("Positioner shifts geometry into the collision boundary and reports its available size", () => {
  const position = calculatePosition({
    anchor: rect(170, 60, 25, 20),
    floating: { width: 80, height: 40 },
    boundary: rect(20, 10, 180, 140),
    placement: "bottom-start",
    direction: "ltr",
    offset: 4,
    alignmentOffset: 0,
    collisionPadding: 10,
  });

  assert.equal(position.x, 110);
  assert.equal(position.y, 84);
  assert.equal(position.availableWidth, 160);
  assert.equal(position.availableHeight, 56);
});
