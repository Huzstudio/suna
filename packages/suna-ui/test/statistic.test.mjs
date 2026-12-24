import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { Statistic } from "../dist/statistic.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Statistic renders a label and a zero metric without optional slots", () => {
  const html = renderToStaticMarkup(h(Statistic, { label: "Total", value: 0 }));
  assert.match(html, /^<dl data-suna-component="statistic"><dt data-slot="label">Total<\/dt>/);
  assert.match(
    html,
    /<dd data-slot="metric"><div data-slot="measurement"><span data-slot="value">0<\/span>/,
  );
  assert.doesNotMatch(
    html,
    /data-prominent|data-tabular-nums|data-slot="(?:unit|comparison|description)"/,
  );
});

test("Statistic preserves exact formatted precision and explicit comparison text", () => {
  const value = "−999.999.999.999.999,99";
  const html = renderToStaticMarkup(
    h(Statistic, {
      dir: "rtl",
      lang: "tr",
      label: "Toplam",
      value,
      unit: "TRY",
      comparison: "Önceki döneme göre %4 düşüş",
      description: "Aralık",
      prominent: true,
      tabularNums: true,
    }),
  );
  assert.match(html, /dir="rtl" lang="tr".*data-prominent="" data-tabular-nums=""/);
  assert.ok(html.includes(`<span data-slot="value">${value}</span>`));
  assert.match(
    html,
    /data-slot="unit">TRY<\/span>.*data-slot="comparison">Önceki döneme göre %4 düşüş<\/div>.*data-slot="description">Aralık/,
  );
});
