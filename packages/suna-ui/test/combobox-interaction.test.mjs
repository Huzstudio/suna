import assert from "node:assert/strict";
import { createElement as h } from "react";
import { test } from "node:test";
import { mount } from "./client.mjs";
import { interactiveCases } from "./interactive.browser.mjs";
import { Combobox } from "../dist/combobox.js";
import { Command } from "../dist/command.js";
import { OTPInput } from "../dist/otp-input.js";
import { SearchInput } from "../dist/search-input.js";

const icon = h("svg", { viewBox: "0 0 16 16", "aria-hidden": true });

async function withMount(element, callback) {
  const ui = await mount(element);
  try {
    await callback(ui);
  } finally {
    await ui.unmount();
  }
}

test("SearchInput edits and clears its uncontrolled search value", async () => {
  await withMount(interactiveCases["search-input"], async (ui) => {
    const input = ui.get('input[type="search"]');
    assert.ok(input);
    assert.equal(input.value, "Books");
    assert.ok(ui.get('[data-slot="clear"]'));

    await ui.input(input, "Books and records");
    assert.equal(input.value, "Books and records");
    const clear = ui.get('[data-slot="clear"]');
    await ui.fire(clear, "focusin");
    await ui.click(clear);
    assert.equal(input.value, "");
    assert.equal(ui.get('[data-slot="clear"]'), null);
    assert.ok(document.activeElement === input, "Clearing returns focus to the search input");
  });
});

test("SearchInput forwards edits and clear requests while retaining controlled value", async () => {
  const changes = [];
  const clears = [];
  const nativeChanges = [];

  await withMount(
    h(SearchInput, {
      searchIcon: icon,
      value: "Invoice",
      clearLabel: "Clear search",
      onChange: (event) => nativeChanges.push(event.currentTarget.value),
      onValueChange: (value) => changes.push(value),
      onClear: () => clears.push("clear"),
    }),
    async (ui) => {
      const input = ui.get('input[type="search"]');
      await ui.input(input, "Invoice 42");
      assert.deepEqual(nativeChanges, ["Invoice 42"]);
      assert.deepEqual(changes, ["Invoice 42"]);
      assert.equal(input.value, "Invoice");

      await ui.click(ui.get('[data-slot="clear"]'));
      assert.deepEqual(changes, ["Invoice 42", ""]);
      assert.deepEqual(clears, ["clear"]);
    },
  );
});

test("SearchInput keeps submit actions available without exposing a clear action in read-only mode", async () => {
  await withMount(
    h(SearchInput, {
      searchIcon: icon,
      value: "locked query",
      readOnly: true,
      clearLabel: "Clear search",
      submitAction: h("button", { type: "submit", "aria-label": "Submit search" }, "Go"),
    }),
    async (ui) => {
      assert.equal(ui.get('[data-slot="clear"]'), null);
      assert.ok(ui.get('button[type="submit"]'));
    },
  );
});

test("OTPInput updates its active cell from edits, focus, and selection events", async () => {
  await withMount(interactiveCases["otp-input"], async (ui) => {
    const input = ui.get('[data-suna-component="otp-input"] input');
    const cells = ui.all('[data-suna-part="cell"]');
    assert.equal(cells.length, 4);
    assert.ok(cells[0].hasAttribute("data-active"));

    await ui.input(input, "123");
    assert.equal(input.value, "123");
    assert.deepEqual(
      cells.map((cell) => cell.textContent),
      ["1", "2", "3", ""],
    );
    assert.ok(cells[3].hasAttribute("data-active"));

    await ui.fire(input, "focusin");
    input.setSelectionRange(1, 1);
    await ui.fire(input, "select");
    assert.ok(cells[1].hasAttribute("data-active"));

    input.setSelectionRange(9, 9);
    await ui.fire(input, "select");
    assert.ok(cells[3].hasAttribute("data-active"));
  });
});

