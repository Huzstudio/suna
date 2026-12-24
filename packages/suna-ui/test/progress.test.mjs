import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { createRequire } from "node:module";
const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");
import { Progress } from "../dist/progress.js";

test("Progress uses native progress semantics and clamps its display value", () => {
  const html = renderToStaticMarkup(h(Progress, { label: "Uploading", value: 120, max: 100 }));
  assert.match(html, /<label for="[^"]+">Uploading<\/label>/);
  assert.match(html, /<progress id="[^"]+" data-slot="native" max="100" value="100"><\/progress>/);
  assert.match(html, />100%<\/span>/);
  assert.throws(
    () => renderToStaticMarkup(h(Progress, { label: " ", value: 0 })),
    /non-empty label/,
  );
  assert.throws(() => renderToStaticMarkup(h(Progress, { "aria-label": "  " })), /non-empty label/);
  assert.throws(() => renderToStaticMarkup(h(Progress, { label: "Task", max: 0 })), /max/);
  assert.throws(() => renderToStaticMarkup(h(Progress, { label: "Task", max: -1 })), /max/);
  assert.throws(() => renderToStaticMarkup(h(Progress, { label: "Task", max: Number.NaN })), /max/);
  assert.throws(
    () => renderToStaticMarkup(h(Progress, { label: "Task", max: Number.POSITIVE_INFINITY })),
    /max/,
  );
  assert.throws(
    () => renderToStaticMarkup(h(Progress, { label: "Task", value: Number.NaN })),
    /value/,
  );
  assert.throws(
    () => renderToStaticMarkup(h(Progress, { label: "Task", value: Number.POSITIVE_INFINITY })),
    /value/,
  );
});

test("Progress supports indeterminate, caller-labelled and bounded numeric output", () => {
  const indeterminate = renderToStaticMarkup(
    h(Progress, {
      id: "sync",
      className: "upload",
      "aria-label": "Sync status",
      "aria-describedby": "details",
      valueText: "Preparing",
    }),
  );
  assert.match(indeterminate, /class="upload"/);
  assert.match(indeterminate, /aria-label="Sync status" aria-describedby="details sync-status"/);
  assert.match(indeterminate, /id="sync-status"/);
  assert.match(indeterminate, /data-indeterminate="true"/);
  assert.match(indeterminate, />Preparing<\/span>/);
  const bounded = renderToStaticMarkup(h(Progress, { label: "Copy", value: -3, max: 4 }));
  assert.match(bounded, /value="0"/);
  assert.match(bounded, />0%<\/span>/);
  const custom = renderToStaticMarkup(
    h(Progress, { label: "Copy", value: 1, max: 4, valueText: "1/4" }),
  );
  assert.match(custom, /aria-valuetext="1\/4"/);
  assert.match(custom, />1\/4<\/span>/);
});
