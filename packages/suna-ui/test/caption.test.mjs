import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement, createRef } from "react";
import { Caption } from "../dist/caption.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Caption defaults to medium supporting copy and preserves description attributes", () => {
  const copy = createElement(Caption, { id: "field-help", dir: "rtl", lang: "ar" }, "وصف");
  const field = createElement("input", { "aria-describedby": "field-help" });
  const html = renderToStaticMarkup(createElement("div", null, field, copy));
  assert.match(html, /<input aria-describedby="field-help"\/>/);
  assert.match(
    html,
    /<p id="field-help" dir="rtl" lang="ar" data-suna-component="caption" data-size="md">وصف<\/p>/,
  );
});

test("Caption renders native table and figure associations with distinct sizes", () => {
  const tableCaption = createElement(Caption, { as: "caption", size: "lg" }, "Ödemeler");
  const figureCaption = createElement(Caption, { as: "figcaption", size: "sm" }, "Gün özeti");
  const figureContent = createElement("span", null, "Görsel");
  assert.equal(
    renderToStaticMarkup(createElement("table", null, tableCaption, createElement("tbody"))),
    '<table><caption data-suna-component="caption" data-size="lg">Ödemeler</caption><tbody></tbody></table>',
  );
  assert.equal(
    renderToStaticMarkup(createElement("figure", null, figureContent, figureCaption)),
    '<figure><span>Görsel</span><figcaption data-suna-component="caption" data-size="sm">Gün özeti</figcaption></figure>',
  );
});

test("Caption rejects unrelated elements and preserves its native caption semantics and ref", () => {
  assert.throws(() => Caption({ as: "label" }), TypeError);
  const ref = createRef();
  const caption = Caption({ as: "caption", role: "presentation", ref });
  assert.equal(caption.props.ref, ref);
  assert.equal(
    renderToStaticMarkup(caption),
    '<caption data-suna-component="caption" data-size="md"></caption>',
  );
});

test("Caption uses complete canonical composites and wraps at the logical content edge", () => {
  const css = readFileSync(new URL("../src/styles/caption.css", import.meta.url), "utf8");
  for (const size of ["sm", "md", "lg"]) {
    assert.ok(
      css.includes(
        `    font: var(--suna-semantic-typography-caption-${size});\n` +
          `    letter-spacing: var(--suna-theme-typography-caption-${size}-letter-spacing);`,
      ),
      `Missing caption composite for ${size}`,
    );
  }
  assert.match(css, /text-align: start;/);
  assert.match(css, /overflow-wrap: anywhere;/);
});
