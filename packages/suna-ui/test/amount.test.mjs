import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { Amount, formatMinorAmount } from "../dist/amount.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Amount formats large minor-unit values without Number precision loss", () => {
  assert.equal(
    formatMinorAmount("900719925474099399", "USD", 2, "en-US"),
    "$9,007,199,254,740,993.99",
  );
});

test("Amount preserves currency-specific exponents and negative sub-unit values", () => {
  assert.equal(formatMinorAmount("123", "JPY", 0, "en-US"), "¥123");
  assert.equal(formatMinorAmount("-1", "USD", 2, "en-US"), "-$0.01");
  assert.equal(formatMinorAmount("12345", "KWD", 3, "en-US"), "KWD 12.345");
});

test("Amount returns an explicit unavailable value for invalid scale or currency", () => {
  assert.equal(formatMinorAmount("12.3", "USD", 2, "en-US"), null);
  assert.equal(formatMinorAmount(Number("900719925474099400"), "USD", 2, "en-US"), null);
  assert.equal(formatMinorAmount("123", "USD", 0, "en-US"), null);
  assert.equal(formatMinorAmount("123", "ZZZ", 2, "en-US"), null);
  const html = renderToStaticMarkup(
    h(Amount, { amountMinor: "12.3", currency: "USD", exponent: 2 }),
  );
  assert.match(html, /data-invalid="" aria-label="Amount unavailable">—<\/span>/);
});

test("Amount preserves localized fraction digits, separators and sign placement", () => {
  for (const [minor, currency, exponent, locale, reference] of [
    ["-1", "USD", 2, "ar-EG", -0.01],
    ["-12000", "KWD", 3, "fr-FR", -12],
    ["10002", "TRY", 2, "tr-TR", 100.02],
  ]) {
    const expected = new Intl.NumberFormat(locale, { style: "currency", currency }).format(
      reference,
    );
    assert.equal(formatMinorAmount(minor, currency, exponent, locale), expected);
  }
  assert.equal(formatMinorAmount("-0", "USD", 2, "en-US"), "$0.00");
});

test("Amount refuses an invalid locale without a fallback currency conversion", () => {
  assert.equal(formatMinorAmount("115", "USD", 2, "not_a_locale"), null);
});
