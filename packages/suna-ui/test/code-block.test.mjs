import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { CodeBlock } from "../dist/code-block.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("CodeBlock renders source as escaped text in a keyboard-scrollable pre element", () => {
  const html = renderToStaticMarkup(
    h(CodeBlock, {
      code: "<script>alert(1)</script>\nconst total = 3",
      filename: "sample.ts",
      language: "TypeScript",
    }),
  );
  assert.match(html, /data-suna-component="code-block"/);
  assert.match(html, /data-slot="filename">sample\.ts/);
  assert.match(html, /data-slot="language">TypeScript/);
  assert.match(html, /<pre role="group" tabindex="0" aria-label="Code example: sample\.ts"/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(html, /<script>alert/);
});

test("CodeBlock forwards caller-supplied actions without coupling to another component", () => {
  const html = renderToStaticMarkup(
    h(CodeBlock, { code: "value", actions: h("button", { type: "button" }, "Copy") }),
  );
  assert.match(html, /data-slot="actions"><button type="button">Copy<\/button>/);
});

test("CodeBlock CSS bounds the region and keeps overflow keyboard reachable", async () => {
  const css = await readFile(new URL("../src/styles/code-block.css", import.meta.url), "utf8");
  assert.match(css, /max-block-size:\s*var\(--suna-component-sizing-code-block-max-height-value\)/);
  assert.match(css, /overflow:\s*auto/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /white-space:\s*pre/);
});
