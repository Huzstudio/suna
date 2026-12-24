import assert from "node:assert/strict";
import { test } from "node:test";
import { act, cloneElement, createElement as h, createRef, Fragment, useLayoutEffect } from "react";
import { mount } from "./client.mjs";
import { interactiveCases } from "./interactive.browser.mjs";
import { DismissableLayer } from "../dist/primitives/dismissable-layer/index.js";
import { FocusScope } from "../dist/primitives/focus-scope/index.js";
import { Presence } from "../dist/primitives/presence/index.js";
import { usePositioner } from "../dist/primitives/positioner/index.js";

async function setup(t, content) {
  const client = await mount(content);
  t.after(() => client.unmount());
  return client;
}

const button = (id, props = {}) => h("button", { id, type: "button", ...props }, id);
const pointer = { pointerType: "mouse", clientX: 14, clientY: 16 };
const touch = { pointerType: "touch" };

test("Popover commits geometry, focuses the active cell, and restores its trigger on Escape", async (t) => {
  const ref = createRef();
  const changes = [];
  const content = cloneElement(
    interactiveCases.popover,
    {
      trigger: button("trigger", { ref }),
      title: "Title",
      description: "Description",
      onOpenChange: (next) => changes.push(next),
      direction: "rtl",
    },
    button("prev"),
    button("day", { role: "gridcell", tabIndex: 0 }),
  );
  const panel = cloneElement(content, {}, h("div", { role: "grid" }, content.props.children));
  const { get, click, key, fire } = await setup(t, h(Fragment, null, panel, button("outside")));
  const trigger = get("#trigger");
  assert.equal(ref.current, trigger);
  await click(trigger);
  const dialog = get('[role="dialog"]');
  assert.ok(dialog);
  assert.equal(dialog.getAttribute("dir"), "rtl");
  assert.equal(trigger.getAttribute("aria-controls"), dialog.id);
  assert.equal(document.activeElement?.id, "day");
  assert.ok(dialog.getAttribute("aria-labelledby"));
  assert.ok(dialog.getAttribute("aria-describedby"));
  await fire(trigger, "pointerdown", pointer);
  assert.ok(get('[role="dialog"]'));
  await key(get("#day"), "Escape");
  assert.ok(get('[role="dialog"]') === null);
  assert.equal(document.activeElement?.id, "trigger");
  await click(trigger);
  await fire(get("#outside"), "pointerdown", pointer);
  assert.ok(get('[role="dialog"]') === null);
  await click(trigger);
  await fire(get("#outside"), "focusin");
  assert.ok(get('[role="dialog"]') === null);
  assert.deepEqual(changes, [true, false, true, false, true, false]);
});

test("Popover respects canceled triggers and controlled ownership", async (t) => {
  const changes = [];
  const element = cloneElement(interactiveCases.popover, {
    open: false,
    onOpenChange: (next) => changes.push(next),
  });
  const { get, click, render } = await setup(
    t,
    cloneElement(element, { trigger: button("closed", { onClick: (e) => e.preventDefault() }) }),
  );
  await click(get("#closed"));
  assert.deepEqual(changes, []);
  await render(element);
  await click(get("button"));
  assert.deepEqual(changes, [true]);
  assert.ok(get('[role="dialog"]') === null);
  await render(cloneElement(element, { open: true }));
  assert.ok(get('[role="dialog"]'));
  await click(get("button"));
  assert.deepEqual(changes, [true, false]);
  assert.ok(get('[role="dialog"]'));
});

test("Tooltip retains existing descriptions, excludes touch and dismisses for Escape, blur and hover exit", async (t) => {
  const { get, fire, key } = await setup(
    t,
    cloneElement(interactiveCases.tooltip, {}, button("trigger", { "aria-describedby": "hint" })),
  );
  const trigger = get("#trigger");
  await fire(trigger, "pointerover", touch);
  assert.ok(get('[role="tooltip"]') === null);
  await fire(trigger, "pointerover", pointer);
  const tooltip = get('[role="tooltip"]');
  assert.ok(tooltip);
  assert.equal(trigger.getAttribute("aria-describedby"), "hint " + tooltip.id);
  await fire(trigger, "focusin");
  await key(trigger, "Escape");
  assert.ok(get('[role="tooltip"]') === null);
  await fire(trigger, "focusin");
  assert.ok(get('[role="tooltip"]'));
  await fire(trigger, "focusout");
  assert.ok(get('[role="tooltip"]') === null);
  await fire(trigger, "pointerover", pointer);
  await fire(trigger, "pointerout", pointer);
  assert.equal(trigger.getAttribute("aria-describedby"), "hint");
});

