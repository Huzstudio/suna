import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Accordion, AccordionItem } from "../dist/accordion.js";
import {
  applyAccordionToggle,
  createAccordionPanelFocusEffect,
  createAccordionToggleHandler,
  createAccordionTriggerHandler,
  moveTriggerFocus,
} from "../dist/internal/interaction.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToString } = requireThemesTool("react-dom/server");

function renderAccordion(props) {
  return renderToString(
    createElement(
      Accordion,
      props,
      createElement(
        AccordionItem,
        { value: "shipping", label: "Teslimat", leadingIcon: createElement("svg") },
        createElement("a", { href: "/shipping" }, "Teslimat koşulları"),
      ),
      createElement(AccordionItem, { value: "returns", label: "İade" }, "İade koşulları"),
      createElement(
        AccordionItem,
        { value: "unavailable", label: "Arşiv", disabled: true },
        "Arşiv içeriği",
      ),
    ),
  );
}

function parts(html, type) {
  return html.match(new RegExp(`<[^>]+data-slot="accordion-${type}"[^>]*>`, "g")) ?? [];
}

function getAttribute(tag, name) {
  return tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
}

function assertExpanded(html, expected) {
  const triggers = parts(html, "trigger");
  const panels = parts(html, "panel");
  assert.equal(triggers.length, expected.length);
  assert.equal(panels.length, expected.length);
  assert.deepEqual(
    triggers.map((trigger) => getAttribute(trigger, "aria-expanded")),
    expected.map(String),
  );
  assert.deepEqual(
    panels.map((panel) => !/\shidden(?:=""|(?=\s|>))/.test(panel)),
    expected,
  );
}

test("Accordion links each native trigger to its panel and hides decorative icons", () => {
  const html = renderAccordion({ headingLevel: 2, dir: "rtl" });
  const triggers = parts(html, "trigger");
  const panels = parts(html, "panel");

  assert.match(html, /<div dir="rtl" data-suna-component="accordion">/);
  assert.equal((html.match(/<h2 data-slot="accordion-heading"><button/g) ?? []).length, 3);
  assert.match(html, /aria-hidden="true" data-slot="accordion-leading-icon"/);
  assert.equal((html.match(/aria-hidden="true" data-slot="accordion-chevron"/g) ?? []).length, 3);
  assert.equal(new Set([...triggers, ...panels].map((tag) => getAttribute(tag, "id"))).size, 6);

  for (const [index, trigger] of triggers.entries()) {
    const panel = panels[index];
    assert.equal(getAttribute(trigger, "type"), "button");
    assert.equal(getAttribute(trigger, "aria-controls"), getAttribute(panel, "id"));
    assert.equal(getAttribute(panel, "role"), "region");
    assert.equal(getAttribute(panel, "aria-labelledby"), getAttribute(trigger, "id"));
  }
  assert.match(triggers[2], /\sdisabled=""/);
  assert.doesNotMatch(triggers[0], /\sdisabled/);
  assertExpanded(html, [false, false, false]);
  assert.match(html, /<a href="\/shipping">Teslimat koşulları<\/a>/);
});

test("Accordion renders one panel for either a default or a controlled value", () => {
  const initial = renderAccordion({ defaultValue: "shipping" });
  assertExpanded(initial, [true, false, false]);
  assert.match(initial, /<h3 data-slot="accordion-heading">/);
  assertExpanded(renderAccordion({ value: "returns" }), [false, true, false]);
  assertExpanded(renderAccordion({ value: null }), [false, false, false]);
  assertExpanded(renderAccordion({ value: "absent" }), [false, false, false]);
});

test("Accordion supports multiple expanded panels and an outer border", () => {
  const initial = renderAccordion({
    multiple: true,
    defaultValue: ["shipping", "returns"],
    bordered: true,
  });
  assertExpanded(initial, [true, true, false]);
  assert.match(initial, /data-bordered="true"/);
  assertExpanded(renderAccordion({ multiple: true, value: ["returns"] }), [false, true, false]);
});

test("Accordion gives nested and sibling groups independent state and distinct IDs", () => {
  const nestedItem = createElement(
    AccordionItem,
    { value: "shared", label: "Inner heading" },
    "Inner content",
  );
  const html = renderToString(
    createElement(
      "main",
      null,
      createElement(
        Accordion,
        { value: "shared" },
        createElement(
          AccordionItem,
          { value: "shared", label: "Outer heading" },
          createElement(Accordion, { value: null, headingLevel: 4 }, nestedItem),
        ),
      ),
      createElement(Accordion, { defaultValue: "shared" }, nestedItem),
    ),
  );

  assertExpanded(html, [true, false, true]);
  assert.match(html, /<h4 data-slot="accordion-heading">/);
  assert.equal(new Set(parts(html, "trigger").map((tag) => getAttribute(tag, "id"))).size, 3);
});

