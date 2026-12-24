import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { HoverCard } from "../dist/hover-card.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("HoverCard exposes its trigger relationship and defers open content until Portal readiness", () => {
  const html = renderToStaticMarkup(
    createElement(HoverCard, {
      trigger: createElement("a", { href: "/profile" }, "Profile"),
      children: createElement("a", { href: "/settings" }, "Settings"),
      defaultOpen: true,
    }),
  );

  assert.match(html, /aria-haspopup="dialog"/);
  assert.match(html, /aria-expanded="true"/);
  assert.match(html, /aria-controls="[^"]+"/);
  assert.match(html, /Profile/);
  assert.doesNotMatch(html, /data-suna-component="hover-card"/);
});

test("HoverCard stays closed until pointer, focus, or controlled state opens it", () => {
  const html = renderToStaticMarkup(
    createElement(HoverCard, {
      trigger: createElement("button", null, "Preview"),
      children: "Preview content",
    }),
  );

  assert.match(html, /aria-expanded="false"/);
  assert.doesNotMatch(html, /data-suna-component="hover-card"/);
});
