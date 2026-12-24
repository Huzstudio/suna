import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Label } from "../dist/label.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Label associates with a native control by ID and renders a localized required cue", () => {
  const html = renderToStaticMarkup(
    createElement(
      "div",
      null,
      createElement(Label, { htmlFor: "contact", indicator: "(zorunlu)", lang: "tr" }, "İletişim"),
      createElement("input", { id: "contact", required: true }),
    ),
  );

  assert.match(html, /<label for="contact" lang="tr"[^>]*>İletişim \(zorunlu\)<\/label>/);
  assert.match(html, /<input (?=[^>]*id="contact")(?=[^>]*required="")/);
  assert.doesNotMatch(html, /indicator=|aria-required/);
});

test("Label supports implicit association and renders no extra text by default", () => {
  const html = renderToStaticMarkup(
    createElement(
      Label,
      { className: "custom" },
      "Remember",
      createElement("input", { type: "checkbox" }),
    ),
  );

  assert.equal(
    html,
    '<label class="custom" data-suna-component="label">Remember<input type="checkbox"/></label>',
  );
});
