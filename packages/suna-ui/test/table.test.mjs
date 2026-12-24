import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { Table, TableCell, TableHeaderCell } from "../dist/table.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Table renders a named scroll region around a native caption, headers, body and footer", () => {
  const html = renderToStaticMarkup(
    h(
      Table,
      {
        scrollLabelledBy: "transactions-caption",
        dir: "rtl",
        lang: "tr",
        id: "transactions",
        "aria-describedby": "transactions-description",
      },
      h("caption", { id: "transactions-caption" }, "İşlem özeti"),
      h(
        "thead",
        null,
        h(
          "tr",
          null,
          h(TableHeaderCell, { id: "status" }, "Durum"),
          h(TableHeaderCell, { id: "amount", align: "end", tabularNums: true }, "Tutar"),
          h(TableHeaderCell, { align: "end" }, "İşlemler"),
        ),
      ),
      h(
        "tbody",
        null,
        h(
          "tr",
          null,
          h(TableHeaderCell, { id: "settled", scope: "row" }, "Tamamlandı"),
          h(
            TableCell,
            { headers: "amount settled", align: "end", tabularNums: true },
            "₺9.007.199.254.740.993,01",
          ),
          h(TableCell, { align: "end" }, h("button", { type: "button" }, "Ayrıntıları aç")),
        ),
      ),
      h(
        "tfoot",
        null,
        h(
          "tr",
          null,
          h(TableHeaderCell, { scope: "row" }, "Toplam"),
          h(TableCell, { colSpan: 2 }, "1"),
        ),
      ),
    ),
  );

  assert.match(
    html,
    /^<div [^>]*dir="rtl" role="region" aria-labelledby="transactions-caption" tabindex="0"><table /,
  );
  assert.match(
    html,
    /<table [^>]*lang="tr" id="transactions" aria-describedby="transactions-description" dir="rtl" [^>]*data-density="default">/,
  );
  assert.match(html, /<caption id="transactions-caption">İşlem özeti<\/caption><thead>/);
  assert.match(html, /<th id="status" scope="col">Durum<\/th>/);
  assert.match(
    html,
    /<th id="amount" scope="col" data-align="end" data-tabular-nums="">Tutar<\/th>/,
  );
  assert.match(html, /<th id="settled" scope="row">Tamamlandı<\/th>/);
  assert.match(
    html,
    /<td headers="amount settled" data-align="end" data-tabular-nums="">₺9\.007\.199\.254\.740\.993,01<\/td>/,
  );
  assert.match(html, /<td data-align="end"><button type="button">Ayrıntıları aç<\/button><\/td>/);
  assert.match(
    html,
    /<tfoot><tr><th scope="row">Toplam<\/th><td colSpan="2">1<\/td><\/tr><\/tfoot>/i,
  );
  assert.equal([...html.matchAll(/ tabindex=/g)].length, 1);
  assert.doesNotMatch(html, /role="(?:grid|presentation)"|aria-selected=/);
});

test("Table supports both explicit densities and uses native rows for empty content", () => {
  for (const density of ["compact", "comfortable"]) {
    const html = renderToStaticMarkup(
      h(
        Table,
        { density, scrollLabel: "Ödeme listesi", "aria-label": "Ödemeler" },
        h("tbody", null, h("tr", null, h(TableCell, { colSpan: 3 }, "Ödeme bulunamadı"))),
      ),
    );
    assert.match(html, /role="region" aria-label="Ödeme listesi" tabindex="0"/);
    assert.match(html, new RegExp(`<table aria-label="Ödemeler" [^>]*data-density="${density}">`));
    assert.match(html, /<tbody><tr><td colSpan="3">Ödeme bulunamadı<\/td><\/tr><\/tbody>/i);
    assert.doesNotMatch(html, /<caption|<tfoot|data-tabular-nums|scrollLabel/i);
  }
});

test("Table rejects missing and blank scroll region names", () => {
  for (const props of [{}, { scrollLabel: " " }, { scrollLabelledBy: "\n" }]) {
    assert.throws(
      () => renderToStaticMarkup(h(Table, props)),
      /Table requires an accessible name for its scroll region/,
    );
  }
});

test("Table retains table semantics and escapes text supplied as cell content", () => {
  const html = renderToStaticMarkup(
    h(
      Table,
      { scrollLabel: "Reference list", role: "grid" },
      h("tbody", null, h("tr", null, h(TableCell, null, "<Reference A>"))),
    ),
  );
  assert.match(html, /<td>&lt;Reference A&gt;<\/td>/);
  assert.doesNotMatch(html, /role="grid"/);
});

test("Table styles bind each density and theme to the existing Suna tokens", () => {
  const css = readFileSync(new URL("../src/styles/table.css", import.meta.url), "utf8");
  const tokens = readFileSync(requireThemesTool.resolve("@huzstudio/suna-tokens/tokens.css"), "utf8");
  const theme = readFileSync(new URL(import.meta.resolve("@huzstudio/suna-themes/css")), "utf8");
  const exportedVariables = new Set(
    [...(tokens + theme).matchAll(/^\s*(--suna-[\w-]+)\s*:/gm)].map(([, variable]) => variable),
  );

  for (const [, variable] of css.matchAll(/var\((--suna-[\w-]+)\)/g)) {
    assert.ok(exportedVariables.has(variable), `Missing Suna CSS variable ${variable}`);
  }
  for (const [density, sizes] of [
    ["compact", [36, 32, 12, 8]],
    ["default", [44, 40, 16, 12]],
    ["comfortable", [56, 48, 20, 16]],
  ]) {
    const variables = [...css.matchAll(/var\((--suna-component-sizing-table-[\w-]+)\)/g)]
      .map(([, variable]) => variable)
      .filter((variable) => variable.endsWith(`-${density}`));
    assert.equal(variables.length, sizes.length);
    for (const [index, variable] of variables.entries()) {
      assert.ok(
        tokens.includes(`${variable}: ${sizes[index]}px;`),
        `Incorrect size for ${variable}`,
      );
    }
  }
  assert.match(css, /overflow-x:\s*auto/);
  assert.match(css, /:focus-visible\s*\{[^}]*outline:/);
  assert.match(css, /forced-colors:\s*active[^}]*outline-color:\s*Highlight/);
  assert.doesNotMatch(css, /display:\s*(?:none|grid|flex)|text-overflow:/);
});
