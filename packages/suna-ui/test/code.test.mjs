import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement, createRef } from "react";
import { Code } from "../dist/code.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Code renders a native inline code element with the default size", () => {
  assert.equal(
    renderToStaticMarkup(createElement(Code, null, "const total = 3")),
    '<code data-suna-component="code" data-size="md">const total = 3</code>',
  );
});

test("Code supports all four sizes and keeps ownership of its styling attributes", () => {
  for (const size of ["xs", "sm", "md", "lg"]) {
    const html = renderToStaticMarkup(
      createElement(Code, { size, "data-suna-component": "text", "data-size": "xl" }, "value"),
    );
    assert.equal(html, `<code data-suna-component="code" data-size="${size}">value</code>`);
  }
});

test("Code preserves native attributes, children and the ref", () => {
  const children = createElement("em", null, "değer");
  const ref = createRef();
  const props = {
    ref,
    id: "example",
    className: "example-code",
    dir: "rtl",
    lang: "tr",
    "aria-describedby": "example-help",
  };
  assert.equal(Code(props).props.ref, ref);
  assert.equal(
    renderToStaticMarkup(createElement(Code, props, children)),
    '<code id="example" class="example-code" dir="rtl" lang="tr" aria-describedby="example-help" data-suna-component="code" data-size="md"><em>değer</em></code>',
  );
});

test("Code escapes source text and ignores a raw HTML prop supplied at runtime", () => {
  const html = renderToStaticMarkup(
    createElement(Code, { dangerouslySetInnerHTML: { __html: "<b>format</b>" } }, "<b>&</b>"),
  );
  assert.equal(
    html,
    '<code data-suna-component="code" data-size="md">&lt;b&gt;&amp;&lt;/b&gt;</code>',
  );
});

test("Code renders long identifiers in full", () => {
  const identifier = "ExampleIdentifier".repeat(50);
  assert.equal(
    renderToStaticMarkup(createElement(Code, null, identifier)),
    `<code data-suna-component="code" data-size="md">${identifier}</code>`,
  );
});

test("Code CSS uses the Suna Code composites and wraps unbroken text when required", async () => {
  const css = await readFile(new URL("../src/styles/code.css", import.meta.url), "utf8");

  assert.match(css, /@layer suna\.components\s*\{/);
  assert.match(css, /:where\(\[data-suna-component="code"\]\)\s*\{[^}]*overflow-wrap: anywhere;/);
  for (const size of ["xs", "sm", "md", "lg"]) {
    const selector = size === "md" ? '[data-suna-component="code"]' : `[data-size="${size}"]`;
    const ruleStart = css.indexOf(`${selector}) {`);
    assert.notEqual(ruleStart, -1);
    const rule = css.slice(ruleStart, css.indexOf("}", ruleStart));
    assert.ok(rule.includes(`font: var(--suna-semantic-typography-code-${size});`));
    assert.ok(
      rule.includes(`letter-spacing: var(--suna-theme-typography-code-${size}-letter-spacing);`),
    );
  }
  assert.doesNotMatch(css, /\b(?:lining-nums|tabular-nums|lnum|tnum)\b/);
});