test("HoverCard preserves trigger-to-panel movement and supports touch, focus and keyboard dismissal", async (t) => {
  const { get, fire, key } = await setup(
    t,
    h(
      Fragment,
      null,
      cloneElement(
        interactiveCases["hover-card"],
        { trigger: button("preview") },
        button("panel-link"),
      ),
      button("outside"),
    ),
  );
  const trigger = get("#preview");
  const surface = () => get('[data-suna-component="hover-card"]');
  await fire(trigger, "pointerover", touch);
  assert.ok(surface() === null);
  await fire(trigger, "pointerdown", touch);
  assert.ok(surface());
  await fire(trigger, "pointerdown", touch);
  assert.ok(surface() === null);
  await fire(trigger, "focusin");
  await fire(trigger, "focusout", { relatedTarget: get("#panel-link") });
  assert.ok(surface());
  await fire(trigger, "focusout", { relatedTarget: get("#outside") });
  assert.ok(surface() === null);
  await fire(trigger, "pointerover", pointer);
  await fire(trigger, "pointerout", { ...pointer, relatedTarget: get("#panel-link") });
  assert.ok(surface());
  await fire(surface(), "pointerout", { ...pointer, relatedTarget: trigger });
  assert.ok(surface());
  await fire(surface(), "pointerout", { ...pointer, relatedTarget: get("#outside") });
  assert.ok(surface() === null);
  await fire(trigger, "pointerover", pointer);
  await key(trigger, "Escape");
  assert.ok(surface() === null);
  await fire(trigger, "pointerover", pointer);
  await fire(trigger, "pointerout", pointer);
  assert.ok(surface() === null);
});

test("DismissableLayer sends outside events to the deepest enabled layer only", async (t) => {
  const seen = [];
  const handlers = (name) => ({
    onEscapeKeyDown: () => seen.push(name + "-escape"),
    onPointerDownOutside: () => seen.push(name + "-pointer"),
    onFocusOutside: () => seen.push(name + "-focus"),
  });
  const rootRef = createRef();
  const tree = (enabled) =>
    h(
      Fragment,
      null,
      h(
        DismissableLayer,
        handlers("outer"),
        h(
          "section",
          { ref: rootRef },
          button("parent"),
          h(DismissableLayer, { enabled, ...handlers("inner") }, button("child")),
        ),
      ),
      button("other"),
    );
  const { get, fire, key, render } = await setup(t, tree(true));
  assert.ok(rootRef.current);
  await fire(get("#child"), "pointerdown", pointer);
  await key(get("#child"), "Enter");
  assert.deepEqual(seen, []);
  await fire(get("#parent"), "pointerdown", pointer);
  await fire(get("#other"), "focusin");
  await key(get("#child"), "Escape");
  assert.deepEqual(seen, ["inner-pointer", "inner-focus", "inner-escape"]);
  await render(tree(false));
  await fire(get("#child"), "pointerdown", pointer);
  await fire(get("#other"), "pointerdown", pointer);
  await key(get("#parent"), "Escape");
  assert.deepEqual(seen.slice(3), ["outer-pointer", "outer-escape"]);
});

test("FocusScope wraps enabled stops, returns escaped focus, and respects explicit cancellation", async (t) => {
  const root = createRef();
  const seen = [];
  const view = (enabled, allow = false) =>
    h(
      Fragment,
      null,
      button("outside"),
      h(
        FocusScope,
        {
          enabled,
          trapped: true,
          loop: true,
          onMountAutoFocus: (event) => seen.push(event.target.id),
          onUnmountAutoFocus: (event) => seen.push(event.target.id),
          onFocusOutside: (event) => {
            if (allow) event.preventDefault();
            seen.push(event.defaultPrevented);
          },
        },
        h(
          "section",
          { id: "scope", ref: root },
          button("first"),
          button("disabled", { disabled: true }),
          button("skipped", { tabIndex: -1 }),
          button("last"),
        ),
      ),
    );
  const { get, key, render } = await setup(t, view(false));
  const focus = async (id) => act(async () => get("#" + id).focus());
  await focus("outside");
  await render(view(true));
  assert.equal(root.current?.id, "scope");
  await focus("last");
  await key(get("#last"), "Tab");
  assert.equal(document.activeElement?.id, "first");
  await key(get("#first"), "Tab", { shiftKey: true });
  assert.equal(document.activeElement?.id, "last");
  await focus("outside");
  assert.equal(document.activeElement?.id, "last");
  await render(view(true, true));
  await focus("outside");
  assert.equal(document.activeElement?.id, "outside");
  await focus("first");
  await render(view(false));
  assert.equal(document.activeElement?.id, "outside");
  assert.deepEqual(seen, ["scope", false, true, "scope"]);
});