test("OTPInput preserves controlled display and reports native changes and focus events", async () => {
  const changes = [];
  const nativeChanges = [];
  const focuses = [];
  const selections = [];

  await withMount(
    h(OTPInput, {
      length: 4,
      value: "12",
      "aria-label": "Verification code",
      onChange: (event) => nativeChanges.push(event.currentTarget.value),
      onValueChange: (value) => changes.push(value),
      onFocus: () => focuses.push("focus"),
      onSelect: () => selections.push("select"),
    }),
    async (ui) => {
      const input = ui.get('[data-suna-component="otp-input"] input');
      const cells = ui.all('[data-suna-part="cell"]');
      assert.equal(cells[0].textContent, "1");
      assert.equal(cells[1].textContent, "2");

      await ui.input(input, "123");
      assert.deepEqual(nativeChanges, ["123"]);
      assert.deepEqual(changes, ["123"]);
      assert.equal(input.value, "12");

      await ui.fire(input, "focusin");
      input.setSelectionRange(0, 0);
      await ui.fire(input, "select");
      assert.deepEqual(focuses, ["focus"]);
      assert.deepEqual(selections, ["select"]);
      assert.ok(cells[0].hasAttribute("data-active"));
    },
  );
});

test("Combobox filters results, supports keyboard boundaries, and restores selection on Escape", async () => {
  await withMount(interactiveCases.combobox, async (ui) => {
    const input = ui.get('[role="combobox"]');
    await ui.input(input, "n");

    assert.equal(ui.all('[role="option"]').length, 1);
    assert.equal(ui.get('[role="option"]').textContent, "Next");
    assert.equal(ui.get('[role="status"]').textContent, "1 results available.");

    await ui.key(input, "Home");
    assert.ok(ui.get('[role="option"]').hasAttribute("data-active"));
    await ui.key(input, "End");
    await ui.key(input, "ArrowUp");
    await ui.key(input, "ArrowDown");
    await ui.key(input, "Escape");

    assert.equal(ui.get('[role="listbox"]'), null);
    assert.equal(input.value, "");
    assert.equal(ui.get('[role="status"]').textContent, "");
  });
});

test("Combobox preserves IME filtering, status states, disabled options, and outside dismissal", async () => {
  const openChanges = [];
  const inputChanges = [];
  const values = [];
  const compositionEvents = [];
  const focusEvents = [];
  const blurEvents = [];
  const nativeChanges = [];
  const options = [
    { value: "disabled", label: "Disabled result", disabled: true },
    { value: "enabled", label: "Enabled result", textValue: "Enabled result searchable" },
  ];

  await withMount(
    h(Combobox, {
      options,
      inlineResults: true,
      defaultOpen: true,
      onOpenChange: (open) => openChanges.push(open),
      onInputValueChange: (value) => inputChanges.push(value),
      onValueChange: (value) => values.push(value),
      onChange: (event) => nativeChanges.push(event.currentTarget.value),
      onCompositionStart: () => compositionEvents.push("start"),
      onCompositionEnd: () => compositionEvents.push("end"),
      onFocus: () => focusEvents.push("focus"),
      onBlur: () => blurEvents.push("blur"),
      onKeyDown: (event) => {
        if (event.key === "Tab") event.preventDefault();
      },
      emptyMessage: "No matches",
      loadingMessage: "Fetching results",
      resultsMessage: (count) => `${count} found`,
    }),
    async (ui) => {
      const input = ui.get('[role="combobox"]');
      assert.equal(ui.all('[role="option"]').length, 2);
      assert.equal(ui.get('[role="option"][aria-disabled="true"]').textContent, "Disabled result");

      await ui.fire(input, "compositionstart", { isComposing: true });
      await ui.input(input, "not matched yet");
      assert.equal(ui.all('[role="option"]').length, 2);
      await ui.key(input, "ArrowDown", { isComposing: true });
      await ui.fire(input, "compositionend");
      await ui.key(input, "ArrowDown", { isComposing: true });
      await ui.key(input, "Tab");
      assert.equal(ui.all('[role="option"]').length, 0);
      assert.equal(ui.get('[role="status"]').textContent, "No matches");
      assert.deepEqual(inputChanges, ["not matched yet", "not matched yet"]);
      assert.deepEqual(nativeChanges, ["not matched yet"]);
      assert.deepEqual(compositionEvents, ["start", "end"]);

      await ui.fire(input, "focusin");
      await ui.fire(input, "focusout");
      assert.deepEqual(focusEvents, ["focus"]);
      assert.deepEqual(blurEvents, ["blur"]);

      await ui.fire(ui.container.parentNode, "pointerdown");
      assert.equal(ui.get('[role="listbox"]'), null);
      assert.deepEqual(openChanges, [true, true, true, false]);
      assert.deepEqual(values, []);
    },
  );
});

