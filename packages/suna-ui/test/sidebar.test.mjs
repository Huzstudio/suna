import assert from "node:assert/strict";
import { test } from "node:test";
import { createRequire } from "node:module";
import { createElement as h } from "react";
import { Sidebar } from "../dist/sidebar.js";
const { renderToStaticMarkup: render } = createRequire(
  new URL("../../suna-themes/package.json", import.meta.url),
)("react-dom/server");
const groups = [
  {
    id: "main",
    title: "Group",
    items: [{ id: "day", label: "Today", href: "/today", icon: "T", current: true }],
  },
];
test("collapsed sidebar retains names, current page and native link destination", () => {
  for (const collapsed of [false, true]) {
    const html = render(h(Sidebar, { label: "Routes", groups, collapsed }));
    assert.match(html, /aria-label="Today"/);
    assert.match(html, /aria-current="page"/);
    assert.match(html, /href="\/today"/);
    assert.equal(html.includes(">Today<"), !collapsed);
  }
});
test("closed mobile shell does not duplicate navigation", () => {
  assert.doesNotMatch(
    render(
      h(Sidebar, {
        label: "Routes",
        groups,
        mobile: { open: false, onOpenChange: () => {}, closeLabel: "Close" },
      }),
    ),
    /<nav/,
  );
});
