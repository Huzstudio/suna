import assert from "node:assert/strict";
import { test } from "node:test";
import { isRangeAvailable } from "../dist/date-range-picker.js";
test("range checks both endpoints and every interior Gregorian day", () => {
  const range = { start: "2024-02-28", end: "2024-03-01" };
  assert.ok(isRangeAvailable(range, {}));
  for (const day of [range.start, "2024-02-29", range.end]) {
    assert.equal(isRangeAvailable(range, { disabledDates: [day] }), false);
    assert.equal(isRangeAvailable(range, { isDateDisabled: (value) => day === value }), false);
  }
  assert.equal(isRangeAvailable({ ...range, end: "2024-02-27" }, {}), false);
  assert.ok(isRangeAvailable({ ...range, end: null }, {}));
});
