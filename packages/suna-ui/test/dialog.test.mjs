import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { Dialog } from "../dist/dialog.js";

const { renderToStaticMarkup: render } = createRequire(
  new URL("../../suna-themes/package.json", import.meta.url),
)("react-dom/server");
const props = {
  title: "Title",
  description: "Consequence",
  closeLabel: "Kapat",
  footer: "Footer",
  onOpenChange: () => assert.fail(),
};
test("Dialog stays closed by default and respects controlled visibility", () => {
  assert.equal(render(h(Dialog, props)), "");
  assert.equal(render(h(Dialog, { ...props, defaultOpen: true, open: false })), "");
});
test("Dialog preserves its native initial surface and accessible references", () => {
  const markup = render(h(Dialog, { ...props, defaultOpen: true }, "Body"));
  assert.match(markup, /<dialog open=""/);
  assert.match(markup, /aria-modal="true"/);
  assert.match(markup, /data-size="md"/);
  for (const [attribute, text] of [
    ["aria-labelledby", "Title"],
    ["aria-describedby", "Consequence"],
  ]) {
    const id = markup.match(new RegExp(attribute + '="([^"]+)"'))?.[1];
    assert.ok(id && markup.includes('id="' + id + '"'));
    assert.ok(markup.includes(text));
  }
  assert.ok(markup.includes("Body"));
  assert.match(markup, /role="dialog"/);
  assert.match(markup, /aria-label="Kapat"/);
  assert.match(markup, /Footer/);
});
