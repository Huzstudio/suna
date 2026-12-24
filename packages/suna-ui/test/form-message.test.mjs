import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { FormMessage } from "../dist/form-message.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("FormMessage exposes an associated validation error and hides only the decorative icon", () => {
  const html = renderToStaticMarkup(
    createElement(
      "div",
      null,
      createElement("input", { "aria-describedby": "help invalid", "aria-invalid": true }),
      createElement("p", { id: "help" }, "Enter the display name."),
      createElement(
        FormMessage,
        { id: "invalid", intent: "error", icon: createElement("svg", { focusable: "false" }) },
        "Enter a longer name.",
      ),
    ),
  );

  assert.match(html, /aria-describedby="help invalid" aria-invalid="true"/);
  assert.match(html, /id="invalid" data-suna-component="form-message" data-intent="error"/);
  assert.match(html, /<span data-slot="icon" aria-hidden="true"><svg [^>]+><\/svg><\/span>/);
  assert.match(html, /<span data-slot="text">Enter a longer name\.<\/span>/);
  assert.doesNotMatch(html, /aria-live=|role=/);
});

test("FormMessage defaults to neutral and gives the caller control over announcements", () => {
  const neutral = renderToStaticMarkup(
    createElement(FormMessage, { icon: false }, "Choose a name."),
  );
  const success = renderToStaticMarkup(
    createElement(FormMessage, { intent: "success", "aria-live": "polite" }, "Name available."),
  );

  assert.match(neutral, /data-intent="neutral"/);
  assert.doesNotMatch(neutral, /data-slot="icon"|aria-live=/);
  assert.match(success, /aria-live="polite"[^>]+data-intent="success"/);
  assert.match(success, /Name available\./);
});
