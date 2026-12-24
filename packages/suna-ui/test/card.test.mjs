import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { Card } from "../dist/card.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Card renders an intrinsic, non-focusable surface by default", () => {
  const html = renderToStaticMarkup(h(Card, { id: "summary", dir: "rtl" }, "Özet"));
  assert.match(
    html,
    /^<div id="summary" dir="rtl" data-suna-component="card" data-density="default">/,
  );
  assert.match(html, /<div data-slot="body">Özet<\/div>/);
  assert.doesNotMatch(
    html,
    /data-slot="(?:header|footer)"|data-interactive|data-selected|tabindex/,
  );
});

test("Card preserves slot order, explicit actions and selected presentation", () => {
  const html = renderToStaticMarkup(
    h(
      Card,
      {
        density: "spacious",
        interactive: true,
        selected: true,
        header: h("h2", null, "Activity"),
        footer: h("a", { href: "/activity", "aria-current": "page" }, "View activity"),
      },
      h(Card, { density: "compact", selected: true }, "Details"),
    ),
  );
  assert.match(html, /data-density="spacious" data-interactive="" data-selected=""/);
  assert.match(html, /data-slot="header"><h2>Activity<\/h2>.*data-slot="body".*data-slot="footer"/);
  assert.match(html, /data-density="compact">/);
  assert.match(html, /<a href="\/activity" aria-current="page">View activity<\/a>/);
  assert.doesNotMatch(html, /tabindex|role="(?:button|link)"/);
});

test("An unselected interactive Card leaves selection unset", () => {
  const html = renderToStaticMarkup(h(Card, { interactive: true }, "Activity"));
  assert.match(html, /data-interactive=""/);
  assert.doesNotMatch(html, /data-selected/);
});
