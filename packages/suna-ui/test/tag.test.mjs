import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { Tag } from "../dist/tag.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Tag is a neutral read-only taxonomy label by default", () => {
  const html = renderToStaticMarkup(h(Tag, null, "Perakende"));
  assert.equal(
    html,
    '<span data-suna-component="tag" data-size="md" data-tone="neutral">Perakende</span>',
  );
  assert.doesNotMatch(html, /button|tabindex|role=|close/);
});

test("Tag forwards language and metadata and preserves its visible label with a tone", () => {
  const html = renderToStaticMarkup(
    h(Tag, { size: "xl", tone: "info", lang: "tr", dir: "rtl", id: "category" }, "Yeni kategori"),
  );
  assert.match(html, /lang="tr" dir="rtl" id="category"/);
  assert.match(html, /data-size="xl" data-tone="info">Yeni kategori<\/span>/);
});
