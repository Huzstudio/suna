import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { RadioGroup } from "../dist/radio-group.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

const options = [
  { value: "personal", label: "Personal" },
  { value: "business", label: "Business", disabled: true },
];

test("RadioGroup uses native fieldset and legend semantics with one shared radio name", () => {
  const html = renderToStaticMarkup(
    createElement(RadioGroup, {
      legend: "Account type",
      name: "accountType",
      options,
      required: true,
      form: "signup",
      "aria-describedby": "account-help",
      description: "Choose one account type.",
    }),
  );

  assert.match(
    html,
    /^<fieldset (?=[^>]*form="signup")(?=[^>]*aria-describedby="account-help [^" ]+-description")[^>]*data-suna-component="radio-group" data-orientation="vertical"[^>]*>/,
  );
  assert.match(html, /<legend data-slot="legend">Account type<\/legend><div data-slot="options">/);
  assert.match(
    html,
    /<input(?=[^>]*name="accountType")(?=[^>]*form="signup")(?=[^>]*required="")[^>]*type="radio"/,
  );
  assert.match(html, /value="personal"/);
  assert.match(html, /<input(?=[^>]*value="business")[^>]*disabled=""/);
  assert.match(html, /data-slot="description">Choose one account type\.<\/div><\/fieldset>$/);
  assert.doesNotMatch(html, /role="radiogroup"|tabindex=/);
});

test("RadioGroup applies controlled selection and announces shared invalid text", () => {
  const html = renderToStaticMarkup(
    createElement(RadioGroup, {
      legend: "Delivery speed",
      name: "deliverySpeed",
      options: [
        { value: "standard", label: "Standard" },
        { value: "express", label: "Express" },
      ],
      value: "express",
      invalid: true,
      description: "Available business days only.",
      error: "Choose a valid delivery speed.",
      orientation: "horizontal",
    }),
  );

  assert.match(
    html,
    /aria-invalid="true"[^>]*data-suna-component="radio-group" data-orientation="horizontal"/,
  );
  assert.match(html, /value="standard"/);
  assert.match(html, /checked="" value="express"/);
  assert.match(html, /data-slot="description">Available business days only\.<\/div>/);
  assert.match(html, /data-slot="error">Choose a valid delivery speed\.<\/div>/);
  assert.match(html, /aria-describedby="[^"]+-description [^"]+-error"/);
});

test("RadioGroup defaultValue renders as the initial native checked state", () => {
  const html = renderToStaticMarkup(
    createElement(RadioGroup, {
      legend: "Notification preference",
      name: "notificationPreference",
      options: [
        { value: "email", label: "Email" },
        { value: "none", label: "None" },
      ],
      defaultValue: "email",
    }),
  );

  assert.match(html, /checked="" value="email"/);
  assert.doesNotMatch(html, /<input(?=[^>]*value="none")[^>]*checked=/);
});
