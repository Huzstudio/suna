import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { createRequire } from "node:module";
const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");
import { Inline } from "../dist/inline.js";

test("Inline wraps naturally and defaults to zero gap", () => {
  const html = renderToStaticMarkup(h(Inline, { gap: "md", align: "baseline" }, "A", "B"));
  assert.match(html, /data-suna-component="inline"/);
  assert.match(html, /data-wrap=""/);
  assert.match(html, /--suna-inline-gap:var\(--suna-semantic-spacing-space-md-px\)/);
  const css = readFileSync(new URL("../src/styles/inline.css", import.meta.url), "utf8");
  assert.match(css, /gap: var\(--suna-inline-gap, 0\)/);
});
