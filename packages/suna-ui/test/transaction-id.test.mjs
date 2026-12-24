import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { TransactionId } from "../dist/transaction-id.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("TransactionId renders the complete opaque value as isolated code without a copy action by default", () => {
  const value = "txn-<ref>&\u202e123";
  const html = renderToStaticMarkup(h(TransactionId, { value, label: "Transaction ID" }));

  assert.match(html, /data-suna-component="transaction-id"/);
  assert.match(html, /data-slot="label">Transaction ID<\/span>/);
  assert.match(
    html,
    /<bdi><code data-suna-component="code" data-size="md">txn-&lt;ref&gt;&amp;‮123<\/code><\/bdi>/,
  );
  assert.doesNotMatch(html, /<button/);
});

test("TransactionId exposes an explicit copy action with a static accessible name", () => {
  const value = "opaque-transaction-reference";
  const html = renderToStaticMarkup(
    h(TransactionId, {
      value,
      copyable: true,
      copyButtonLabel: "Copy transaction reference",
      copiedMessage: "Reference copied",
      copyFailureMessage: "Copy unavailable",
    }),
  );

  assert.match(html, /<button[^>]*aria-label="Copy transaction reference"/);
  assert.match(html, /data-slot="status"[^>]*role="status"[^>]*aria-live="polite"/);
  assert.match(
    html,
    /data-slot="value"><bdi><code[^>]*>opaque-transaction-reference<\/code><\/bdi><\/span>/,
  );
  assert.doesNotMatch(
    html.match(/<button[\s\S]*?<\/button>/)?.[0] ?? "",
    /opaque-transaction-reference/,
  );
});

test("TransactionId preserves native container attributes and wraps long values without truncation", async () => {
  const html = renderToStaticMarkup(
    h(TransactionId, {
      value: "a-very-long-opaque-reference-that-must-remain-readable",
      dir: "rtl",
      "aria-describedby": "transaction-id-help",
      className: "reference-row",
    }),
  );
  const css = await readFile(new URL("../src/styles/transaction-id.css", import.meta.url), "utf8");

  assert.match(html, /dir="rtl"/);
  assert.match(html, /aria-describedby="transaction-id-help"/);
  assert.match(html, /class="reference-row"/);
  assert.match(css, /flex-wrap:\s*wrap/);
  assert.match(css, /overflow-wrap:\s*anywhere/);
  assert.doesNotMatch(css, /text-overflow|line-clamp|white-space:\s*nowrap/);
});
