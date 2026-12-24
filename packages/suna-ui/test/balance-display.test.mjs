import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { BalanceDisplay } from "../dist/balance-display.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("BalanceDisplay composes exact Amount and Statistic without imposing a card surface", () => {
  const html = renderToStaticMarkup(
    h(BalanceDisplay, {
      label: "Available balance",
      amountMinor: "12345",
      currency: "KWD",
      exponent: 3,
    }),
  );
  assert.match(html, /<dt data-slot="label">Available balance<\/dt>/);
  assert.match(html, /data-suna-component="amount" data-size="md">KWD\u00a012\.345/);
  assert.doesNotMatch(html, /data-prominent|<section|<article/);
});

test("BalanceDisplay preserves optional description and prominent sizing", () => {
  const html = renderToStaticMarkup(
    h(BalanceDisplay, {
      label: "Ledger balance",
      amountMinor: "10000",
      currency: "USD",
      exponent: 2,
      prominent: true,
      description: "Updated today",
    }),
  );
  assert.match(html, /data-prominent="" data-tabular-nums=""/);
  assert.match(html, /data-suna-component="amount" data-size="lg">\$100\.00/);
  assert.match(html, /data-slot="description">Updated today/);
});
