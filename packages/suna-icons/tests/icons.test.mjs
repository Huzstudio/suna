import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

import { build } from "esbuild";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as icons from "@huzstudio/suna-icons";

const { ArrowRightIcon, HeartIcon, LogoGithubIcon } = icons;
const render = (Icon, props) => renderToStaticMarkup(createElement(Icon, props));

test("exports every icon as an inline SVG with its source viewBox", () => {
  assert.equal(Object.keys(icons).length, 515);
  for (const [name, Icon] of Object.entries(icons)) {
    assert.match(name, /^[A-Z][A-Za-z0-9]*Icon$/);
    for (const variant of ["outline", "filled", "sharp"]) {
      const markup = render(Icon, { variant });
      assert.match(markup, /^<svg .*viewBox="[^"]+"/);
      assert.doesNotMatch(markup, /<image|<use|<script|variant=/);
    }
  }
});

test("ships all variants while preserving the existing default arrow", () => {
  const arrow = render(ArrowRightIcon);
  assert.match(arrow, /viewBox="0 0 20 20"/);
  assert.match(arrow, /d="M4 10h11m-5-5 5 5-5 5"/);
  const outline = render(HeartIcon);
  const filled = render(HeartIcon, { variant: "filled" });
  const sharp = render(HeartIcon, { variant: "sharp" });
  assert.equal(outline, render(HeartIcon, { variant: "outline" }));
  assert.equal(new Set([outline, filled, sharp]).size, 3);
  assert.equal(render(LogoGithubIcon), render(LogoGithubIcon, { variant: "sharp" }));
});

test("defaults to currentColor and supports dimensions, styling and native SVG attributes", () => {
  assert.match(render(HeartIcon), /color="currentColor"/);
  const markup = render(HeartIcon, {
    size: "1.5em",
    width: 32,
    color: "rebeccapurple",
    className: "primary",
    style: { opacity: 0.5 },
    "data-test": "icon",
    preserveAspectRatio: "xMidYMid meet",
  });
  for (const attribute of [
    'width="32"',
    'height="1.5em"',
    'color="rebeccapurple"',
    'class="primary"',
    'style="opacity:0.5"',
    'data-test="icon"',
    'preserveAspectRatio="xMidYMid meet"',
  ]) {
    assert.ok(markup.includes(attribute), attribute);
  }
});

test("decorative and labelled icons expose appropriate accessibility attributes", () => {
  const decorative = render(HeartIcon, { "aria-label": " " });
  assert.match(decorative, /aria-hidden="true"/);
  assert.match(decorative, /focusable="false"/);
  assert.doesNotMatch(decorative, /role=/);
  for (const [property, value] of [
    ["aria-label", "Favorite"],
    ["aria-labelledby", "favorite-caption"],
  ]) {
    const named = render(HeartIcon, { [property]: value });
    assert.ok(named.includes(`${property}="${value}"`));
    assert.match(named, /role="img"/);
    assert.doesNotMatch(named, /aria-hidden=/);
  }
});

test("a browser bundle importing one named icon excludes every other icon", async () => {
  const result = await build({
    absWorkingDir: fileURLToPath(new URL("..", import.meta.url)),
    stdin: {
      contents: 'export { HeartIcon } from "@huzstudio/suna-icons";',
      resolveDir: fileURLToPath(new URL("..", import.meta.url)),
    },
    write: false,
    platform: "browser",
    bundle: true,
    minify: true,
    format: "esm",
    external: ["react", "react/jsx-runtime"],
    metafile: true,
  });
  const [output] = Object.values(result.metafile.outputs);
  const includedIcons = Object.entries(output.inputs)
    .filter(([path, input]) => path.startsWith("dist/generated/icons/") && input.bytesInOutput > 0)
    .map(([path]) => path);
  assert.deepEqual(includedIcons, ["dist/generated/icons/heart.js"]);
  assert.doesNotMatch(result.outputFiles[0].text, /M4 10h11/);
});
