import { test } from "node:test";
import assert from "node:assert/strict";
import { cloneElement as clone } from "react";
import { mount } from "./client.mjs";
import { interactiveCases as cases } from "./interactive.browser.mjs";

test("visible selection preserves other pages and stable IDs during sorts", async (t) => {
  const selected = [],
    sorts = [];
  const table = (values) =>
    clone(cases["data-table"], {
      columns: [
        { id: "v", header: "Value", cell: (row) => String(row.v), sort: { value: (row) => row.v } },
      ],
      data: values.map((v, i) => ({ id: String(i), v })),
      selectable: true,
      defaultSelectedRowIds: ["away"],
      onSelectedRowIdsChange: (ids) => selected.push(ids),
      onSortChange: (s) => sorts.push(s),
    });
  const m = await mount(table([2, 1, 1]));
  t.after(m.unmount);
  await m.click(m.get("button"));
  assert.equal(sorts[0].direction, "ascending");
  await m.click(m.get("button"));
  assert.equal(sorts[1].direction, "descending");
  const boxes = m.all('input[type="checkbox"]');
  await m.click(boxes[1]);
  assert.deepEqual(selected.at(-1), ["away", "0"]);
  await m.click(boxes[1]);
  assert.deepEqual(selected.at(-1), ["away"]);
  await m.click(boxes[0]);
  assert.equal(selected.at(-1).length, 4);
  await m.click(boxes[0]);
  assert.deepEqual(selected.at(-1), ["away"]);
  for (const values of [
    [null, null, "a", "b"],
    [4n, 6n, 4n, 1n],
    [NaN, 1, NaN, 3, 2],
  ]) {
    await m.render(table(values));
    await m.click(m.get("button"));
    assert.equal(m.all("tr").length, values.length + 1);
  }
});
test("copy announces success or failure only after clipboard outcome", async (t) => {
  const nav = globalThis.navigator;
  const previous = Object.getOwnPropertyDescriptor(nav, "clipboard");
  t.after(() => {
    if (previous) Object.defineProperty(nav, "clipboard", previous);
    else delete nav.clipboard;
  });
  const written = [];
  Object.defineProperty(nav, "clipboard", {
    configurable: true,
    value: { writeText: async (text) => written.push(text) },
  });
  const m = await mount(cases["copy-button"]);
  t.after(m.unmount);
  await m.click(m.get("button"));
  assert.deepEqual(written, ["Sample"]);
  assert.ok(m.get('[data-copy-state="copied"]'));
  Object.defineProperty(nav, "clipboard", {
    configurable: true,
    get() {
      throw new Error("blocked");
    },
  });
  await m.click(m.get("button"));
  assert.ok(m.get('[data-copy-state="failed"]'));
});
