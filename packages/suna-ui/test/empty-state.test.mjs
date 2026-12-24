import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { createRequire } from "node:module";
const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");
import { EmptyState } from "../dist/empty-state.js";

test("EmptyState is content driven and uses a semantic heading", () => {
  const html = renderToStaticMarkup(
    h(EmptyState, { title: "Nothing here", description: "Try again", headingLevel: 3 }),
  );
  assert.match(html, /<h3 data-slot="title">Nothing here<\/h3>/);
  assert.match(html, /<p data-slot="description">Try again<\/p>/);
  assert.doesNotMatch(html, /min-height|role="alert"/);
});