test("FocusScope with no tab stops temporarily promotes its root and removes the added tab index", async (t) => {
  const view = (enabled) =>
    h(
      Fragment,
      null,
      button("outside"),
      h(FocusScope, { enabled, trapped: true, loop: true }, h("section", { id: "empty" })),
    );
  const { get, key, render } = await setup(t, view(true));
  await act(async () => get("#outside").focus());
  assert.equal(document.activeElement?.id, "empty");
  assert.equal(get("#empty").getAttribute("tabindex"), "-1");
  await key(get("#empty"), "Tab");
  assert.equal(document.activeElement?.id, "empty");
  await render(view(false));
  assert.ok(get("#empty").getAttribute("tabindex") === null);
});

test("Presence waits only for finite animation completion and ignores superseded exits", async (t) => {
  const root = createRef();
  const tree = (present) => h(Presence, { present }, h("section", { ref: root, id: "animated" }));
  const { get, render } = await setup(t, tree(false));
  assert.ok(get("#animated") === null);
  await render(tree(true));
  const first = Promise.withResolvers();
  const second = Promise.withResolvers();
  let finished = first.promise;
  root.current.getAnimations = () => [
    { playState: "idle" },
    { playState: "finished" },
    {
      playState: "running",
      effect: { getTiming: () => ({ iterations: Infinity }) },
      finished: new Promise(() => {}),
    },
    { playState: "running", effect: { getTiming: () => ({ iterations: 1 }) }, finished },
  ];
  await render(tree(false));
  assert.ok(get("#animated"));
  await render(tree(true));
  await act(async () => first.resolve());
  assert.ok(get("#animated"));
  finished = second.promise;
  await render(tree(false));
  assert.ok(get("#animated"));
  await act(async () => second.reject(new Error("canceled")));
  assert.ok(get("#animated") === null);
});

function GeometryProbe(options) {
  const geometry = usePositioner(options);
  return h("output", { id: "panel", "data-position": geometry ? JSON.stringify(geometry) : null });
}

test("Positioner respects a constrained collision boundary and drops stale geometry while disabled", async (t) => {
  const bounds = {
    getBoundingClientRect: () => ({
      top: 20,
      left: 20,
      right: 220,
      bottom: 180,
      width: 200,
      height: 160,
    }),
  };
  const anchorRef = createRef();
  const floatingRef = createRef();
  const arrowRef = createRef();
  const tree = (options) =>
    h(
      Fragment,
      null,
      h("button", { ref: anchorRef }, "anchor"),
      h("div", { ref: floatingRef }, h("span", { ref: arrowRef })),
      h(GeometryProbe, {
        anchorRef,
        floatingRef,
        arrowRef,
        placement: "bottom-start",
        offset: 2,
        ...options,
      }),
    );
  const { get, render } = await setup(t, tree({ enabled: false }));
  const current = () => JSON.parse(get("#panel").getAttribute("data-position"));
  assert.equal(current(), null);
  await render(tree({ enabled: true, collisionBoundary: bounds }));
  assert.ok(current());
  assert.ok(current().x >= 20);
  assert.ok(current().y >= 20);
  assert.ok(Number.isFinite(current().arrowX) || Number.isFinite(current().arrowY));
  await render(tree({ enabled: true, collisionBoundary: [bounds], trackAnimationFrame: true }));
  assert.ok(current());
  await render(tree({ enabled: false }));
  assert.equal(current(), null);
});

