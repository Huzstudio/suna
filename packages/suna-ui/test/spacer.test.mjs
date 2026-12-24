import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { createRequire } from "node:module";
const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");
import { Spacer } from "../dist/spacer.js";

test("Spacer is decorative and expands on its logical parent axis", () => {
  const html = renderToStaticMarkup(h(Spacer, { axis: "inline" }));
  assert.match(html, /aria-hidden="true"/);
  assert.match(html, /data-axis="inline"/);
  const css = readFileSync(new URL("../src/styles/spacer.css", import.meta.url), "utf8");
  assert.match(css, /flex: 1 1 0/);
  assert.doesNotMatch(html, /role="|tabindex="/i);
});
