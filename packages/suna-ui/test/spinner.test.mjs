import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { createRequire } from "node:module";
const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");
import { Spinner } from "../dist/spinner.js";

test("Spinner needs a name when it communicates status and supports decorative use", () => {
  assert.match(renderToStaticMarkup(h(Spinner, { label: "Loading" })), /role="status"/);
  const decorative = renderToStaticMarkup(h(Spinner, { decorative: true }));
  assert.match(decorative, /aria-hidden="true"/);
  assert.doesNotMatch(decorative, /role="status"|data-slot="label"/);
  assert.throws(() => Spinner({}), /non-empty label/);
});

test("Spinner draws an open arc and keeps the indicator hidden from assistive technology", () => {
  const html = renderToStaticMarkup(h(Spinner, { label: "Loading", size: "lg" }));
  assert.match(html, /data-size="lg" role="status"/);
  assert.match(html, /<svg data-slot="indicator" aria-hidden="true" focusable="false">/);
  assert.match(html, /<circle cx="50%" cy="50%" pathLength="4" stroke-dasharray="3 1"/);
});
