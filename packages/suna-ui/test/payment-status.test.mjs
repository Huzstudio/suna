import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { PaymentStatus } from "../dist/payment-status.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("PaymentStatus maps only documented payment states and keeps visible labels", () => {
  const html = renderToStaticMarkup(h(PaymentStatus, { status: "PartiallyRefunded" }));
  assert.match(html, /data-suna-component="payment-status" data-status="partially-refunded"/);
  assert.match(
    html,
    /data-intent="info"><span aria-hidden="true" data-slot="dot"><\/span>Partially refunded/,
  );
});

test("PaymentStatus keeps unknown values neutral and visible", () => {
  const html = renderToStaticMarkup(h(PaymentStatus, { status: "NewProviderState" }));
  assert.match(html, /data-status="unknown"/);
  assert.match(
    html,
    /data-intent="neutral"><span aria-hidden="true" data-slot="dot"><\/span>New Provider State/,
  );
});

test("PaymentStatus treats inherited property names as unknown values", () => {
  const html = renderToStaticMarkup(h(PaymentStatus, { status: "constructor" }));
  assert.match(html, /data-status="unknown"/);
  assert.match(html, /data-intent="neutral"/);
  assert.match(html, /<\/span>constructor<\/span>/);
});
