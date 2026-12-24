import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { AvatarGroup } from "../dist/avatar-group.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

const items = [
  { id: "person-1", alt: "Aylin Demir", initials: "AD" },
  { id: "person-2", alt: "Bora Kaya", initials: "BK" },
  { id: "person-3", alt: "Cem Yilmaz", initials: "CY" },
];

test("AvatarGroup preserves individual avatar names and source order", () => {
  const html = renderToStaticMarkup(h(AvatarGroup, { items, dir: "rtl", label: "Reviewers" }));
  assert.match(
    html,
    /^<span dir="rtl" role="group" aria-label="Reviewers" data-suna-component="avatar-group"/,
  );
  assert.ok(html.indexOf('aria-label="Aylin Demir"') < html.indexOf('aria-label="Bora Kaya"'));
  assert.ok(html.indexOf('aria-label="Bora Kaya"') < html.indexOf('aria-label="Cem Yilmaz"'));
  assert.doesNotMatch(html, /data-slot="overflow"/);
});

test("AvatarGroup announces an opt-in overflow count with the configured shape", () => {
  const html = renderToStaticMarkup(
    h(AvatarGroup, {
      items,
      maxVisible: 1,
      size: "lg",
      shape: "square",
      overflowLabel: (count) => `${count} teammates not shown`,
    }),
  );
  assert.match(html, /data-size="lg" data-shape="square"/);
  assert.match(html, /data-slot="avatar"/);
  assert.match(
    html,
    /role="img" aria-label="2 teammates not shown" data-slot="overflow" data-count="2">\+2/,
  );
});

test("AvatarGroup handles a zero visible limit without losing the hidden count", () => {
  const html = renderToStaticMarkup(h(AvatarGroup, { items, maxVisible: 0 }));
  assert.match(html, /aria-label="3 more items" data-slot="overflow" data-count="3">\+3/);
  assert.doesNotMatch(html, /role="img" data-slot="fallback"/);
});
