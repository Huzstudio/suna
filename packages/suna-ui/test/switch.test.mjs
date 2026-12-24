import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Switch } from "../dist/switch.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Switch keeps native checkbox submission with switch accessibility semantics", () => {
  const html = renderToStaticMarkup(
    createElement(Switch, { name: "alerts", value: "on", defaultChecked: true, label: "Alerts" }),
  );
  assert.match(html, /^<label data-suna-component="switch" data-size="md">/);
  assert.match(html, /type="checkbox" role="switch" name="alerts" checked="" value="on"/);
  assert.match(html, /data-suna-part="track"><\/span>Alerts<\/label>$/);
});

test("Switch preserves invalid, disabled, and described states", () => {
  const html = renderToStaticMarkup(
    createElement(Switch, {
      disabled: true,
      invalid: true,
      "aria-describedby": "help",
      size: "lg",
      label: "Sync",
    }),
  );
  assert.match(html, /aria-invalid="true" type="checkbox" role="switch"/);
  assert.match(html, /disabled=""/);
  assert.match(html, /aria-describedby="help"/);
  assert.match(html, /data-size="lg"/);
});

test("Switch dispatches native changes and the checked state", () => {
  const nativeEvents = [];
  const values = [];
  const input = Switch({
    label: "Notify",
    onChange: (event) => nativeEvents.push(event),
    onCheckedChange: (checked) => values.push(checked),
  }).props.children[0];
  const event = { currentTarget: { checked: false } };
  input.props.onChange(event);
  assert.deepEqual(nativeEvents, [event]);
  assert.deepEqual(values, [false]);
  const nativeOnly = () => {};
  assert.equal(
    Switch({ label: "Notify", onChange: nativeOnly }).props.children[0].props.onChange,
    nativeOnly,
  );
});