test("Nested focus scopes admit registered branches and constrain only the innermost trap", async (t) => {
  const outside = [];
  const tree = (branch, enabled) =>
    h(
      Fragment,
      null,
      button("escape"),
      h("div", { id: "branch" }, button("branch-button")),
      h(
        FocusScope,
        { trapped: true, loop: true, onFocusOutside: () => outside.push("outer") },
        h(
          "div",
          { id: "outer", tabIndex: -1 },
          button("outer-button"),
          h(
            FocusScope,
            {
              trapped: true,
              enabled,
              loop: true,
              branches: [branch],
              onFocusOutside: () => outside.push("inner"),
            },
            h("div", { id: "inner", tabIndex: -1 }, button("inner-button")),
          ),
        ),
      ),
    );
  const { get, render, key } = await setup(t, tree(null, false));
  const focus = async (id) => act(async () => get("#" + id).focus());
  await focus("outer-button");
  await render(tree(get("#branch"), true));
  await focus("inner-button");
  await focus("branch-button");
  assert.deepEqual(outside, []);
  await key(get("#branch-button"), "Tab");
  assert.equal(document.activeElement?.id, "inner-button");
  await focus("escape");
  assert.deepEqual(outside, ["inner"]);
  assert.equal(document.activeElement?.id, "inner-button");
  await render(tree(null, false));
  assert.equal(document.activeElement?.id, "outer-button");
  assert.equal(get("#inner").getAttribute("tabindex"), "-1");
  await focus("escape");
  assert.deepEqual(outside, ["inner", "outer"]);
});

test("Layer, scope, presence and overlay preserve callback ref cleanups on removal", async (t) => {
  const attached = [];
  const detached = [];
  function ref(node) {
    const id = node.id;
    attached.push(id);
    return () => {
      detached.push(id);
    };
  }
  const { render } = await setup(
    t,
    h(
      Fragment,
      null,
      h(DismissableLayer, null, button("layer", { ref })),
      h(FocusScope, null, button("scope", { ref })),
      h(Presence, { present: true }, button("animation", { ref })),
      cloneElement(interactiveCases.tooltip, {}, button("hint", { ref })),
    ),
  );
  await render(null);
  assert.deepEqual(attached.sort(), ["animation", "hint", "layer", "scope"]);
  assert.deepEqual(detached.sort(), attached);
});

test("HoverCard and Tooltip respect prevented pointer and focus handlers", async (t) => {
  const cancel = (e) => e.preventDefault();
  const trigger = button("hint", {
    onPointerEnter: cancel,
    onPointerLeave: cancel,
    onFocus: cancel,
    onBlur: cancel,
    onPointerDown: cancel,
  });
  const tooltip = cloneElement(interactiveCases.tooltip, {}, trigger);
  const hover = cloneElement(interactiveCases["hover-card"], { trigger });
  const { get, render, fire } = await setup(t, tooltip);
  for (const element of [tooltip, hover]) {
    await render(element);
    const target = get("#hint");
    await fire(target, "pointerover", pointer);
    await fire(target, "pointerdown", touch);
    await fire(target, "focusin");
    assert.ok(get("[data-suna-component]") === null);
    await render(cloneElement(element, { defaultOpen: true, key: "open" }));
    await fire(get("#hint"), "focusout");
    await fire(get("#hint"), "pointerout", pointer);
    assert.ok(get("[data-suna-component]"));
  }
});

test("Positioner measures lateral alignments, missing anchors and RTL edges", async (t) => {
  const anchorRef = createRef();
  const floatingRef = createRef();
  const arrowRef = createRef();
  const tree = (placement, show = true) =>
    h(
      Fragment,
      null,
      show && h("div", { ref: anchorRef }),
      h("div", { ref: floatingRef }, h("span", { ref: arrowRef })),
      h(GeometryProbe, {
        anchorRef,
        floatingRef,
        arrowRef,
        placement,
        direction: "rtl",
        alignmentOffset: Number.NaN,
        offset: Number.NaN,
        collisionPadding: Number.NaN,
        trackAnimationFrame: true,
      }),
    );
  const { get, render } = await setup(t, tree("left", false));
  const current = () => JSON.parse(get("#panel").getAttribute("data-position"));
  assert.equal(current(), null);
  await render(tree("right-start"));
  assert.equal(current().placement, "right-start");
  assert.ok(Number.isFinite(current().arrowY));
  assert.equal(current().arrowX, null);
  anchorRef.current.getBoundingClientRect = () => ({
    left: 300,
    top: 100,
    right: 350,
    bottom: 150,
    width: 50,
    height: 50,
  });
  await render(tree("left-end"));
  assert.equal(current().placement, "left-end");
  assert.equal(current().x, 180);
  assert.equal(current().y, 114);
  await render(tree("right"));
  assert.equal(current().y, 107);
  await render(tree("right", false));
  assert.equal(current(), null);
});

