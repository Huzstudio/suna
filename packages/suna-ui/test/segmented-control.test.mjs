import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { SegmentedControl } from "../dist/segmented-control.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

const options = [
  { value: "monthly", label: "Aylık" },
  { value: "annual", label: "Yıllık" },
  { value: "custom", label: "Özel dönem", disabled: true },
];

test("SegmentedControl uses a named native single-select radio group with horizontal options", () => {
  const html = renderToStaticMarkup(
    createElement(SegmentedControl, {
      legend: "Faturalama dönemi",
      name: "billingPeriod",
      options,
      required: true,
      form: "billing-form",
      description: "Ücretlendirme dönemini seçin.",
      "aria-describedby": "billing-help",
    }),
  );

  assert.match(html, /^<div data-suna-component="segmented-control" data-size="md"><fieldset/);
  assert.match(html, /data-suna-component="radio-group" data-orientation="horizontal"/);
  assert.match(html, /<legend data-slot="legend">Faturalama dönemi<\/legend>/);
  assert.equal([...html.matchAll(/type="radio"/g)].length, 3);
  assert.equal([...html.matchAll(/name="billingPeriod"/g)].length, 3);
  assert.match(
    html,
    /<input(?=[^>]*name="billingPeriod")(?=[^>]*form="billing-form")(?=[^>]*required="")[^>]*type="radio"/,
  );
  assert.match(html, /<input(?=[^>]*value="custom")[^>]*disabled=""/);
  assert.match(html, /data-slot="description">Ücretlendirme dönemini seçin\.<\/div>/);
  assert.doesNotMatch(html, /role="radiogroup"|<button\b|tabindex=/i);
});

test("SegmentedControl preserves controlled and initial selection through RadioGroup", () => {
  const controlled = renderToStaticMarkup(
    createElement(SegmentedControl, {
      legend: "Zaman aralığı",
      name: "range",
      options,
      value: "annual",
      dir: "rtl",
    }),
  );
  const uncontrolled = renderToStaticMarkup(
    createElement(SegmentedControl, {
      legend: "Zaman aralığı",
      name: "range-initial",
      options,
      defaultValue: "monthly",
    }),
  );

  assert.match(controlled, /dir="rtl"/);
  assert.match(controlled, /name="range"[^>]*checked="" value="annual"/);
  assert.match(uncontrolled, /name="range-initial"[^>]*checked="" value="monthly"/);
  assert.doesNotMatch(
    uncontrolled,
    /<input(?=[^>]*name="range-initial")(?=[^>]*value="annual")[^>]*checked=/,
  );
});

test("SegmentedControl keeps error and description associations on the native fieldset", () => {
  const html = renderToStaticMarkup(
    createElement(SegmentedControl, {
      legend: "Rapor türü",
      name: "reportType",
      options,
      invalid: true,
      error: "Bir rapor türü seçin.",
      description: "Bu seçim rapor kapsamını belirler.",
    }),
  );

  assert.match(html, /aria-invalid="true"[^>]*data-suna-component="radio-group"/);
  assert.match(html, /aria-describedby="[^"]+-description [^"]+-error"/);
  assert.match(html, /data-slot="error">Bir rapor türü seçin\.<\/div>/);
});
