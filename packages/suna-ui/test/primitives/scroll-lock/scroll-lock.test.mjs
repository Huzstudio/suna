import assert from "node:assert/strict";
import { test } from "node:test";
import { acquireScrollLock } from "../../../dist/primitives/scroll-lock/index.js";

function fixture() {
  const rules = new Map([["overflow-x", ["auto", "important"]]]);
  const style = {
    getPropertyValue: (key) => rules.get(key)?.[0] ?? "",
    getPropertyPriority: (key) => rules.get(key)?.[1] ?? "",
    setProperty: (key, value, priority) => rules.set(key, [value, priority]),
    removeProperty: (key) => rules.delete(key),
  };
  return {
    rules,
    documentElement: { style, clientWidth: 980 },
    defaultView: { innerWidth: 1000, getComputedStyle: () => ({ paddingInlineEnd: "4px" }) },
  };
}
test("nested locks restore prior priority and padding once per document", () => {
  const a = fixture(),
    b = fixture();
  const first = acquireScrollLock(a),
    second = acquireScrollLock(a),
    third = acquireScrollLock(b);
  first();
  first();
  assert.deepEqual(a.rules.get("padding-inline-end"), ["24px", "important"]);
  second();
  assert.deepEqual(a.rules, fixture().rules);
  assert.equal(b.rules.get("overflow-y")[0], "hidden");
  third();
  assert.deepEqual(b.rules, fixture().rules);
});
