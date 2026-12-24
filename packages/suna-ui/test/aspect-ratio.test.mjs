import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { createRequire } from "node:module";
const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");
import { AspectRatio } from "../dist/aspect-ratio.js";

test("AspectRatio uses a positive finite ratio and preserves content", () => {
  const html = renderToStaticMarkup(
    h(AspectRatio, { ratio: 16 / 9, clip: true }, h("img", { alt: "Preview" })),
  );
  assert.match(html, /data-suna-component="aspect-ratio"/);
  assert.match(html, /data-clip=""/);
  assert.match(html, /--suna-aspect-ratio:1\.777/);
  assert.match(html, /<img alt="Preview"\/>/);
  const css = readFileSync(new URL("../src/styles/aspect-ratio.css", import.meta.url), "utf8");
  assert.match(css, /aspect-ratio: var\(--suna-aspect-ratio\)/);
  assert.throws(() => renderToStaticMarkup(h(AspectRatio, { ratio: 0 })), /AspectRatio ratio/);
});
