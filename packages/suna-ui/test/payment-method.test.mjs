import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { PaymentMethod } from "../dist/payment-method.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("PaymentMethod renders only approved masked details", () => {
  const html = renderToStaticMarkup(
    h(PaymentMethod, { brand: "Visa", lastFour: "4242", expiryMonth: 8, expiryYear: 2030 }),
  );
  assert.match(html, /data-slot="brand">Visa/);
  assert.match(html, /data-slot="masked-number">•••• 4242/);
  assert.match(html, /data-slot="expiry">Expires 08\/2030/);
  assert.doesNotMatch(html, /4111111111111111|CVV|PAN/);
});

test("PaymentMethod suppresses unmasked or malformed number details", () => {
  const html = renderToStaticMarkup(h(PaymentMethod, { brand: "Card", lastFour: "42424" }));
  assert.doesNotMatch(html, /42424/);
});
