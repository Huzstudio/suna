import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Button } from "@huzstudio/suna-ui/button";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Button forwards descriptive native attributes to its button element", () => {
  const html = renderToStaticMarkup(
    createElement(
      Button,
      {
        "aria-describedby": "payment-help",
        title: "Continue to payment",
      },
      "Continue",
    ),
  );
  assert.match(html, /aria-describedby="payment-help"/);
  assert.match(html, /title="Continue to payment"/);
});
