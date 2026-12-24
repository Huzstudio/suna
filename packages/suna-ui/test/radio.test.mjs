import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Radio } from "../dist/radio.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Radio preserves native group value and optional label", () => {
  const html = renderToStaticMarkup(
    createElement(Radio, {
      name: "plan",
      value: "team",
      label: "Team",
      defaultChecked: true,
      required: true,
    }),
  );
  assert.match(html, /^<label data-suna-component="radio" data-size="md">/);
  assert.match(html, /required="" type="radio" name="plan" checked="" value="team"/);
  assert.match(html, /aria-hidden="true" data-suna-part="indicator"><\/span>Team<\/label>$/);
});

test("Radio preserves native disabled, invalid, and accessible description attributes", () => {
  const html = renderToStaticMarkup(
    createElement(Radio, {
      disabled: true,
      invalid: true,
      "aria-describedby": "error",
      size: "sm",
    }),
  );
  assert.match(html, /aria-invalid="true" type="radio"/);
  assert.match(html, /disabled=""/);
  assert.match(html, /aria-describedby="error"/);
  assert.match(html, /data-size="sm"/);
});

test("Radio dispatches native changes and the boolean checked value", () => {
  const changes = [];
  const nativeEvents = [];
  const radio = Radio({
    onChange: (event) => nativeEvents.push(event),
    onCheckedChange: (checked) => changes.push(checked),
  });
  const input = radio.props.children[0];
  const event = { currentTarget: { checked: true } };
  input.props.onChange(event);
  assert.deepEqual(nativeEvents, [event]);
  assert.deepEqual(changes, [true]);

  const nativeOnly = () => {};
  assert.equal(Radio({ onChange: nativeOnly }).props.children[0].props.onChange, nativeOnly);
});
