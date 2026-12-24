import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Checkbox } from "../dist/checkbox.js";
import {
  attachCheckboxInput,
  createCheckboxChangeHandler,
  createCheckboxIndeterminateEffect,
  createCheckboxInputRef,
  dispatchCheckboxChange,
  syncCheckboxIndeterminate,
} from "../dist/internal/interaction.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Checkbox uses native form semantics and an optional wrapping label", () => {
  const html = renderToStaticMarkup(
    createElement(Checkbox, {
      name: "terms",
      value: "accepted",
      label: "Kabul ediyorum",
      required: true,
    }),
  );
  assert.match(html, /^<label data-suna-component="checkbox" data-size="md">/);
  assert.match(html, /required="" type="checkbox" name="terms" value="accepted"/);
  assert.match(
    html,
    /<span aria-hidden="true" data-suna-part="indicator"><\/span>Kabul ediyorum<\/label>$/,
  );
});

test("Checkbox renders emphasis on the visual wrapper", () => {
  const html = renderToStaticMarkup(
    createElement(Checkbox, { emphasized: true, label: "Priority" }),
  );
  assert.match(
    html,
    /^<label data-suna-component="checkbox" data-size="md" data-emphasized="true">/,
  );
  assert.doesNotMatch(html, /<input[^>]*data-emphasized/);
});

test("Checkbox preserves caller relationships and invalid state", () => {
  const html = renderToStaticMarkup(
    createElement(Checkbox, {
      "aria-label": "Select",
      "aria-describedby": "hint",
      "aria-invalid": true,
      disabled: true,
      size: "lg",
    }),
  );
  assert.match(html, /aria-label="Select" aria-describedby="hint" aria-invalid="true" disabled=""/);
  assert.match(html, /data-size="lg"/);
});

test("Checkbox supports mixed state without changing the submitted checked value", () => {
  const html = renderToStaticMarkup(
    createElement(Checkbox, { defaultChecked: false, indeterminate: true, label: "Partial" }),
  );
  assert.match(html, /data-indeterminate=""/);
  assert.doesNotMatch(html, /checked=""/);
});

test("Checkbox dispatches change handlers and reapplies its indeterminate prop", () => {
  const calls = [];
  const input = {
    checked: true,
    indeterminate: false,
    hasAttribute: (name) => name === "data-indeterminate",
  };
  const event = { currentTarget: input };
  dispatchCheckboxChange(
    event,
    (received) => calls.push(received),
    (checked) => calls.push(checked),
  );
  assert.deepEqual(calls, [event, true]);
  assert.equal(input.indeterminate, true);
  dispatchCheckboxChange({ currentTarget: { checked: false, hasAttribute: () => false } });
});

test("Checkbox attaches object and callback refs and synchronizes mixed state", () => {
  const input = {};
  const internal = { current: null };
  const objectRef = { current: null };
  attachCheckboxInput(input, objectRef, internal);
  assert.equal(internal.current, input);
  assert.equal(objectRef.current, input);

  let cleaned = false;
  const callbackRef = () => () => {
    cleaned = true;
  };
  const cleanup = attachCheckboxInput(input, callbackRef, internal);
  cleanup();
  assert.equal(internal.current, null);
  assert.equal(cleaned, true);
  attachCheckboxInput(null, () => {}, internal);
  syncCheckboxIndeterminate(input, true);
  assert.equal(input.indeterminate, true);
  syncCheckboxIndeterminate(null, false);
  createCheckboxInputRef(objectRef, internal)(input);
  internal.current = input;
  createCheckboxIndeterminateEffect(internal, false)();
  assert.equal(input.indeterminate, false);
  const changed = [];
  createCheckboxChangeHandler(undefined, (checked) => changed.push(checked))({
    currentTarget: { checked: false, indeterminate: true, hasAttribute: () => false },
  });
  assert.deepEqual(changed, [false]);
});
