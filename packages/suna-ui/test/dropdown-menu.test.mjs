import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { DropdownMenu } from "../dist/dropdown-menu.js";
const { renderToStaticMarkup: render } = createRequire(
  new URL("../../suna-themes/package.json", import.meta.url),
)("react-dom/server");
test("DropdownMenu exposes named native controls and starts closed", () => {
  const props = {
    label: "Actions",
    dir: "rtl",
    items: [
      {
        id: "a",
        label: "A",
        href: "/a",
        current: true,
        links: [{ id: "b", label: "Nested", href: "/b" }],
      },
    ],
    onSelect: () => assert.fail(),
  };
  const html = render(h(DropdownMenu, props));
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, /aria-label="Actions"/);
  assert.doesNotMatch(html, /Nested/);
  assert.match(html, /aria-haspopup="menu"/);
  assert.match(render(h(DropdownMenu, { ...props, disabled: true })), /disabled=""/);
});
