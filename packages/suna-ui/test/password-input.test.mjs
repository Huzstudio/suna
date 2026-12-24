import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { PasswordInput } from "../dist/password-input.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("PasswordInput masks the native control by default and labels the reveal action", () => {
  const html = renderToStaticMarkup(
    createElement(PasswordInput, {
      id: "password",
      name: "password",
      autoComplete: "current-password",
    }),
  );

  assert.match(html, /^<span data-suna-component="password-input" data-size="md">/);
  assert.match(
    html,
    /<input(?=[^>]*id="password")(?=[^>]*name="password")(?=[^>]*autoComplete="current-password")[^>]*type="password"/,
  );
  assert.match(
    html,
    /<button[^>]+aria-label="Show password"[^>]+aria-pressed="false"[^>]+type="button"[^>]*>/,
  );
  assert.doesNotMatch(html, /secret|password-value/);
});

test("PasswordInput keeps labels, errors, icons and disabled state on their controls", () => {
  const html = renderToStaticMarkup(
    createElement(PasswordInput, {
      "aria-label": "Account password",
      "aria-describedby": "password-help password-error",
      "aria-invalid": true,
      disabled: true,
      dir: "rtl",
      fullWidth: true,
      size: "lg",
      showPasswordLabel: "Reveal password",
      hidePasswordLabel: "Mask password",
    }),
  );

  assert.match(
    html,
    /dir="rtl" data-suna-component="password-input" data-size="lg" data-full-width="true"/,
  );
  assert.match(
    html,
    /aria-label="Account password" aria-describedby="password-help password-error" aria-invalid="true"/,
  );
  assert.match(html, /disabled=""[^>]+type="password"/);
  assert.match(html, /aria-label="Reveal password" aria-pressed="false"/);
  assert.match(html, /disabled=""[^>]*data-variant="ghost" data-size="lg"/);
  assert.match(
    html,
    /<span aria-hidden="true" inert="" data-slot="trailing-icon"><span><\/span><\/span>/,
  );
});
