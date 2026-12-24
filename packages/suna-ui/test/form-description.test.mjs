import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { FormDescription } from "../dist/form-description.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("FormDescription preserves the caller's description ID, language and full text", () => {
  const copy = "استخدم اسمًا مختلفًا حتى تتمكّن من العثور على السجل بسهولة.";
  const html = renderToStaticMarkup(
    createElement(
      "div",
      null,
      createElement("input", { "aria-describedby": "name-help" }),
      createElement(FormDescription, { id: "name-help", lang: "ar", dir: "rtl" }, copy),
    ),
  );

  assert.match(html, /<input aria-describedby="name-help"\/>/);
  assert.ok(
    html.includes(
      `<p id="name-help" lang="ar" dir="rtl" data-suna-component="form-description">${copy}</p>`,
    ),
  );
  assert.doesNotMatch(html, /aria-live=|role=|tabindex=/);
});
