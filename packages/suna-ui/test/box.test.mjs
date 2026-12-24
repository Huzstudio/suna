import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { createRequire } from "node:module";
const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");
import { Box } from "../dist/box.js";

test("Box stays content driven and accepts semantic elements and token padding", () => {
  assert.equal(
    renderToStaticMarkup(h(Box, null, "Content")),
    '<div data-suna-component="box">Content</div>',
  );
  const html = renderToStaticMarkup(
    h(Box, { as: "article", padding: "md", surface: "default" }, "Card"),
  );
  assert.match(
    html,
    /^<article data-suna-component="box" data-surface="default" style="--suna-box-padding:var\(--suna-semantic-spacing-space-md-px\)">Card<\/article>$/,
  );
});
