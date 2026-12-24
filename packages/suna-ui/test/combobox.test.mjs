import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Combobox } from "../dist/combobox.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

const options = [
  { value: "ca", label: "Canada" },
  { value: "tr", label: "Türkiye", textValue: "Turkey Türkiye" },
  { value: "xx", label: "Unavailable", disabled: true },
];

test("Combobox renders a named text input and selected form value", () => {
  const html = renderToStaticMarkup(
    createElement(Combobox, {
      options,
      name: "country",
      defaultValue: "ca",
      "aria-label": "Country",
      placeholder: "Search countries",
    }),
  );

  assert.match(html, /data-suna-component="combobox"/);
  assert.match(html, /<input[^>]*aria-label="Country"[^>]*role="combobox"/);
  assert.match(html, /placeholder="Search countries"/);
  assert.match(html, /value="Canada"/);
  assert.match(html, /<input type="hidden" name="country" value="ca"\/>/);
});

test("Combobox keeps popup content closed in server markup until its portal is ready", () => {
  const html = renderToStaticMarkup(
    createElement(Combobox, {
      options,
      open: true,
      defaultValue: "tr",
      "aria-label": "Country",
    }),
  );

  assert.match(html, /aria-haspopup="listbox"/);
  assert.match(html, /aria-expanded="false"/);
  assert.doesNotMatch(html, /role="listbox"|role="option"|aria-controls=/);
});

test("Combobox clear control is explicitly labelled and does not replace the input name", () => {
  const html = renderToStaticMarkup(
    createElement(Combobox, {
      options,
      name: "country",
      defaultValue: "tr",
      clearable: true,
      clearLabel: "Clear country",
      "aria-label": "Country",
    }),
  );

  assert.match(html, /<button[^>]*type="button"[^>]*aria-label="Clear country"/);
  assert.match(html, /<input type="hidden" name="country" value="tr"\/>/);
});

test("Combobox rejects empty and duplicate option values", () => {
  assert.throws(
    () => Combobox({ options: [{ value: "", label: "Empty" }] }),
    /option values must be non-empty strings/,
  );
  assert.throws(
    () =>
      Combobox({
        options: [
          { value: "ca", label: "Canada" },
          { value: "ca", label: "Duplicate Canada" },
        ],
      }),
    /option values must be unique/,
  );
});
