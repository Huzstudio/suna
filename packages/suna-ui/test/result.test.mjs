import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { createRequire } from "node:module";
const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");
import { Result } from "../dist/result.js";

test("Result provides a semantic outcome, summary and optional action", () => {
  const html = renderToStaticMarkup(
    h(Result, {
      title: "Complete",
      summary: "Payment received",
      icon: h("svg"),
      variant: "success",
      action: h("a", { href: "/" }, "Home"),
    }),
  );
  assert.match(html, /data-variant="success"/);
  assert.match(html, /<h2 data-slot="title">Complete<\/h2>/);
  assert.match(html, /<p data-slot="summary">Payment received<\/p>/);
  assert.match(html, /<a href="\/">Home<\/a>/);
});