test("An outer trap recovers to its root when the last inner stop becomes disabled", async (t) => {
  const { get, key } = await setup(
    t,
    h(
      Fragment,
      null,
      button("outside"),
      h(
        FocusScope,
        { trapped: true, loop: true },
        h(
          "section",
          { id: "root" },
          h(FocusScope, null, h("section", null, button("inside", { tabIndex: 0 }))),
          button("other"),
        ),
      ),
    ),
  );
  await act(async () => get("#inside").focus());
  get("#inside").disabled = true;
  await act(async () => get("#outside").focus());
  assert.equal(document.activeElement?.id, "root");
  await act(async () => get("#other").focus());
  await key(get("#other"), "Tab", { shiftKey: true });
  assert.equal(document.activeElement?.id, "other");
});

test("Layer order follows registration across independent roots", async (t) => {
  const events = [];
  const layer = (id) => h(DismissableLayer, { onEscapeKeyDown: () => events.push(id) }, button(id));
  const { get, key, render } = await setup(t, h(Fragment, null, layer("first"), layer("second")));
  await key(get("#first"), "Escape");
  assert.deepEqual(events, ["second"]);
  await render(h(Fragment, null, layer("first")));
  await key(get("#first"), "Escape");
  assert.deepEqual(events, ["second", "first"]);
});

test("Positioner observes viewport and element changes and detaches when the overlay closes", async (t) => {
  const observed = new Set();
  let notify;
  const originalObserver = window.ResizeObserver;
  const viewport = window.visualViewport;
  const events = new Set();
  try {
    window.ResizeObserver = class {
      constructor(callback) {
        notify = callback;
      }
      observe(target) {
        observed.add(target);
      }
      disconnect() {
        observed.clear();
      }
    };
    window.visualViewport = {
      addEventListener(type, callback) {
        events.add(type);
        assert.equal(typeof callback, "function");
      },
      removeEventListener(type) {
        events.delete(type);
      },
    };
    const { get, fire, key } = await setup(
      t,
      cloneElement(interactiveCases.tooltip, {}, button("source", { style: { direction: "rtl" } })),
    );
    const trigger = get("#source");
    await fire(trigger, "focusin");
    const tooltip = get('[role="tooltip"]');
    assert.ok(observed.has(trigger));
    assert.ok(observed.has(tooltip));
    assert.deepEqual([...events], ["resize", "scroll"]);
    assert.equal(tooltip.getAttribute("dir"), "rtl");
    notify();
    notify();
    await key(trigger, "Escape");
    assert.equal(observed.size, 0);
    assert.equal(events.size, 0);
  } finally {
    if (originalObserver === undefined) delete window.ResizeObserver;
    else window.ResizeObserver = originalObserver;
    if (viewport === undefined) delete window.visualViewport;
    else window.visualViewport = viewport;
  }
});

test("Looping scope starts at the correct boundary when the document has no active element", async (t) => {
  const { key } = await setup(
    t,
    h(
      FocusScope,
      { trapped: true, loop: true },
      h("section", null, button("first"), button("last")),
    ),
  );
  // A newly focused browsing context can have no previous active element.
  document.activeElement = null;
  await key(document.body, "Tab");
  assert.equal(document.activeElement?.id, "first");
  document.activeElement = null;
  await key(document.body, "Tab", { shiftKey: true });
  assert.equal(document.activeElement?.id, "last");
});

function ConditionalRoot({ shown, ref }) {
  return shown ? h("section", { ref, id: "conditional" }, button("stop")) : null;
}

test("A temporarily detached focus root never attempts to focus its stale controls", async (t) => {
  const tree = (shown) =>
    h(
      Fragment,
      null,
      button("external"),
      h(FocusScope, { trapped: true, loop: true }, h(ConditionalRoot, { shown })),
    );
  const { get, key, render } = await setup(t, tree(true));
  await act(async () => get("#stop").focus());
  await render(tree(false));
  assert.ok(get("#stop") === null);
  await act(async () => get("#external").focus());
  await key(get("#external"), "Tab");
  assert.equal(document.activeElement?.id, "external");
  await render(tree(true));
  await key(get("#external"), "Tab");
  assert.equal(document.activeElement?.id, "stop");
});

