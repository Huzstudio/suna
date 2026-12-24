import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { createRequire } from "node:module";
const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");
import { Stack } from "../dist/stack.js";

test("Stack has no implicit gap and accepts explicit canonical spacing", () => {
  const html = renderToStaticMarkup(h(Stack, { gap: "lg", align: "center" }, "A", "B"));
  assert.match(html, /--suna-stack-gap:var\(--suna-semantic-spacing-space-lg-px\)/);
  const css = readFileSync(new URL("../src/styles/stack.css", import.meta.url), "utf8");
  assert.match(css, /gap: var\(--suna-stack-gap, 0\)/);
  const plain = renderToStaticMarkup(h(Stack, null, "A"));
  assert.doesNotMatch(plain, /--suna-stack-gap:/);
});
