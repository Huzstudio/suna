import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { Badge } from "../dist/badge.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Badge defaults to subtle neutral text without an announcement", () => {
  const html = renderToStaticMarkup(h(Badge, { lang: "tr" }, "Beklemede"));
  assert.match(html, /data-size="md" data-intent="neutral">Beklemede<\/span>/);
  assert.doesNotMatch(html, /data-slot|role=|button|tabindex/);
});

test("Badge keeps its status text when showing a decorative dot", () => {
  const html = renderToStaticMarkup(
    h(Badge, { intent: "warning", size: "sm", marker: "dot", role: "status" }, "Review required"),
  );
  assert.match(html, /role="status"/);
  assert.match(
    html,
    /data-size="sm" data-intent="warning"><span aria-hidden="true" data-slot="dot"><\/span>Review required/,
  );
});

test("Badge icons have a decorative wrapper and the visible label remains", () => {
  const html = renderToStaticMarkup(
    h(Badge, { intent: "success", marker: h("svg", { viewBox: "0 0 16 16" }) }, "Paid"),
  );
  assert.match(html, /<span aria-hidden="true" data-slot="icon"><svg.*<\/svg><\/span>Paid/);
});
