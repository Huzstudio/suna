import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { ButtonGroup, ButtonGroupItem } from "../dist/button-group.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("ButtonGroup preserves native actions and their DOM order under RTL", () => {
  const html = renderToStaticMarkup(
    createElement(
      ButtonGroup,
      { "aria-label": "Görünüm işlemleri", dir: "rtl" },
      createElement(ButtonGroupItem, null, "Liste"),
      createElement(ButtonGroupItem, { disabled: true }, "Tablo"),
      createElement(ButtonGroupItem, { type: "submit", form: "view-options" }, "Kaydet"),
    ),
  );

  assert.match(html, /aria-label="Görünüm işlemleri" dir="rtl" role="group"/);
  assert.match(html, /data-suna-component="button-group" data-size="md"/);
  assert.doesNotMatch(html, /data-wrap=|tabindex=|role="toolbar"/i);
  assert.deepEqual(
    [...html.matchAll(/<button([^>]*)>([^<]*)<\/button>/g)].map(([, attributes, label]) => [
      label,
      /type="([^"]+)"/.exec(attributes)?.[1],
      /(?:^| )disabled=/.test(attributes),
    ]),
    [
      ["Liste", "button", false],
      ["Tablo", "button", true],
      ["Kaydet", "submit", false],
    ],
  );
  assert.match(html, /form="view-options"/);
});

test("ButtonGroup supports a referenced group label and explicit wrapping", () => {
  for (const size of ["sm", "md", "lg", "xl"]) {
    const html = renderToStaticMarkup(
      createElement(
        ButtonGroup,
        { "aria-labelledby": "view-title", size, wrap: true },
        createElement(ButtonGroupItem, { type: "reset" }, "Reset"),
      ),
    );

    assert.match(html, /aria-labelledby="view-title"/);
    assert.ok(html.includes(`data-size="${size}" data-wrap="true"`));
    assert.match(html, /<button type="reset" data-suna-component="button-group-item">Reset/);
  }
});

test("ButtonGroup rejects a missing or whitespace-only accessible name", () => {
  for (const props of [{}, { "aria-label": "   ", "aria-labelledby": "" }]) {
    assert.throws(
      () => renderToStaticMarkup(createElement(ButtonGroup, props)),
      /requires an accessible name/,
    );
  }
});
