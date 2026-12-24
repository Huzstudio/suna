import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { createRequire } from "node:module";
const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");
import { Alert } from "../dist/alert.js";

test("Alert announces only when requested and hides its decorative icon", () => {
  const html = renderToStaticMarkup(
    h(Alert, { title: "Saved", leadingIcon: h("svg"), announcement: "polite" }, "Changes saved"),
  );
  assert.match(html, /data-suna-component="alert" data-variant="neutral" data-size="md"/);
  assert.match(html, /aria-hidden="true" inert=""/);
  assert.match(html, /aria-live="polite" aria-atomic="true"/);
  assert.match(html, /Changes saved/);
});
