import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Toggle } from "../dist/toggle.js";
import { applyToggleClick, createToggleClickHandler } from "../dist/internal/interaction.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Toggle renders a native Button with a stable name and controlled aria-pressed", () => {
  for (const pressed of [false, true]) {
    const html = renderToStaticMarkup(
      createElement(Toggle, { pressed, "aria-describedby": "view-help" }, "Tablo görünümü"),
    );

    assert.match(html, /^<button [^>]*type="button"/);
    assert.ok(html.includes(`aria-pressed="${pressed}"`));
    assert.match(html, /aria-describedby="view-help"/);
    assert.match(html, /data-suna-component="button"/);
    assert.match(html, /data-suna-toggle=""/);
    assert.match(html, /data-variant="secondary" data-size="md"/);
    assert.match(html, /data-slot="label">Tablo görünümü<\/span>/);
  }
});

test("Toggle starts unpressed by default and accepts an uncontrolled initial value", () => {
  assert.match(renderToStaticMarkup(createElement(Toggle, null, "Pin")), /aria-pressed="false"/);
  assert.match(
    renderToStaticMarkup(createElement(Toggle, { defaultPressed: true }, "Pin")),
    /aria-pressed="true"/,
  );
});

test("Toggle keeps the pressed state while disabled and owns the native button semantics", () => {
  const html = renderToStaticMarkup(
    createElement(
      Toggle,
      {
        defaultPressed: true,
        disabled: true,
        size: "lg",
        leadingIcon: "★",
        "aria-pressed": false,
        role: "switch",
        type: "submit",
        loading: true,
      },
      "Pin",
    ),
  );

  assert.match(html, /aria-pressed="true"/);
  assert.match(html, /type="button" disabled=""/);
  assert.match(html, /data-size="lg"/);
  assert.match(html, /<span aria-hidden="true" data-slot="leading-icon">★<\/span>/);
  assert.doesNotMatch(html, /role=|aria-busy=|data-loading=|data-slot="spinner"/);
});

test("Toggle commits uncontrolled and controlled changes only after an uncancelled click", () => {
  const internal = [];
  const changes = [];
  const native = [];
  const event = { defaultPrevented: false };
  applyToggleClick(
    false,
    undefined,
    event,
    (value) => internal.push(value),
    (received) => native.push(received),
    (value) => changes.push(value),
  );
  assert.deepEqual(internal, [true]);
  assert.deepEqual(changes, [true]);
  assert.deepEqual(native, [event]);

  applyToggleClick(
    true,
    true,
    { defaultPrevented: false },
    (value) => internal.push(value),
    undefined,
    (value) => changes.push(value),
  );
  assert.deepEqual(internal, [true]);
  assert.deepEqual(changes, [true, false]);

  const cancelled = { defaultPrevented: false };
  applyToggleClick(
    false,
    undefined,
    cancelled,
    (value) => internal.push(value),
    (received) => {
      received.defaultPrevented = true;
    },
    (value) => changes.push(value),
  );
  assert.deepEqual(internal, [true]);
  assert.deepEqual(changes, [true, false]);

  createToggleClickHandler(
    false,
    undefined,
    (value) => internal.push(value),
    undefined,
    (value) => changes.push(value),
  )({ defaultPrevented: false });
  assert.deepEqual(internal, [true, true]);
  assert.deepEqual(changes, [true, false, true]);
});
