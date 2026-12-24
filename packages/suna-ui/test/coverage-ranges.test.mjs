import assert from "node:assert/strict";
import { test } from "node:test";
import { wasExecuted } from "./coverage-ranges.mjs";
test("V8 branch misses override parent hits locally, never across processes", () => {
  const parent = { startOffset: 0, endOffset: 100, count: 1 };
  const miss = { startOffset: 5, endOffset: 10, count: 0 };
  const skipped = [parent, miss];
  assert.equal(wasExecuted([skipped], 5), false);
  assert.equal(wasExecuted([skipped], 10), true);
  assert.equal(wasExecuted([skipped, [parent]], 5), true);
  assert.equal(wasExecuted([[parent], skipped], 5), true);
  assert.equal(wasExecuted([skipped, skipped], 5), false);
  assert.equal(wasExecuted([], 5), false);
  assert.equal(wasExecuted([[parent]], 100), false);
});
