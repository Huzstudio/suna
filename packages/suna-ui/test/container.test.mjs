import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createElement as h } from "react";
import { createRequire } from "node:module";
const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");
const containerCss = await readFile(
  new URL("../src/styles/container.css", import.meta.url),
  "utf8",
);
import { Container } from "../dist/container.js";

test("Container applies canonical max widths and selected responsive gutters", () => {
  assert.equal(
    renderToStaticMarkup(h(Container, null, "Content")),
    '<div data-suna-component="container" data-max-width="full">Content</div>',
  );
  const html = renderToStaticMarkup(
    h(Container, { as: "main", gutter: "tablet", id: "main" }, "Content"),
  );
  assert.match(
    html,
    /<main id="main" data-suna-component="container" data-gutter="tablet" data-max-width="full">Content<\/main>/,
  );
  assert.match(
    renderToStaticMarkup(h(Container, { maxWidth: "2xl" }, "Content")),
    /data-max-width="2xl"/,
  );
});

test("Container CSS maps every max-width option to its existing canonical token", () => {
  for (const width of ["2xs", "xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "full"]) {
    const token = `--suna-primitive-responsive-container-${width}-max-width-kullan-m`;
    assert.match(
      containerCss,
      new RegExp(`data-max-width="${width}"[\\s\\S]*?max-inline-size: var\\(${token}\\);`),
    );
  }
});
