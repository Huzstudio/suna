import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { createRequire } from "node:module";
const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");
import { Banner } from "../dist/banner.js";

test("Banner keeps host-owned dismissal and requires an accessible dismiss label", () => {
  const html = renderToStaticMarkup(
    h(Banner, { leadingIcon: h("svg"), dismiss: { label: "Close", onDismiss() {} } }, "Notice"),
  );
  assert.match(html, /data-suna-component="banner" data-variant="info"/);
  assert.match(html, /<button type="button" data-slot="dismiss">Close<\/button>/);
  assert.throws(
    () =>
      Banner({
        leadingIcon: h("svg"),
        dismiss: { label: " ", onDismiss() {} },
        children: "Notice",
      }),
    /non-empty label/,
  );
});
