import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement, createRef } from "react";
import { NumberInput } from "../dist/number-input.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("NumberInput renders one native numeric control with the default size", () => {
  const html = renderToStaticMarkup(createElement(NumberInput, { "aria-label": "Quantity" }));

  assert.match(
    html,
    /^<input aria-label="Quantity" data-suna-component="number-input" data-size="md" type="number"\/>$/,
  );
});

test("NumberInput preserves native numeric, form, validation and direction attributes", () => {
  const html = renderToStaticMarkup(
    createElement(NumberInput, {
      "aria-label": "Quantity",
      "aria-describedby": "quantity-help",
      "aria-invalid": true,
      dir: "rtl",
      name: "quantity",
      min: "0",
      max: "9007199254740993",
      step: "any",
      defaultValue: "9007199254740993",
      required: true,
      readOnly: true,
      size: "lg",
      fullWidth: true,
    }),
  );

  for (const attribute of [
    'aria-label="Quantity"',
    'aria-describedby="quantity-help"',
    'aria-invalid="true"',
    'dir="rtl"',
    'name="quantity"',
    'min="0"',
    'max="9007199254740993"',
    'step="any"',
    'value="9007199254740993"',
    'required=""',
    'readOnly=""',
    'data-size="lg"',
    'data-full-width="true"',
    'type="number"',
  ]) {
    assert.ok(html.includes(attribute), `NumberInput did not forward ${attribute}`);
  }
});

test("NumberInput forwards controlled values, handlers, refs and styles", () => {
  const ref = createRef();
  const onChange = () => {};
  const style = { inlineSize: "15rem" };
  const input = NumberInput({ ref, onChange, value: "9007199254740993", style });

  assert.equal(input.type, "input");
  assert.equal(input.props.ref, ref);
  assert.equal(input.props.onChange, onChange);
  assert.equal(input.props.value, "9007199254740993");
  assert.equal(input.props.style, style);
  assert.equal(input.props.type, "number");
});
