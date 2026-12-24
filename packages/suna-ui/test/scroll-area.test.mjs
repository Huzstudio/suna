import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { createRequire } from "node:module";
const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");
import { ScrollArea } from "../dist/scroll-area.js";

test("ScrollArea is a named keyboard reachable region with native overflow", () => {
  const html = renderToStaticMarkup(h(ScrollArea, { "aria-label": "Recent payments" }, "Rows"));
  assert.match(html, /role="region" aria-label="Recent payments" tabindex="0"/);
  assert.match(html, /data-axis="block"/);
  const css = readFileSync(new URL("../src/styles/scroll-area.css", import.meta.url), "utf8");
  assert.match(css, /overflow-block: auto/);
  assert.throws(() => renderToStaticMarkup(h(ScrollArea, {})), /accessible name/);
});
