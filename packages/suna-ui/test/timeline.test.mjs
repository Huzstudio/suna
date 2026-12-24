import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { Timeline } from "../dist/timeline.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Timeline keeps ordered-list semantics, chronology, and machine-readable timestamps", () => {
  const html = renderToStaticMarkup(
    h(Timeline, {
      label: "Payment history",
      items: [
        {
          id: "created",
          title: "Payment created",
          timestamp: "9:00 AM",
          dateTime: "2026-01-02T09:00:00Z",
        },
        {
          id: "captured",
          title: "Payment captured",
          timestamp: "9:05 AM",
          dateTime: "2026-01-02T09:05:00Z",
          status: "success",
        },
      ],
    }),
  );
  assert.match(html, /data-suna-component="timeline"/);
  assert.match(html, /<ol aria-label="Payment history" data-suna-component="list">/);
  assert.ok(html.indexOf("Payment created") < html.indexOf("Payment captured"));
  assert.match(html, /<time dateTime="2026-01-02T09:00:00Z" data-slot="timestamp">9:00 AM<\/time>/);
  assert.match(html, /data-slot="status">Completed/);
  assert.match(html, /aria-hidden="true" data-slot="marker"/);
});

test("Timeline preserves exact optional status labels and content order", () => {
  const html = renderToStaticMarkup(
    h(Timeline, {
      items: [
        {
          id: "current",
          title: "Verification",
          description: "Awaiting review",
          status: "current",
          statusLabel: "In progress",
        },
      ],
    }),
  );
  assert.match(html, /data-status="current"/);
  assert.doesNotMatch(html, /<time/);
  assert.match(html, /Verification/);
  assert.match(html, /Awaiting review/);
  assert.ok(html.indexOf("Verification") < html.indexOf("Awaiting review"));
  assert.match(html, /data-slot="status">In progress/);
});
