import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { AlertDialog } from "../dist/alert-dialog.js";

const { renderToStaticMarkup: render } = createRequire(
  new URL("../../suna-themes/package.json", import.meta.url),
)("react-dom/server");
const props = {
  title: "Title",
  description: "Consequence",
  cancelLabel: "Cancel",
  confirmLabel: "Delete",
  onConfirm: () => assert.fail(),
  destructive: true,
  onOpenChange: () => assert.fail(),
};
test("AlertDialog stays closed by default and respects controlled visibility", () => {
  assert.equal(render(h(AlertDialog, props)), "");
  assert.equal(render(h(AlertDialog, { ...props, defaultOpen: true, open: false })), "");
});
test("AlertDialog preserves its native initial surface and accessible references", () => {
  const markup = render(h(AlertDialog, { ...props, defaultOpen: true }, "Body"));
  assert.match(markup, /<dialog open=""/);
  assert.match(markup, /aria-modal="true"/);
  assert.match(markup, /data-size="sm"/);
  for (const [attribute, text] of [
    ["aria-labelledby", "Title"],
    ["aria-describedby", "Consequence"],
  ]) {
    const id = markup.match(new RegExp(attribute + '="([^"]+)"'))?.[1];
    assert.ok(id && markup.includes('id="' + id + '"'));
    assert.ok(markup.includes(text));
  }
  assert.ok(markup.includes("Body"));
  assert.match(markup, /role="alertdialog"/);
  assert.ok(markup.includes("Cancel") && markup.indexOf("Cancel") < markup.indexOf("Delete"));
  assert.match(markup, /data-variant="destructive"/);
  assert.doesNotMatch(markup, /data-slot="close"/);
});