test("Focus restoration skips a removed initiating control on scope deactivation", async (t) => {
  const tree = (enabled, showTrigger) =>
    h(
      Fragment,
      null,
      showTrigger && button("initiator"),
      button("successor"),
      h(FocusScope, { enabled, loop: true }, h("div", null, button("inner-action"))),
    );
  const { get, render } = await setup(t, tree(false, true));
  await act(async () => get("#initiator").focus());
  await render(tree(true, true));
  await act(async () => get("#inner-action").focus());
  await render(tree(true, false));
  await act(async () => get("#successor").focus());
  await render(tree(false, false));
  assert.ok(get("#initiator") === null);
  assert.equal(document.activeElement?.id, "successor");
});

test("A conditionally mounted layer registers and releases its document listeners", async (t) => {
  const events = [];
  const tree = (shown) =>
    h(
      DismissableLayer,
      { onEscapeKeyDown: () => events.push("escape") },
      h(ConditionalRoot, { shown }),
    );
  const { get, key, render } = await setup(t, tree(false));
  assert.equal(document.listeners.get("keydowntrue")?.size ?? 0, 0);
  await render(tree(true));
  await key(get("#stop"), "Escape");
  assert.deepEqual(events, ["escape"]);
  await render(tree(false));
  await key(document.body, "Escape");
  assert.deepEqual(events, ["escape"]);
  assert.equal(document.listeners.get("keydowntrue").size, 0);
});

test("FocusScope follows native tab priorities and preserves owner tabIndex updates", async (t) => {
  const tree = (enabled, tabIndex) =>
    h(
      FocusScope,
      { enabled, trapped: true, loop: true },
      h(
        "section",
        { id: "scope", tabIndex },
        button("ordinary"),
        button("priority", { tabIndex: 1 }),
      ),
    );
  const { get, key, render } = await setup(t, tree(true, -1));
  await act(async () => get("#ordinary").focus());
  await key(get("#ordinary"), "Tab");
  assert.equal(document.activeElement?.id, "priority");
  await key(get("#priority"), "Tab", { shiftKey: true });
  assert.equal(document.activeElement?.id, "ordinary");
  await render(tree(true, 0));
  await render(tree(false, 0));
  assert.equal(get("#scope").getAttribute("tabindex"), "0");
});

test("Presence releases a paused or zero-rate animation even if it never finishes", async (t) => {
  const root = createRef();
  const tree = (present) => h(Presence, { present }, h("section", { ref: root, id: "animated" }));
  const { get, render } = await setup(t, tree(true));
  const finished = new Promise(() => {});
  root.current.getAnimations = () => [
    { playState: "paused", finished },
    { playState: "running", playbackRate: 0, finished },
  ];
  await render(tree(false));
  assert.equal(get("#animated"), null);
});

test("Positioner measures once per tracking frame and skips identical geometry commits", async (t) => {
  const anchorRef = createRef();
  const floatingRef = createRef();
  let commits = 0;
  function TrackingProbe() {
    const geometry = usePositioner({ anchorRef, floatingRef, trackAnimationFrame: true });
    useLayoutEffect(() => {
      commits++;
    });
    return h("output", { id: "position", "data-x": geometry?.x });
  }
  const { fire, get } = await setup(
    t,
    h(
      Fragment,
      null,
      h("button", { ref: anchorRef }, "Anchor"),
      h("div", { ref: floatingRef }),
      h(TrackingProbe),
    ),
  );
  const initialCommits = commits;
  const measure = anchorRef.current.getBoundingClientRect.bind(anchorRef.current);
  let reads = 0;
  let delta = 0;
  anchorRef.current.getBoundingClientRect = () => {
    reads++;
    const rect = measure();
    return { ...rect, left: rect.left + delta, right: rect.right + delta };
  };
  for (let frame = 0; frame < 5; frame++) await fire(window, "resize");
  assert.equal(reads, 5);
  assert.equal(commits, initialCommits);
  delta = 30;
  await fire(window, "resize");
  assert.equal(get("#position").getAttribute("data-x"), "50");
  assert.equal(commits, initialCommits + 1);
});
