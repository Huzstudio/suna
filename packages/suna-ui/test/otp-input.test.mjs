import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { OTPInput } from "../dist/otp-input.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("OTPInput renders one logical native text input and the requested number of cells", () => {
  const html = renderToStaticMarkup(
    createElement(OTPInput, { length: 6, "aria-label": "Verification code" }),
  );

  assert.match(html, /^<span data-suna-component="otp-input" data-size="md" data-length="6">/);
  assert.equal((html.match(/<input\b/g) ?? []).length, 1);
  assert.equal((html.match(/data-suna-part="cell"/g) ?? []).length, 6);
  assert.match(html, /aria-hidden="true" inert="" data-suna-part="cells"/);
  const control = html.match(/<input[^>]+>/)?.[0] ?? "";
  for (const attribute of [
    'aria-label="Verification code"',
    'type="text"',
    'inputMode="numeric"',
    'autoComplete="one-time-code"',
    'maxLength="6"',
  ]) {
    assert.ok(control.includes(attribute), `OTPInput did not forward ${attribute}`);
  }
});

test("OTPInput preserves form and validation props while displaying the entered value", () => {
  const html = renderToStaticMarkup(
    createElement(OTPInput, {
      length: 4,
      name: "verificationCode",
      autoComplete: "one-time-code",
      defaultValue: "1234",
      "aria-describedby": "code-help",
      "aria-invalid": true,
      required: true,
      dir: "rtl",
      size: "lg",
    }),
  );

  assert.match(html, /data-size="lg"[^>]+data-length="4"/);
  assert.match(html, /1234/);
  for (const attribute of [
    'aria-describedby="code-help"',
    'aria-invalid="true"',
    'name="verificationCode"',
  ]) {
    assert.ok(html.includes(attribute), `OTPInput did not forward ${attribute}`);
  }
  assert.match(html, /required=""/);
  assert.match(html, /maxLength="4"/);
});

test("OTPInput requires an explicit positive integer length", () => {
  assert.throws(
    () => renderToStaticMarkup(createElement(OTPInput, { length: 0 })),
    /OTPInput length must be a positive safe integer/,
  );
});
