import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { createRequire } from "node:module";
const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");
import { Skeleton } from "../dist/skeleton.js";

test("Skeleton is hidden from assistive technology and has no live semantics", () => {
  const html = renderToStaticMarkup(h(Skeleton, { variant: "avatar" }));
  assert.match(html, /aria-hidden="true"/);
  assert.match(html, /data-variant="avatar"/);
  assert.doesNotMatch(html, /role="status"|aria-live=/);
});
