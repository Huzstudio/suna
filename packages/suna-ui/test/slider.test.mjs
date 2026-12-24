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
    /^<input min="0" max="10" step="0.5" aria-label="Volume" data-suna-component="slider" data-size="md" type="range" style="--_suna-slider-progress:0.25" name="volume" value="2.5"\/>$/,
  );
});

test("Slider preserves disabled and invalid state", () => {
  const html = renderToStaticMarkup(
    createElement(Slider, { value: 4, disabled: true, invalid: true, size: "lg" }),
  );
  assert.match(html, /aria-invalid="true"/);
  assert.match(html, /disabled=""/);
  assert.match(html, /data-size="lg"/);
  assert.match(html, /type="range" style="--_suna-slider-progress:0.04" value="4"/);
});

test("Slider calculates its initial fill from the configured bounds", () => {
  const midpoint = renderToStaticMarkup(createElement(Slider, { min: 10, max: 20 }));
  const clamped = renderToStaticMarkup(
    createElement(Slider, { min: 0, max: 20, defaultValue: 30 }),
  );
  assert.match(midpoint, /--_suna-slider-progress:0.5/);
  assert.match(clamped, /--_suna-slider-progress:1/);
});
