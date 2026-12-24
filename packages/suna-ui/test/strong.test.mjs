import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement, createRef } from "react";
import { Strong } from "../dist/strong.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Strong renders native importance inline and preserves the ref and language", () => {
  const ref = createRef();
  const strong = Strong({ ref, role: "presentation", lang: "tr", children: "önemli" });
  assert.equal(strong.props.ref, ref);
  assert.equal(
    renderToStaticMarkup(createElement("p", null, "Bu adım ", strong, ".")),
    '<p>Bu adım <strong lang="tr" data-suna-component="strong">önemli</strong>.</p>',
  );
});

test("Strong applies only the canonical semibold weight", () => {
  const css = readFileSync(new URL("../src/styles/strong.css", import.meta.url), "utf8");
  const tokens = readFileSync(
    new URL("../../suna-tokens/dist/tokens.css", import.meta.url),
    "utf8",
  );
  assert.match(css, /font-weight: var\(--suna-primitive-typography-font-weight-semibold-weight\);/);
  assert.equal(css.match(/;/g)?.length, 1);
  assert.match(tokens, /--suna-primitive-typography-font-weight-semibold-weight: 600;/);
});
