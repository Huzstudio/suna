import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { Portal } from "../../../dist/primitives/portal/index.js";

const requireThemes = createRequire(
  new URL("../../../../suna-themes/package.json", import.meta.url),
);
const { renderToStaticMarkup } = requireThemes("react-dom/server");

test("Portal withholds content until a client portal target exists", () => {
  const html = renderToStaticMarkup(h(Portal, null, h("div", null, "Overlay content")));
  assert.equal(html, "");
});
