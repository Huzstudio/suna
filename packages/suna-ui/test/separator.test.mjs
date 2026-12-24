import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Separator } from "@huzstudio/suna-ui/separator";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Separator forwards its accessible description", () => {
  const html = renderToStaticMarkup(
    createElement(Separator, {
      decorative: false,
      "aria-label": "Section boundary",
      title: "Section",
    }),
  );
  assert.match(html, /role="separator"/);
  assert.match(html, /aria-label="Section boundary"/);
  assert.match(html, /title="Section"/);
});
