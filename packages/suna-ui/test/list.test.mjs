import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { List, ListItem } from "../dist/list.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("List renders native unordered and ordered semantics and numbering", () => {
  const unordered = renderToStaticMarkup(
    h(List, { dir: "rtl" }, h(ListItem, { description: "Yardımcı bilgi" }, "Öğe")),
  );
  assert.match(unordered, /^<ul dir="rtl" data-suna-component="list"><li data-slot="item">/);
  assert.match(
    unordered,
    /<span data-slot="label">Öğe<\/span><span data-slot="description">Yardımcı bilgi<\/span>/,
  );
  assert.doesNotMatch(unordered, /tabindex|<button|<a\s/);

  const ordered = renderToStaticMarkup(
    h(List, { as: "ol", start: 9, reversed: true }, h(ListItem, { value: 7 }, "Entry")),
  );
  assert.match(ordered, /^<ol start="9" reversed="" data-suna-component="list"><li value="7"/);
});

test("List keeps explicit native links and safe default button types inside list items", () => {
  const html = renderToStaticMarkup(
    h(
      List,
      null,
      h(
        ListItem,
        {
          leadingMarker: h("svg", null),
          action: { as: "a", href: "/accounts", "aria-current": "page" },
        },
        "Accounts",
      ),
      h(ListItem, { action: { as: "button", disabled: true } }, "Refresh"),
      h(ListItem, { action: { as: "button", type: "submit" } }, "Save"),
    ),
  );
  assert.match(
    html,
    /<li data-slot="item"><a href="\/accounts" aria-current="page" data-slot="action">/,
  );
  assert.match(html, /<span aria-hidden="true" data-slot="marker"><svg><\/svg><\/span>/);
  assert.match(html, /<li data-slot="item"><button disabled="" type="button" data-slot="action">/);
  assert.match(html, /<li data-slot="item"><button type="submit" data-slot="action">/);
});

test("List supports native nested lists without adding roles", () => {
  const html = renderToStaticMarkup(
    h(List, null, h("li", null, "Parent", h(List, null, h(ListItem, null, "Child")))),
  );
  assert.match(html, /<li>Parent<ul data-suna-component="list"><li data-slot="item">/);
  assert.doesNotMatch(html, /role=/);
});
