import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { InputGroup } from "../dist/input-group.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("InputGroup preserves DOM order in RTL and the addon action's native semantics", () => {
  const html = renderToStaticMarkup(
    createElement(
      InputGroup,
      {
        dir: "rtl",
        startAdornment: createElement("span", { "aria-hidden": true }, "#"),
        endAdornment: createElement("button", { type: "button", "aria-label": "Clear" }, "×"),
      },
      createElement("input", {
        "aria-label": "Reference",
        name: "reference",
        defaultValue: "TEST-42",
        required: true,
      }),
    ),
  );

  assert.match(html, /^<div dir="rtl" data-suna-component="input-group" data-size="md">/);
  assert.match(
    html,
    /data-slot="start-adornment"><span aria-hidden="true">#<\/span><\/div><div data-slot="control"><input /,
  );
  assert.match(
    html,
    /<input (?=[^>]*aria-label="Reference")(?=[^>]*name="reference")(?=[^>]*value="TEST-42")(?=[^>]*required="")[^>]*\/><\/div><div data-slot="end-adornment"><button (?=[^>]*type="button")(?=[^>]*aria-label="Clear")[^>]*>×<\/button>/,
  );
  assert.equal((html.match(/<input /g) ?? []).length, 1);
  assert.doesNotMatch(html, /tabindex=|role=/);
});

test("InputGroup renders all supported sizes and omits empty slots", () => {
  for (const size of ["sm", "md", "lg", "xl"]) {
    const html = renderToStaticMarkup(
      createElement(
        InputGroup,
        { size, startAdornment: false },
        createElement("input", { "aria-label": "Reference", readOnly: true, disabled: true }),
      ),
    );

    assert.ok(html.startsWith(`<div data-suna-component="input-group" data-size="${size}">`));
    assert.match(html, /data-slot="control"><input (?=[^>]*readOnly="")(?=[^>]*disabled="")/);
    assert.doesNotMatch(html, /data-slot="(?:start|end)-adornment"/);
  }
});

test("InputGroup permits a composed control and preserves a zero-valued adornment", () => {
  function Control() {
    return createElement("input", { "aria-label": "Quantity", "aria-invalid": "true" });
  }

  const html = renderToStaticMarkup(
    createElement(InputGroup, { startAdornment: 0 }, createElement(Control)),
  );

  assert.match(html, /data-slot="start-adornment">0<\/div>/);
  assert.match(html, /data-slot="control"><input aria-label="Quantity" aria-invalid="true"\/>/);
});