test("AccordionItem reports missing context", () => {
  assert.throws(
    () => renderToString(createElement(AccordionItem, { value: "orphan", label: "Orphan" })),
    /AccordionItem must be rendered inside an Accordion/,
  );
});

test("Accordion toggles uncontrolled values and reports controlled changes", () => {
  const changes = [];
  const internal = [];
  applyAccordionToggle({
    controlledValue: undefined,
    expandedValue: "shipping",
    itemValue: "shipping",
    setInternalValue: (value) => internal.push(value),
    onValueChange: (value) => changes.push(value),
  });
  applyAccordionToggle({
    controlledValue: "returns",
    expandedValue: "returns",
    itemValue: "shipping",
    setInternalValue: (value) => internal.push(value),
    onValueChange: (value) => changes.push(value),
  });
  applyAccordionToggle({
    controlledValue: undefined,
    expandedValue: null,
    itemValue: "returns",
    setInternalValue: (value) => internal.push(value),
  });
  assert.deepEqual(internal, [null, "returns"]);
  assert.deepEqual(changes, [null, "shipping"]);
  const toggle = createAccordionToggleHandler({
    controlledValue: undefined,
    expandedValue: "shipping",
    setInternalValue: (value) => internal.push(value),
  });
  toggle("shipping");
  assert.equal(internal.at(-1), null);
  const triggered = [];
  const handler = createAccordionTriggerHandler((value) => triggered.push(value), "billing");
  handler({ defaultPrevented: false });
  handler({ defaultPrevented: true });
  assert.deepEqual(triggered, ["billing"]);
});

test("Accordion returns focus when a closing panel contains the active element", () => {
  let focused = 0;
  const trigger = { focus: () => focused++ };
  const activeElement = {};
  const panel = {
    ownerDocument: {
      activeElement,
      getElementById: (id) => (id === "trigger" ? trigger : null),
    },
    contains: (element) => element === activeElement,
  };
  createAccordionPanelFocusEffect({ current: panel }, false, "trigger")();
  assert.equal(focused, 1);
  createAccordionPanelFocusEffect({ current: panel }, true, "trigger")();
  createAccordionPanelFocusEffect({ current: null }, false, "trigger")();
  createAccordionPanelFocusEffect(
    { current: { ...panel, contains: () => false } },
    false,
    "missing",
  )();
  assert.equal(focused, 1);
});

test("Accordion keyboard navigation wraps, supports Home and End, and skips blocked input", () => {
  const root = {};
  const focused = [];
  const trigger = () => ({
    closest: () => root,
    focus() {
      focused.push(this);
    },
  });
  const triggers = [trigger(), trigger(), trigger()];
  root.querySelectorAll = () => triggers;
  const keyEvent = (currentTarget, key, extras = {}) => ({
    currentTarget,
    key,
    defaultPrevented: false,
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    nativeEvent: { isComposing: false },
    preventDefault() {
      this.defaultPrevented = true;
    },
    ...extras,
  });
  moveTriggerFocus(keyEvent(triggers[0], "ArrowUp"));
  assert.equal(focused.at(-1), triggers[2]);
  moveTriggerFocus(keyEvent(triggers[2], "ArrowDown"));
  assert.equal(focused.at(-1), triggers[0]);
  moveTriggerFocus(keyEvent(triggers[1], "Home"));
  assert.equal(focused.at(-1), triggers[0]);
  moveTriggerFocus(keyEvent(triggers[1], "End"));
  assert.equal(focused.at(-1), triggers[2]);

  const ignored = [
    { defaultPrevented: true },
    { altKey: true },
    { ctrlKey: true },
    { metaKey: true },
    { shiftKey: true },
    { nativeEvent: { isComposing: true } },
  ];
  for (const extras of ignored) moveTriggerFocus(keyEvent(triggers[0], "ArrowDown", extras));
  moveTriggerFocus(keyEvent(triggers[0], "Enter"));
  const noRoot = { ...triggers[0], closest: () => null };
  moveTriggerFocus(keyEvent(noRoot, "ArrowDown"));
  moveTriggerFocus(keyEvent(trigger(), "ArrowDown"));
  const nestedRoot = {};
  const nested = { closest: () => nestedRoot, focus: () => assert.fail("Nested trigger focused") };
  root.querySelectorAll = () => [...triggers, nested];
  moveTriggerFocus(keyEvent(triggers[0], "ArrowDown"));
  assert.equal(focused.at(-1), triggers[1]);
});
