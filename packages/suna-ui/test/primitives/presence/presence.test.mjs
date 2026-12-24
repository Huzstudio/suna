import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { Presence } from "../../../dist/primitives/presence/index.js";

const requireThemes = createRequire(
  new URL("../../../../suna-themes/package.json", import.meta.url),
);
const { renderToStaticMarkup } = requireThemes("react-dom/server");

test("Presence renders present content without changing consumer markup", () => {
  const html = renderToStaticMarkup(
    h(Presence, { present: true }, h("section", { "data-state": "open" }, "Dialog")),
  );
  assert.equal(html, '<section data-state="open">Dialog</section>');
});

test("Presence omits closed content unless force-mounted", () => {
  assert.equal(renderToStaticMarkup(h(Presence, { present: false }, h("div", null, "Closed"))), "");
  assert.equal(
    renderToStaticMarkup(
      h(Presence, { present: false, forceMount: true }, h("div", null, "Closed")),
    ),
    "<div>Closed</div>",
  );
});
