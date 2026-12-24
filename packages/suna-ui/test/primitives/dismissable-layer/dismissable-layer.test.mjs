import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { DismissableLayer } from "../../../dist/primitives/dismissable-layer/index.js";

const requireThemes = createRequire(
  new URL("../../../../suna-themes/package.json", import.meta.url),
);
const { renderToStaticMarkup } = requireThemes("react-dom/server");

test("DismissableLayer preserves caller markup and does not activate DOM listeners during SSR", () => {
  const html = renderToStaticMarkup(
    h(DismissableLayer, { enabled: true }, h("div", { id: "layer" }, "Menu")),
  );
  assert.equal(html, '<div id="layer">Menu</div>');
});
