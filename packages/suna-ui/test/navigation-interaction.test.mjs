import { test } from "node:test";
import assert from "node:assert/strict";
import { cloneElement as clone, createRef } from "react";
import { mount } from "./client.mjs";
import { interactiveCases as cases } from "./interactive.browser.mjs";

test("menus navigate, filter and return from a nested branch", async (t) => {
  const picked = [];
  const m = await mount(
    clone(cases["dropdown-menu"], {
      items: [
        { id: "1", label: "First" },
        { id: "sep", type: "separator" },
        { id: "no", label: "Disabled", disabled: true },
        {
          id: "nest",
          label: "Other",
          children: [{ id: "2", label: "Second", type: "checkbox", checked: true }],
        },
      ],
      onSelect: (id) => picked.push(id),
    }),
  );
  t.after(m.unmount);
  const trigger = m.get("button");
  await m.key(trigger, "ArrowDown");
  assert.equal(document.activeElement.textContent, "First");
  await m.key(document.activeElement, "o");
  assert.match(document.activeElement.textContent, /Other/);
  await m.key(document.activeElement, "ArrowRight");
  assert.equal(m.all('[role="menu"]').length, 2);
  await m.key(document.activeElement, "ArrowLeft");
  assert.equal(m.all('[role="menu"]').length, 1);
  await m.click(document.activeElement);
  await m.click(m.get('[aria-checked="true"]'));
  assert.deepEqual(picked, ["2"]);
  assert.ok(document.activeElement === trigger);
  await m.click(trigger);
  await m.key(document.activeElement, "Escape");
  assert.equal(trigger.getAttribute("aria-expanded"), "false");
});
test("context menu supports pointer coordinates, Shift F10 and outside dismissal", async (t) => {
  const m = await mount(cases["context-menu"]);
  t.after(m.unmount);
  const trigger = m.get("button");
  const event = await m.fire(trigger, "contextmenu", { clientX: 70, clientY: 80 });
  assert.ok(event.defaultPrevented);
  assert.ok(m.get('[role="menu"]'));
  await m.fire(document.body, "pointerdown");
  assert.ok(!m.get('[role="menu"]'));
  await m.key(trigger, "F10", { shiftKey: true });
  await m.key(document.activeElement, "Tab");
  assert.equal(trigger.getAttribute("aria-expanded"), "false");
  await m.key(trigger, "ArrowUp");
  assert.equal(document.activeElement.textContent, "More");
  await m.fire(document.body, "focusin");
  assert.equal(trigger.getAttribute("aria-expanded"), "false");
});
test("native navigation panel is separate from current-page link", async (t) => {
  const m = await mount(cases["navigation-menu"]);
  t.after(m.unmount);
  const button = m.get("button");
  await m.click(button);
  assert.equal(m.all("a").length, 2);
  await m.key(m.all("a")[1], "Escape");
  assert.ok(document.activeElement === button);
  await m.click(button);
  await m.fire(document.body, "pointerdown");
  assert.equal(m.all("a").length, 1);
  await m.click(button);
  await m.fire(button, "focusout", { relatedTarget: document.body });
  assert.equal(button.getAttribute("aria-expanded"), "false");
});
test("tabs retain selection when focus leaves the group", async (t) => {
  const changes = [];
  const m = await mount(clone(cases.tabs, { onValueChange: (v) => changes.push(v) }));
  t.after(m.unmount);
  const tabs = m.all('[role="tab"]');
  await m.key(tabs[0], "ArrowRight");
  await m.click(tabs[1]);
  await m.fire(tabs[1], "focusout", { relatedTarget: document.body });
  assert.equal(tabs[1].getAttribute("aria-selected"), "true");
  assert.deepEqual(changes, ["b"]);
});
test("pagination shows the correct window at both edges and the middle", async (t) => {
  const m = await mount(cases.pagination);
  t.after(m.unmount);
  for (const page of [1, 6, 12]) {
    await m.render(clone(cases.pagination, { currentPage: page, pageCount: 12 }));
    assert.equal(m.get('[aria-current="page"]').textContent, String(page));
  }
});
test("modal cancel, backdrop and nested lock cleanup", async (t) => {
  const m = await mount(cases.dialog);
  t.after(m.unmount);
  const dialog = m.get("dialog");
  assert.equal(dialog.open, true);
  await m.fire(dialog, "pointerdown", { clientX: 1, clientY: 1 });
  await m.fire(dialog, "pointercancel");
  await m.fire(dialog, "click", { clientX: 1, clientY: 1 });
  assert.equal(dialog.open, true);
  await m.fire(dialog, "cancel");
  assert.ok(!m.get("dialog"));
  await m.render(clone(cases.dialog, { key: "outer" }, cases.drawer));
  assert.equal(m.all("dialog").length, 2);
  await m.click(m.all("button").at(-1));
  assert.equal(m.all("dialog").length, 1);
  await m.fire(m.get("dialog"), "pointerdown", { clientX: 2, clientY: 2 });
  await m.fire(m.get("dialog"), "click", { clientX: 2, clientY: 2 });
  assert.ok(!m.get("dialog"));
});
test("alert dismissal is explicit and confirmation can be vetoed", async (t) => {
  let count = 0;
  const m = await mount(clone(cases["alert-dialog"], { onConfirm: () => ++count > 1 }));
  t.after(m.unmount);
  const confirm = m.all("button").find((button) => button.textContent === "Reset");
  await m.click(confirm);
  assert.ok(m.get("dialog"));
  await m.click(confirm);
  assert.ok(!m.get("dialog"));
  await m.render(clone(cases["alert-dialog"], { key: "cancel" }));
  await m.click(m.all("button").find((button) => button.textContent === "Cancel"));
  assert.ok(!m.get("dialog"));
});

