import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { NavigationMenu } from "../dist/navigation-menu.js";
import { mount } from "./client.mjs";
const { renderToStaticMarkup: render } = createRequire(
  new URL("../../suna-themes/package.json", import.meta.url),
)("react-dom/server");
test("NavigationMenu exposes named native controls and starts closed", () => {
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
  const html = render(h(NavigationMenu, props));
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, /aria-label="Actions"/);
  assert.doesNotMatch(html, /Nested/);
  assert.match(html, /aria-current="page"/);
  assert.match(html, /href="\/a"/);
});

test("NavigationMenu keeps all destinations in the tab order and supports arrow shortcuts", async (t) => {
  const items = [
    { id: "home", label: "Home", href: "#home" },
    { id: "team", label: "Team", href: "#team" },
  ];
  const app = await mount(h(NavigationMenu, { label: "Sections", items }));
  t.after(app.unmount);
  const [home, team] = app.all("a");
  assert.equal(home.tabIndex, 0);
  assert.equal(team.tabIndex, 0);
  await app.key(home, "ArrowRight");
  assert.ok(document.activeElement === team, "ArrowRight focuses the next destination");
});
