import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { IconButton } from "@huzstudio/suna-ui/icon-button";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("IconButton exposes its accessible name and description", () => {
  const html = renderToStaticMarkup(
    createElement(IconButton, {
      icon: createElement("svg"),
      "aria-label": "Open payment details",
      "aria-describedby": "payment-help",
    }),
  );
  assert.match(html, /aria-label="Open payment details"/);
  assert.match(html, /aria-describedby="payment-help"/);
});
