import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { CurrencyInput } from "../dist/currency-input.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("CurrencyInput remains a native text field and preserves its visible currency code", () => {
  const html = renderToStaticMarkup(h(CurrencyInput, { currency: "USD", "aria-label": "Amount" }));
  assert.match(
    html,
    /data-suna-component="currency-input" data-currency="USD"><span data-slot="currency">USD<\/span>/,
  );
  assert.match(
    html,
    /<input aria-label="Amount" inputMode="decimal" type="text" data-slot="control"\/>/,
  );
});

test("CurrencyInput reports raw text without normalizing or coercing it", () => {
  const values = [];
  const tree = CurrencyInput({ currency: "KWD", onValueChange: (value) => values.push(value) });
  const input = tree.props.children[1];
  const event = { currentTarget: { value: "0.120" } };
  input.props.onChange(event);
  assert.deepEqual(values, ["0.120"]);
});
