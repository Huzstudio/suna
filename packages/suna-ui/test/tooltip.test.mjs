import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Tooltip } from "../dist/tooltip.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Tooltip associates its text with the trigger and defers open content until Portal readiness", () => {
  const html = renderToStaticMarkup(
    createElement(Tooltip, {
      children: createElement("button", { "aria-describedby": "existing-help" }, "Help"),
      content: "Additional help text",
      defaultOpen: true,
    }),
  );

  assert.match(html, /aria-describedby="existing-help [^"]+"/);
  assert.match(html, /Help/);
  assert.doesNotMatch(html, /data-suna-component="tooltip"/);
});

test("Tooltip leaves the trigger unexpanded while closed", () => {
  const html = renderToStaticMarkup(
    createElement(Tooltip, {
      children: createElement("button", null, "Help"),
      content: "Additional help text",
    }),
  );

  assert.doesNotMatch(html, /aria-expanded/);
  assert.doesNotMatch(html, /aria-describedby/);
  assert.doesNotMatch(html, /data-suna-component="tooltip"/);
});
