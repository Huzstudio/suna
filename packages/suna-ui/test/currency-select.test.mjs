import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { CurrencySelect } from "../dist/currency-select.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("CurrencySelect uses supplied application options in a native select", () => {
  const html = renderToStaticMarkup(
    h(CurrencySelect, {
      options: [
        { value: "USD", label: "US dollar (USD)" },
        { value: "JPY", label: "Japanese yen (JPY)" },
      ],
      "aria-label": "Currency",
      value: "USD",
    }),
  );
  assert.match(html, /data-suna-component="currency-select"><select/);
  assert.match(html, /aria-label="Currency"/);
  assert.match(html, /<option value="USD" selected="">US dollar \(USD\)<\/option>/);
  assert.match(html, /<option value="JPY">Japanese yen \(JPY\)<\/option>/);
});
