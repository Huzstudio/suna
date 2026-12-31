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

import { parseCurrencyInput } from "@huzstudio/suna-ui/currency-input";

test("exact minor units use currency precision and the explicit decimal separator", () => {
  for (const [raw, currency, locale, expected] of [
    ["12,5", "TRY", "tr-TR", "1250"],
    ["0009", "JPY", "en", "9"],
    ["-0,001", "KWD", "tr", "-1"],
    ["-0.00", "USD", "en-US", "0"],
    ["900719925474099312345.01", "EUR", undefined, "90071992547409931234501"],
    ["1,234", "TRY", "tr", null],
    ["1.25", "TRY", "tr", null],
    ["12,50", "TRY", "en", null],
    ["-", "USD", "en", null],
    ["1.", "USD", "en", null],
    ["1.2.3", "USD", "en", null],
    ["", "USD", "en", null],
    ["1e2", "USD", "en", null],
    ["2.0", "JPY", "en", null],
    ["4", "GBP", "en", null],
    ["1", "USD", "bad_locale", null],
  ])
    assert.equal(parseCurrencyInput(raw, currency, locale), expected, raw);
});

test("CurrencyInput preserves raw values while reporting exact or incomplete edits", () => {
  const events = [];
  const control = CurrencyInput({
    currency: "TRY",
    locale: "tr-TR",
    onValueChange: (v) => events.push(v),
    onMinorValueChange: (v) => events.push(v),
  });
  for (const value of ["0,", "0,01"])
    control.props.children[1].props.onChange({ currentTarget: { value } });
  assert.deepEqual(events, ["0,", null, "0,01", "1"]);
});
