import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement, createRef } from "react";
import { Emphasis } from "../dist/emphasis.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Emphasis renders native stress emphasis inline and preserves the ref and language", () => {
  const ref = createRef();
  const emphasis = Emphasis({ ref, role: "presentation", lang: "tr", children: "şimdi" });
  assert.equal(emphasis.props.ref, ref);
  assert.equal(
    renderToStaticMarkup(createElement("p", null, "Kontrolü ", emphasis, " yapın.")),
    '<p>Kontrolü <em lang="tr" data-suna-component="emphasis">şimdi</em> yapın.</p>',
  );
});

test("Emphasis styles only the font style so parent typography and color can inherit", () => {
  const css = readFileSync(new URL("../src/styles/emphasis.css", import.meta.url), "utf8");
  assert.match(css, /:where\(\[data-suna-component="emphasis"\]\)\s*\{\s*font-style: italic;\s*\}/);
  assert.equal(css.match(/;/g)?.length, 1);
});
