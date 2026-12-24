import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Slider } from "../dist/slider.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Slider uses the native range input with numeric bounds and label relationships", () => {
  const html = renderToStaticMarkup(
    createElement(Slider, {
      min: 0,
      max: 10,
      step: 0.5,
      defaultValue: 2.5,
      name: "volume",
      "aria-label": "Volume",
    }),
  );
  assert.match(
    html,
    /^<input min="0" max="10" step="0.5" aria-label="Volume" data-suna-component="slider" data-size="md" type="range" name="volume" value="2.5"\/>$/,
  );
});

test("Slider preserves disabled and invalid state", () => {
  const html = renderToStaticMarkup(
    createElement(Slider, { value: 4, disabled: true, invalid: true, size: "lg" }),
  );
  assert.match(html, /aria-invalid="true"/);
  assert.match(html, /disabled=""/);
  assert.match(html, /data-size="lg"/);
  assert.match(html, /type="range" value="4"/);
});

test("Slider dispatches native events and numeric values", () => {
  const nativeEvents = [];
  const values = [];
  const slider = Slider({
    onChange: (event) => nativeEvents.push(event),
    onValueChange: (value) => values.push(value),
  });
  const event = { currentTarget: { valueAsNumber: 4.5 } };
  slider.props.onChange(event);
  assert.deepEqual(nativeEvents, [event]);
  assert.deepEqual(values, [4.5]);
  const nativeOnly = () => {};
  assert.equal(Slider({ onChange: nativeOnly }).props.onChange, nativeOnly);
});
