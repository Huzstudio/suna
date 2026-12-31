import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { DataTable } from "../dist/data-table.js";
import { mount } from "./client.mjs";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

const rows = [
  { id: "txn-b", name: "Beta", amount: "9007199254740993" },
  { id: "txn-a", name: "Alpha", amount: "10" },
];
const columns = [
  { id: "name", header: "Name", cell: (row) => row.name, sort: { value: (row) => row.name } },
  { id: "amount", header: "Amount", cell: (row) => row.amount, align: "end", tabularNums: true },
];

function table(props = {}) {
  return h(DataTable, {
    data: rows,
    columns,
    getRowId: (row) => row.id,
    caption: "Transactions",
    scrollLabel: "Transaction table",
    ...props,
  });
}

test("DataTable keeps native table semantics and caller-defined stable row identity", () => {
  const html = renderToStaticMarkup(
    table({ selectable: true, selectAllLabel: "Select visible transactions" }),
  );
  assert.match(html, /role="region" aria-label="Transaction table" tabindex="0"><table/);
  assert.match(html, /<caption>Transactions<\/caption>/);
  assert.match(html, /<th data-slot="selection-header" scope="col">/);
  assert.match(html, /aria-label="Select visible transactions"/);
  assert.match(html, /<td data-align="end" data-tabular-nums="">9007199254740993<\/td>/);
  assert.match(html, /data-slot="announcement" aria-live="polite"/);
  assert.doesNotMatch(html, /role="grid"|aria-activedescendant|data-row-id=/);
});

test("DataTable renders the supplied sorted order and announces the active sort semantically", () => {
  const html = renderToStaticMarkup(table({ sort: { columnId: "name", direction: "ascending" } }));
  assert.match(html, /<th aria-sort="ascending" scope="col"><button/);
  assert.ok(html.indexOf("Alpha") < html.indexOf("Beta"));
  assert.match(html, /aria-label="Sort by Name descending"/);
});

test("DataTable computes an exact sort key once per row and identifies one sorted header", () => {
  const values = [];
  const data = [
    { id: "large", name: "Large", amount: "9007199254740993" },
    { id: "small", name: "Small", amount: "9007199254740992" },
    { id: "middle", name: "Middle", amount: "9007199254740993" },
    { id: "largest", name: "Largest", amount: "9007199254740994" },
  ];
  const amount = {
    ...columns[1],
    sort: {
      value(row) {
        values.push(row.id);
        return BigInt(row.amount);
      },
    },
  };
  const props = {
    data,
    columns: [columns[0], amount],
    sort: {
      columnId: "amount",
      direction: "ascending",
    },
  };
  const html = renderToStaticMarkup(table(props));
  assert.deepEqual(
    values,
    data.map(({ id }) => id),
  );
  assert.deepEqual(html.match(/aria-sort="[^"]+"/g), ['aria-sort="ascending"']);
  assert.ok(html.indexOf(">Small<") < html.indexOf(">Large<"));
  assert.ok(html.indexOf(">Large<") < html.indexOf(">Middle<"));
  values.length = 0;
  renderToStaticMarkup(table({ ...props, loading: true }));
  assert.deepEqual(values, []);
});

test("DataTable reuses the sort when selection changes and recalculates for new data", async (t) => {
  let reads = 0;
  const sortableColumns = [
    {
      ...columns[0],
      sort: {
        value(row) {
          reads++;
          return row.name;
        },
      },
    },
  ];
  const props = {
    columns: sortableColumns,
    selectable: true,
    defaultSort: { columnId: "name", direction: "ascending" },
  };
  const ui = await mount(table(props));
  t.after(() => ui.unmount());
  assert.equal(reads, rows.length);

  await ui.click(ui.get('tbody input[type="checkbox"]'));
  assert.equal(reads, rows.length);

  const updated = [...rows, { id: "txn-c", name: "Gamma", amount: "5" }];
  await ui.render(table({ ...props, data: updated }));
  assert.equal(reads, rows.length + updated.length);
});

test("DataTable renders explicit loading and empty states as status text", () => {
  const loading = renderToStaticMarkup(
    table({ loading: true, loadingMessage: "Loading transactions" }),
  );
  assert.match(loading, /aria-busy="true"/);
  assert.match(loading, /<span role="status" aria-live="polite">Loading transactions<\/span>/);
  const empty = renderToStaticMarkup(table({ data: [], emptyMessage: "No transactions" }));
  assert.match(empty, /<span role="status" aria-live="polite">No transactions<\/span>/);
});

test("DataTable accepts a caller-provided Pagination component without a local substitute", () => {
  const pagination = h("nav", { "aria-label": "Pages" }, h("button", { type: "button" }, "Next"));
  const html = renderToStaticMarkup(table({ pagination }));
  assert.match(
    html,
    /<div data-slot="pagination"><nav aria-label="Pages"><button type="button">Next/,
  );
});

test("DataTable rejects duplicate row and column identities", () => {
  assert.throws(
    () =>
      renderToStaticMarkup(
        table({
          data: [
            { id: "same", name: "One", amount: "1" },
            { id: "same", name: "Two", amount: "2" },
          ],
        }),
      ),
    /row IDs must be non-empty and unique/,
  );
  assert.throws(
    () => renderToStaticMarkup(table({ columns: [columns[0], { ...columns[1], id: "name" }] })),
    /column IDs must be non-empty and unique/,
  );
});

test("DataTable styles use only canonical Suna variables and preserve visible keyboard focus", () => {
  const css = readFileSync(new URL("../src/styles/data-table.css", import.meta.url), "utf8");
  const tokens = readFileSync(
    requireThemesTool.resolve("@huzstudio/suna-tokens/tokens.css"),
    "utf8",
  );
  const theme = readFileSync(
    new URL(import.meta.resolve("@huzstudio/suna-themes/css"), import.meta.url),
    "utf8",
  );
  const exportedVariables = new Set(
    [...(tokens + theme).matchAll(/^\s*(--suna-[\w-]+)\s*:/gm)].map(([, variable]) => variable),
  );
  for (const [, variable] of css.matchAll(/var\((--suna-[\w-]+)\)/g)) {
    assert.ok(exportedVariables.has(variable), `Missing Suna CSS variable ${variable}`);
  }
  assert.match(css, /:focus-visible/);
  assert.match(css, /forced-colors:\s*active/);
});
