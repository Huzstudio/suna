import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { SearchInput } from "../dist/search-input.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("SearchInput preserves native search semantics, form properties, and accessible text", () => {
  const html = renderToStaticMarkup(
    createElement(SearchInput, {
      id: "transaction-search",
      name: "query",
      "aria-label": "Search transactions",
      searchIcon: createElement("svg", { viewBox: "0 0 16 16" }),
      placeholder: "Reference or status",
      defaultValue: "TEST-42",
      required: true,
      dir: "rtl",
    }),
  );

  assert.match(html, /data-suna-component="search-input"/);
  assert.match(html, /data-suna-component="input-group"/);
  assert.match(
    html,
    /<input (?=[^>]*id="transaction-search")(?=[^>]*name="query")(?=[^>]*type="search")(?=[^>]*aria-label="Search transactions")(?=[^>]*value="TEST-42")(?=[^>]*required="")[^>]*\/>/,
  );
  assert.match(html, /placeholder="Reference or status"/);
  assert.match(html, /dir="rtl"/);
  assert.doesNotMatch(html, /data-slot="clear"|data-slot="actions"/);
});

test("SearchInput shows a localized clear action only for a populated editable value", () => {
  const populated = renderToStaticMarkup(
    createElement(SearchInput, {
      value: "invoice",
      clearLabel: "Clear search",
      searchIcon: createElement("svg", { viewBox: "0 0 16 16" }),
    }),
  );
  const disabled = renderToStaticMarkup(
    createElement(SearchInput, {
      value: "invoice",
      clearLabel: "Clear search",
      searchIcon: createElement("svg", { viewBox: "0 0 16 16" }),
      disabled: true,
    }),
  );
  const empty = renderToStaticMarkup(
    createElement(SearchInput, {
      value: "",
      clearLabel: "Clear search",
      searchIcon: createElement("svg", { viewBox: "0 0 16 16" }),
    }),
  );

  assert.match(populated, /aria-hidden="true" inert=""><svg/);
  assert.match(populated, /<button type="button" aria-label="Clear search" data-slot="clear">/);
  assert.doesNotMatch(disabled, /data-slot="clear"/);
  assert.doesNotMatch(empty, /data-slot="clear"/);
});
