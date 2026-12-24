import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Text } from "@huzstudio/suna-ui/text";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Text preserves language and direction attributes", () => {
  const html = renderToStaticMarkup(
    createElement(Text, { dir: "rtl", lang: "ar", "aria-describedby": "copy-help" }, "نص"),
  );
  assert.match(html, /dir="rtl"/);
  assert.match(html, /lang="ar"/);
  assert.match(html, /aria-describedby="copy-help"/);
});
