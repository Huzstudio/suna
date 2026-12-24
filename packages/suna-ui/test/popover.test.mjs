import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Popover } from "../dist/popover.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Popover exposes an accessible trigger and defers open content until Portal readiness", () => {
  const html = renderToStaticMarkup(
    createElement(Popover, {
      trigger: createElement("button", null, "Account options"),
      title: "Account options",
      children: createElement("button", null, "Manage account"),
      defaultOpen: true,
    }),
  );

  assert.match(html, /aria-haspopup="dialog"/);
  assert.match(html, /aria-expanded="true"/);
  assert.match(html, /aria-controls="[^"]+"/);
  assert.match(html, /Account options/);
  assert.doesNotMatch(html, /data-suna-component="popover"/);
});

test("Popover keeps controlled closed state on the trigger", () => {
  const html = renderToStaticMarkup(
    createElement(Popover, {
      trigger: createElement("button", null, "Open details"),
      children: "Details",
      open: false,
    }),
  );

  assert.match(html, /aria-expanded="false"/);
  assert.doesNotMatch(html, /data-suna-component="popover"/);
});
