import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { mount } from "../../client.mjs";
import {
  createRovingFocusRegistry,
  getRovingFocusTarget,
  RovingFocusProvider,
  useRovingFocusItem,
} from "../../../dist/primitives/roving-focus/index.js";

const requireThemesTool = createRequire(
  new URL("../../../../suna-themes/package.json", import.meta.url),
);
const { renderToString } = requireThemesTool("react-dom/server");

test("RovingFocusRegistry orders stable records and removes registrations idempotently", () => {
  const registry = createRovingFocusRegistry();
  const first = { id: "second", disabled: false, order: 2, ref: { current: null } };
  const second = { id: "first", disabled: false, order: 1, ref: { current: null } };
  const unregisterFirst = registry.register(first);
  const unregisterSecond = registry.register(second);

  assert.deepEqual(
    registry.getItems().map((item) => item.id),
    ["first", "second"],
  );
  unregisterSecond();
  unregisterSecond();
  assert.deepEqual(
    registry.getItems().map((item) => item.id),
    ["second"],
  );
  unregisterFirst();
  assert.deepEqual(registry.getItems(), []);
});

test("RovingFocusRegistry rejects empty and duplicate stable IDs", () => {
  const registry = createRovingFocusRegistry();
  const item = { id: "one", disabled: false, order: 0, ref: { current: null } };
  assert.throws(() => registry.register({ ...item, id: "" }), /IDs must be non-empty/);
  registry.register(item);
  assert.throws(() => registry.register(item), /Duplicate roving focus item ID/);
});

test("RovingFocus moves by orientation, honors RTL, skips disabled items, and loops only when enabled", () => {
  const items = [
    { id: "one", disabled: false, order: 0 },
    { id: "disabled", disabled: true, order: 1 },
    { id: "two", disabled: false, order: 2 },
  ];
  const base = {
    currentId: "one",
    orientation: "horizontal",
    direction: "ltr",
    loop: true,
    homeEnd: true,
  };

  assert.equal(getRovingFocusTarget(items, { ...base, key: "ArrowRight" }), "two");
  assert.equal(getRovingFocusTarget(items, { ...base, key: "ArrowLeft" }), "two");
  assert.equal(
    getRovingFocusTarget(items, { ...base, key: "ArrowRight", direction: "rtl" }),
    "two",
  );
  assert.equal(getRovingFocusTarget(items, { ...base, currentId: "two", key: "ArrowDown" }), null);
  assert.equal(
    getRovingFocusTarget(items, { ...base, currentId: "two", key: "ArrowRight", loop: false }),
    null,
  );
  assert.equal(getRovingFocusTarget(items, { ...base, key: "Home" }), "one");
  assert.equal(getRovingFocusTarget(items, { ...base, key: "End" }), "two");
});

function RovingButton({ id, order, disabled = false }) {
  const item = useRovingFocusItem({ id, order, disabled });
  return createElement("button", { ...item, id, disabled, type: "button" }, id);
}

test("RovingFocus gives one deterministic server-rendered tab stop and skips disabled items", () => {
  const html = renderToString(
    createElement(
      RovingFocusProvider,
      { orientation: "vertical", initialTabStopOrder: 0 },
      createElement(
        "div",
        null,
        createElement(RovingButton, { id: "first", order: 0 }),
        createElement(RovingButton, { id: "disabled", order: 1, disabled: true }),
        createElement(RovingButton, { id: "last", order: 2 }),
      ),
    ),
  );

  assert.match(html, /<button(?=[^>]*id="first")[^>]*tabindex="0"/);
  assert.match(html, /<button(?=[^>]*id="disabled")[^>]*tabindex="-1"/);
  assert.match(html, /<button(?=[^>]*id="last")[^>]*tabindex="-1"/);
});

test("RovingFocus has no navigation target for an entirely disabled group", () => {
  assert.equal(
    getRovingFocusTarget([{ id: "a", order: 0, disabled: true }], {
      key: "Home",
      homeEnd: true,
      currentId: "a",
    }),
    null,
  );
});

test("RovingFocus reports one active item change per keyboard move", async (t) => {
  const changes = [];
  const client = await mount(
    createElement(
      RovingFocusProvider,
      { onActiveIdChange: (id) => changes.push(id) },
      createElement(RovingButton, { id: "first", order: 0 }),
      createElement(RovingButton, { id: "last", order: 1 }),
    ),
  );
  t.after(client.unmount);
  await client.key(client.get("#first"), "ArrowRight");
  assert.equal(document.activeElement.id, "last");
  assert.deepEqual(changes, ["last"]);
});
