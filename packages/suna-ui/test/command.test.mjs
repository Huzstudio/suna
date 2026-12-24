import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Command } from "../dist/command.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

const items = [
  {
    value: "rename",
    label: "Rename item",
    category: "Actions",
    shortcut: "⌘R",
    keywords: ["edit", "title"],
  },
  {
    value: "archive",
    label: "Archive item",
    description: "Move this item to the archive.",
    disabled: true,
  },
];

test("Command renders a modal with a labelled Combobox query field", () => {
  const html = renderToStaticMarkup(
    createElement(Command, {
      items,
      open: true,
      title: "Quick actions",
      description: "Choose an action for this item.",
      searchLabel: "Search actions",
      placeholder: "Type to filter actions",
    }),
  );

  assert.match(html, /<dialog[^>]*role="dialog"[^>]*aria-modal="true"/);
  assert.match(html, /<h2[^>]*>Quick actions<\/h2>/);
  assert.match(html, /Choose an action for this item\./);
  assert.match(html, /aria-label="Search actions"/);
  assert.match(html, /placeholder="Type to filter actions"/);
  assert.match(html, /data-suna-component="command"/);
  assert.doesNotMatch(html, /role="listbox"|role="option"/);
});

test("Command stays absent from server markup while closed", () => {
  const html = renderToStaticMarkup(createElement(Command, { items }));

  assert.equal(html, "");
});

test("Command rejects duplicate item values through its Combobox collection", () => {
  assert.throws(
    () =>
      renderToStaticMarkup(
        createElement(Command, {
          items: [
            { value: "same", label: "First" },
            { value: "same", label: "Second" },
          ],
          open: true,
        }),
      ),
    /option values must be unique/,
  );
});
