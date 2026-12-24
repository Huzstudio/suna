import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { TransactionStatus } from "../dist/transaction-status.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("TransactionStatus distinguishes a known uncertain operation from success", () => {
  const unknown = renderToStaticMarkup(h(TransactionStatus, { status: "Unknown" }));
  assert.match(unknown, /data-status="unknown"/);
  assert.match(
    unknown,
    /data-intent="warning"><span aria-hidden="true" data-slot="dot"><\/span>Outcome unknown/,
  );
  const success = renderToStaticMarkup(h(TransactionStatus, { status: "Succeeded" }));
  assert.match(
    success,
    /data-intent="success"><span aria-hidden="true" data-slot="dot"><\/span>Succeeded/,
  );
});

test("TransactionStatus renders unrecognized values neutrally", () => {
  const html = renderToStaticMarkup(h(TransactionStatus, { status: "FutureState" }));
  assert.match(
    html,
    /data-intent="neutral"><span aria-hidden="true" data-slot="dot"><\/span>Future State/,
  );
});

test("TransactionStatus treats inherited property names as unknown values", () => {
  const html = renderToStaticMarkup(h(TransactionStatus, { status: "toString" }));
  assert.match(html, /data-status="unknown"/);
  assert.match(html, /data-intent="neutral"/);
  assert.match(html, /<\/span>to String<\/span>/);
});
