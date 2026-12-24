import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement, createRef } from "react";
import { Heading } from "../dist/heading.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Heading renders all six native levels with their corresponding default visual sizes", () => {
  for (const level of ["h1", "h2", "h3", "h4", "h5", "h6"]) {
    assert.equal(
      renderToStaticMarkup(createElement(Heading, { as: level }, "Başlık")),
      `<${level} data-suna-component="heading" data-size="${level}">Başlık</${level}>`,
    );
  }
});

test("Heading keeps its level independent of visual size and an adjacent action", () => {
  const action = createElement("button", { type: "button" }, "Aç");
  const html = renderToStaticMarkup(
    createElement(Heading, { as: "h3", size: "h1", action, dir: "rtl", lang: "ar" }, "عنوان"),
  );
  assert.equal(
    html,
    '<div data-suna-heading-group=""><h3 dir="rtl" lang="ar" data-suna-component="heading" data-size="h1">عنوان</h3><button type="button">Aç</button></div>',
  );
});

test("Heading requires an explicit native element and preserves its semantic level", () => {
  for (const props of [{}, { as: "div" }, { as: "h7" }]) {
    assert.throws(() => renderToStaticMarkup(createElement(Heading, props)), TypeError);
  }
  const ref = createRef();
  const heading = Heading({ as: "h2", role: "presentation", "aria-level": 1, ref });
  assert.equal(heading.props.ref, ref);
  assert.equal(
    renderToStaticMarkup(heading),
    '<h2 data-suna-component="heading" data-size="h2"></h2>',
  );
});

test("Heading selects complete typography composites and wraps long content", () => {
  const css = readFileSync(new URL("../src/styles/heading.css", import.meta.url), "utf8");
  for (const level of ["h1", "h2", "h3", "h4", "h5", "h6"]) {
    assert.ok(
      css.includes(
        `[data-size="${level}"]) {\n` +
          `    font: var(--suna-semantic-typography-heading-${level});\n` +
          `    letter-spacing: var(--suna-theme-typography-heading-${level}-letter-spacing);`,
      ),
      `Missing heading composite for ${level}`,
    );
  }
  assert.match(css, /overflow-wrap: anywhere;/);
  assert.match(css, /flex-wrap: wrap;/);
});
