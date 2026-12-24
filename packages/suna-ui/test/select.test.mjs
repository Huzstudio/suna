import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Select } from "../dist/select.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

const options = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly", disabled: true },
];

test("Select renders native options and disabled placeholder", () => {
  const html = renderToStaticMarkup(
    createElement(Select, { options, placeholder: "Choose", name: "cadence" }),
  );
  assert.match(html, /<select[^>]*name="cadence"[^>]*data-suna-component="select"/);
  assert.match(html, /<option value="" disabled="" selected="">Choose<\/option>/);
  assert.match(html, /<option value="daily">Daily<\/option>/);
  assert.match(html, /<option value="weekly" disabled="">Weekly<\/option>/);
});

test("Select preserves controlled value and invalid state", () => {
  const html = renderToStaticMarkup(
    createElement(Select, {
      options,
      value: "daily",
      onChange: () => {},
      invalid: true,
      "aria-describedby": "error",
      size: "lg",
    }),
  );
  assert.match(html, /aria-invalid="true"/);
  assert.match(html, /<option value="daily" selected="">Daily<\/option>/);
  assert.match(html, /aria-describedby="error"/);
});

test("Select dispatches native and enabled option values for placeholder and plain lists", () => {
  const nativeEvents = [];
  const values = [];
  const withPlaceholder = Select({
    options,
    placeholder: "Choose",
    onChange: (event) => nativeEvents.push(event),
    onValueChange: (value) => values.push(value),
  });
  const change = withPlaceholder.props.onChange;
  const first = { currentTarget: { selectedIndex: 1 } };
  change(first);
  assert.deepEqual(nativeEvents, [first]);
  assert.deepEqual(values, ["daily"]);
  change({ currentTarget: { selectedIndex: 2 } });
  change({ currentTarget: { selectedIndex: 0 } });
  change({ currentTarget: { selectedIndex: 4 } });
  assert.deepEqual(values, ["daily"]);

  const plain = Select({ options, onValueChange: (value) => values.push(value) });
  plain.props.onChange({ currentTarget: { selectedIndex: 0 } });
  assert.deepEqual(values, ["daily", "daily"]);
  const nativeOnly = () => {};
  assert.equal(Select({ options, onChange: nativeOnly }).props.onChange, nativeOnly);
});