test("Combobox announces loading and prevents a disabled control from opening", async () => {
  await withMount(
    h(Combobox, {
      options: [{ value: "one", label: "One" }],
      inlineResults: true,
      defaultOpen: true,
      loading: true,
      loadingMessage: "Loading records",
    }),
    async (ui) => {
      assert.equal(ui.get('[role="listbox"]').getAttribute("aria-busy"), "true");
      assert.equal(ui.get('[role="status"]').textContent, "Loading records");
      assert.equal(ui.all('[role="option"]').length, 0);
      await ui.key(ui.get('[role="combobox"]'), "ArrowDown");
    },
  );

  await withMount(
    h(Combobox, {
      options: [{ value: "one", label: "One" }],
      inlineResults: true,
      disabled: true,
      "aria-label": "Disabled picker",
    }),
    async (ui) => {
      const input = ui.get('[role="combobox"]');
      await ui.fire(input, "focusin");
      await ui.key(input, "ArrowDown");
      assert.equal(input.getAttribute("aria-expanded"), "false");
      assert.equal(ui.get('[role="listbox"]'), null);
    },
  );
});

test("Combobox observes input width only while the popup is open", async () => {
  const previousObserver = globalThis.ResizeObserver;
  const observed = [];
  const disconnected = [];
  globalThis.ResizeObserver = class {
    constructor(callback) {
      this.callback = callback;
    }
    observe(target) {
      observed.push(target);
    }
    disconnect() {
      disconnected.push(true);
    }
  };

  try {
    const ui = await mount(
      h(Combobox, {
        options: [{ value: "one", label: "One" }],
        "aria-label": "Observed picker",
      }),
    );
    const input = ui.get('[role="combobox"]');
    try {
      assert.equal(observed.length, 0);
      await ui.key(input, "ArrowDown");
      assert.ok(observed.includes(input));
      await ui.key(input, "Escape");
      assert.equal(disconnected.length, 1);
    } finally {
      await ui.unmount();
    }
  } finally {
    if (previousObserver === undefined) delete globalThis.ResizeObserver;
    else globalThis.ResizeObserver = previousObserver;
  }
});

test("Command filters searchable metadata, selects one result, and closes its Dialog", async () => {
  const values = [];
  const selections = [];
  const openChanges = [];
  const items = [
    {
      value: "disabled",
      label: "Disabled action",
      keywords: ["move"],
      disabled: true,
    },
    {
      value: "move",
      label: "Move record",
      category: "Records",
      description: "Move to another list",
      shortcut: "⌘M",
      keywords: ["relocate"],
      onSelect: () => selections.push("move"),
    },
    { value: "other", label: "Other action" },
  ];

  await withMount(
    h(Command, {
      items,
      defaultOpen: true,
      title: "Actions",
      searchLabel: "Find an action",
      onValueChange: (value) => values.push(value),
      onOpenChange: (open) => openChanges.push(open),
    }),
    async (ui) => {
      const input = ui.get('[role="combobox"]');
      assert.ok(ui.get("dialog[open]"));
      assert.equal(ui.all('[role="option"]').length, 3);

      await ui.input(input, "relocate");
      assert.equal(ui.all('[role="option"]').length, 1);
      assert.equal(
        ui.get('[role="option"]').textContent,
        "Move recordRecords · Move to another list · ⌘M",
      );

      await ui.key(input, "ArrowDown");
      await ui.key(input, "Enter");
      assert.deepEqual(values, ["move"]);
      assert.deepEqual(selections, ["move"]);
      assert.deepEqual(openChanges, [false]);
      assert.equal(ui.get("dialog"), null);
    },
  );
});

test("Command delegates Escape closure and controlled Dialog close requests", async () => {
  const openChanges = [];
  const element = (open) =>
    h(Command, {
      items: [{ value: "help", label: "Help" }],
      open,
      onOpenChange: (nextOpen) => openChanges.push(nextOpen),
    });

  await withMount(element(true), async (ui) => {
    const input = ui.get('[role="combobox"]');
    assert.ok(ui.get("dialog[open]"));
    await ui.key(input, "Escape");
    assert.deepEqual(openChanges, [false]);
    assert.ok(ui.get("dialog[open]"));

    await ui.render(element(false));
    assert.equal(ui.get("dialog"), null);
  });
});