test("controlled native dialog ignores bubbled cancel and requests close for a form completion", async (t) => {
  const requests = [];
  const m = await mount(
    clone(cases.dialog, { open: true, onOpenChange: (next) => requests.push(next) }),
  );
  t.after(m.unmount);
  const dialog = m.get("dialog");
  await m.fire(m.get("button"), "cancel");
  await m.fire(dialog, "close");
  assert.deepEqual(requests, []);
  dialog.open = false;
  await m.fire(dialog, "close");
  assert.deepEqual(requests, [false]);
  assert.equal(dialog.open, true);
});

test("selected tabs do not send redundant value changes", async (t) => {
  const changes = [];
  const m = await mount(clone(cases.tabs, { onValueChange: (value) => changes.push(value) }));
  t.after(m.unmount);
  await m.click(m.get('[aria-selected="true"]'));
  assert.deepEqual(changes, []);
});

test("Typeahead in a portaled submenu does not move focus into its parent menu", async (t) => {
  const client = await mount(
    clone(cases["dropdown-menu"], {
      items: [
        { id: "more", label: "More", children: [{ id: "edit", label: "Edit" }] },
        { id: "zoom", label: "Zoom" },
      ],
    }),
  );
  t.after(client.unmount);
  await client.key(client.get("button"), "ArrowDown");
  await client.key(document.activeElement, "ArrowRight");
  assert.equal(document.activeElement.textContent, "Edit");
  await client.key(document.activeElement, "z");
  assert.equal(document.activeElement.textContent, "Edit");
  assert.equal(client.all('[role="menu"]').length, 2);
});

test("Dialogs keep their modal session when an initial focus ref is replaced", async (t) => {
  const requests = [];
  const tree = (initialFocusRef) =>
    clone(cases.dialog, {
      open: true,
      initialFocusRef,
      onOpenChange: (next) => requests.push(next),
    });
  const client = await mount(tree(createRef()));
  t.after(client.unmount);
  const dialog = client.get("dialog");
  dialog.showModal = () => assert.fail("Existing modal was unexpectedly reopened");
  const close = dialog.close;
  dialog.close = () => assert.fail("Existing modal was unexpectedly closed");
  try {
    await client.render(tree(createRef()));
    assert.equal(dialog.open, true);
    assert.deepEqual(requests, []);
  } finally {
    dialog.close = close;
  }
});

test("ArrowDown moves into a navigation panel both before and after opening", async (t) => {
  const ui = await mount(cases["navigation-menu"]);
  t.after(ui.unmount);
  const trigger = ui.get("button");
  await ui.key(trigger, "ArrowRight");
  await ui.key(trigger, "ArrowDown");
  assert.equal(trigger.getAttribute("aria-expanded"), "true");
  await ui.key(trigger, "ArrowDown");
  assert.ok(document.activeElement === ui.all("a")[1]);
});
