import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { mount } from "./client.mjs";
import { interactiveCases } from "./interactive.browser.mjs";
import {
  Calendar,
  addCalendarMonths,
  getCalendarMonthGrid,
  getCalendarWeekStart,
  isCalendarDate,
} from "../dist/calendar.js";
import { DatePicker } from "../dist/date-picker.js";
import { DateRangePicker, isRangeAvailable } from "../dist/date-range-picker.js";

function day(ui, label) {
  return (
    ui
      .all('[role="gridcell"][data-suna-part="day"]')
      .find((candidate) => candidate.getAttribute("aria-label") === label) ?? null
  );
}

test("Calendar keyboard navigation crosses months, follows week boundaries, and navigates months", async () => {
  const ui = await mount(interactiveCases.calendar);
  try {
    const leapDay = day(ui, "Thursday, February 29, 2024");
    assert.ok(leapDay);
    assert.equal(leapDay.getAttribute("aria-selected"), "true");

    await ui.key(leapDay, "ArrowRight");
    assert.equal(ui.get('[data-suna-part="month-label"]').textContent, "March 2024");
    assert.equal(day(ui, "Friday, March 1, 2024").tabIndex, 0);
    await ui.key(day(ui, "Friday, March 1, 2024"), "ArrowDown");
    assert.equal(day(ui, "Friday, March 8, 2024").tabIndex, 0);
    await ui.key(day(ui, "Friday, March 8, 2024"), "ArrowUp");
    assert.equal(day(ui, "Friday, March 1, 2024").tabIndex, 0);

    await ui.key(day(ui, "Friday, March 1, 2024"), "Home");
    assert.equal(day(ui, "Sunday, February 25, 2024").tabIndex, 0);
    await ui.key(day(ui, "Sunday, February 25, 2024"), "End");
    assert.equal(day(ui, "Saturday, March 2, 2024").tabIndex, 0);

    await ui.key(day(ui, "Saturday, March 2, 2024"), "PageUp");
    assert.equal(day(ui, "Friday, February 2, 2024").tabIndex, 0);
    await ui.key(day(ui, "Friday, February 2, 2024"), "PageUp");
    assert.equal(ui.get('[data-suna-part="month-label"]').textContent, "January 2024");
    await ui.key(day(ui, "Tuesday, January 2, 2024"), "PageDown");
    assert.equal(ui.get('[data-suna-part="month-label"]').textContent, "February 2024");
    await ui.key(day(ui, "Friday, February 2, 2024"), "PageDown");
    assert.equal(day(ui, "Saturday, March 2, 2024").tabIndex, 0);

    await ui.click(ui.get('[data-suna-part="month-previous"]'));
    assert.equal(ui.get('[data-suna-part="month-label"]').textContent, "February 2024");
    await ui.click(ui.get('[data-suna-part="month-next"]'));
    assert.equal(ui.get('[data-suna-part="month-label"]').textContent, "March 2024");
  } finally {
    await ui.unmount();
  }
});

test("Calendar follows locale weekday order and rejects invalid Gregorian inputs", async () => {
  const ui = await mount(h(Calendar, { locale: "en-GB", month: "2024-01" }));
  try {
    assert.equal(ui.all('[data-suna-part="weekday"]')[0].getAttribute("aria-label"), "Monday");
    assert.equal(ui.all('[data-suna-part="weekday"]')[6].getAttribute("aria-label"), "Sunday");
  } finally {
    await ui.unmount();
  }
  assert.throws(() => Calendar({ locale: "en-US", value: "2024-02-30" }), RangeError);
  assert.equal(isCalendarDate("0000-01-01"), false);
  assert.equal(getCalendarMonthGrid("0001-01", "en-US").at(0), null);
  assert.equal(getCalendarWeekStart("not a locale"), 1);
  assert.throws(() => addCalendarMonths("0001-01-01", -1), RangeError);
  assert.throws(
    () => Calendar({ locale: "en-US", minDate: "2024-03-01", maxDate: "2024-02-01" }),
    RangeError,
  );
});

test("Calendar keyboard and navigation controls stay within supported date boundaries", async () => {
  const first = await mount(
    h(Calendar, { locale: "en-US", month: "0001-01", defaultValue: "0001-01-01" }),
  );
  try {
    const active = first.get('[data-suna-part="day"][tabindex="0"]');
    assert.ok(active);
    const label = active.getAttribute("aria-label");
    await first.key(active, "ArrowLeft");
    await first.key(first.get('[data-suna-part="day"][tabindex="0"]'), "ArrowUp");
    await first.key(first.get('[data-suna-part="day"][tabindex="0"]'), "Home");
    await first.key(first.get('[data-suna-part="day"][tabindex="0"]'), "PageUp");
    await first.click(first.get('[data-suna-part="month-previous"]'));
    assert.equal(first.get('[data-suna-part="month-label"]').textContent, "January 1");
    assert.equal(
      first.get('[data-suna-part="day"][tabindex="0"]').getAttribute("aria-label"),
      label,
    );
  } finally {
    await first.unmount();
  }

  const last = await mount(
    h(Calendar, { locale: "en-US", month: "9999-12", defaultValue: "9999-12-31" }),
  );
  try {
    const active = last.get('[data-suna-part="day"][tabindex="0"]');
    const label = active.getAttribute("aria-label");
    await last.key(active, "ArrowRight");
    await last.key(last.get('[data-suna-part="day"][tabindex="0"]'), "ArrowDown");
    await last.key(last.get('[data-suna-part="day"][tabindex="0"]'), "End");
    await last.key(last.get('[data-suna-part="day"][tabindex="0"]'), "PageDown");
    await last.click(last.get('[data-suna-part="month-next"]'));
    assert.equal(last.get('[data-suna-part="month-label"]').textContent, "December 9999");
    assert.equal(
      last.get('[data-suna-part="day"][tabindex="0"]').getAttribute("aria-label"),
      label,
    );
  } finally {
    await last.unmount();
  }
});

test("range utility checks each Gregorian day and rejects malformed, reversed, and bounded ranges", () => {
  const range = { start: "2024-02-28", end: "2024-03-01" };
  const visited = [];
  assert.equal(
    isRangeAvailable(range, { isDateDisabled: (date) => (visited.push(date), false) }),
    true,
  );
  assert.deepEqual(visited, ["2024-02-28", "2024-02-29", "2024-03-01"]);
  assert.equal(isRangeAvailable(range, { isDateDisabled: (date) => date === "2024-02-29" }), false);
  assert.equal(isRangeAvailable({ start: "bad", end: "2024-03-01" }, {}), false);
  assert.equal(isRangeAvailable({ start: range.start, end: "2024-02-27" }, {}), false);
  assert.equal(isRangeAvailable(range, { minDate: "2024-03-01" }), false);
  assert.equal(isRangeAvailable(range, { maxDate: "2024-02-28" }), false);
});

test("Calendar skips disabled dates, selects a day, and uses RTL horizontal movement", async () => {
  let selected = null;
  const ui = await mount(
    h(Calendar, {
      locale: "en-US",
      month: "2024-02",
      defaultValue: "2024-02-27",
      disabledDates: ["2024-02-28"],
      maxDate: "2024-02-29",
      onValueChange: (value) => (selected = value),
    }),
  );
  try {
    const disabled = day(ui, "Wednesday, February 28, 2024");
    assert.equal(disabled.disabled, true);
    await ui.key(day(ui, "Tuesday, February 27, 2024"), "ArrowRight");
    const leapDay = day(ui, "Thursday, February 29, 2024");
    assert.equal(leapDay.tabIndex, 0);
    await ui.click(leapDay);
    assert.equal(selected, "2024-02-29");
  } finally {
    await ui.unmount();
  }

  const rtl = await mount(h(Calendar, { locale: "en-US", dir: "rtl", defaultValue: "2024-02-29" }));
  try {
    await rtl.key(day(rtl, "Thursday, February 29, 2024"), "ArrowLeft");
    assert.equal(day(rtl, "Friday, March 1, 2024").tabIndex, 0);
  } finally {
    await rtl.unmount();
  }
});

test("Calendar range preview responds to pointer and focus and exposes multi selection", async () => {
  const previews = [];
  const ui = await mount(
    h(Calendar, {
      locale: "en-US",
      month: "2024-02",
      range: { start: "2024-02-10", end: "2024-02-12", preview: true },
      onDayPreview: (date) => previews.push(date),
    }),
  );
  try {
    assert.equal(ui.get('[role="grid"]').getAttribute("aria-multiselectable"), "true");
    assert.equal(day(ui, "Sunday, February 11, 2024").getAttribute("data-range"), "preview");
    await ui.fire(day(ui, "Sunday, February 11, 2024"), "pointerover", {
      relatedTarget: null,
    });
    assert.equal(previews.at(-1), "2024-02-11");
    await ui.fire(day(ui, "Monday, February 12, 2024"), "focusin", {
      relatedTarget: null,
    });
    assert.equal(previews.at(-1), "2024-02-12");
  } finally {
    await ui.unmount();
  }
});

test("DatePicker edits localized input, validates dates, commits with Enter, and clears", async () => {
  let changed = "unchanged";
  const ui = await mount(
    h(DatePicker, {
      locale: "en-US",
      label: "Day",
      openLabel: "Calendar",
      invalidLabel: "Invalid date",
      clearLabel: "Clear date",
      name: "invoice-day",
      defaultValue: "2024-02-29",
      onValueChange: (value) => (changed = value),
    }),
  );
  try {
    const input = ui.get('input[aria-label="Day"]');
    assert.equal(input.value, "02/29/2024");
    const hidden = ui.all("input").find((candidate) => candidate.type === "hidden");
    assert.equal(hidden.value, "2024-02-29");

    await ui.input(input, "02/30/2024");
    assert.equal(input.getAttribute("aria-invalid"), "true");
    assert.equal(ui.get('[role="alert"]').textContent, "Invalid date");
    await ui.key(input, "Enter");
    assert.equal(changed, "unchanged");

    await ui.input(input, "03/01/2024");
    assert.equal(input.getAttribute("aria-invalid"), null);
    await ui.key(input, "Enter");
    assert.equal(input.value, "03/01/2024");
    assert.equal(hidden.value, "2024-03-01");
    assert.equal(changed, "2024-03-01");

    await ui.input(input, "03/02/2024");
    await ui.fire(input, "focusout", { relatedTarget: null });
    assert.equal(input.value, "03/02/2024");
    assert.equal(changed, "2024-03-02");

    await ui.click(ui.all("button").find((button) => button.textContent === "Clear date"));
    assert.equal(input.value, "");
    assert.equal(hidden.value, "");
    assert.equal(changed, null);
  } finally {
    await ui.unmount();
  }
});

test("DatePicker popover selects a date, restores focus, and Escape discards typed draft", async () => {
  const changes = [];
  const ui = await mount(
    h(DatePicker, {
      locale: "en-US",
      label: "Day",
      openLabel: "Calendar",
      invalidLabel: "Invalid date",
      defaultValue: "2024-02-29",
      onValueChange: (value) => changes.push(value),
    }),
  );
  try {
    const trigger = ui.get('button[aria-haspopup="dialog"]');
    await ui.click(trigger);
    assert.ok(ui.get('[role="dialog"]'));
    await ui.click(day(ui, "Wednesday, February 14, 2024"));
    assert.equal(ui.get('input[aria-label="Day"]').value, "02/14/2024");
    assert.equal(ui.get('[role="dialog"]'), null);
    assert.equal(changes.at(-1), "2024-02-14");

    const input = ui.get('input[aria-label="Day"]');
    await ui.input(input, "03/03/2024");
    await ui.key(input, "Escape");
    assert.equal(input.value, "02/14/2024");
  } finally {
    await ui.unmount();
  }
});

test("DateRangePicker selects start and end dates, announces incomplete ranges, and clears", async () => {
  const changes = [];
  const ui = await mount(
    h(DateRangePicker, {
      locale: "en-US",
      startLabel: "Start",
      endLabel: "End",
      openLabel: "Choose range",
      incompleteLabel: "Pick an end date",
      invalidLabel: "Unavailable range",
      minDate: "2024-02-01",
      maxDate: "2024-03-31",
      clearLabel: "Clear range",
      onValueChange: (value) => changes.push(value),
    }),
  );
  try {
    await ui.click(ui.get('button[aria-haspopup="dialog"]'));
    assert.equal(ui.all('[role="grid"]').length, 1);
    await ui.click(day(ui, "Wednesday, February 28, 2024"));
    assert.equal(ui.get('[role="status"]').textContent, "Pick an end date");
    assert.deepEqual(changes.at(-1), { start: "2024-02-28", end: null });
    assert.equal(ui.get('input[aria-label="Start"]').value, "02/28/2024");
    assert.equal(ui.get('input[aria-label="End"]').value, "");

    const proposedEnd = day(ui, "Friday, March 1, 2024");
    await ui.fire(proposedEnd, "pointerover", { relatedTarget: null });
    assert.equal(proposedEnd.getAttribute("data-range"), "preview");
    await ui.fire(ui.get("[data-suna-range-months]"), "pointerout", { relatedTarget: null });
    assert.equal(proposedEnd.getAttribute("data-range"), null);

    await ui.click(proposedEnd);
    assert.equal(ui.get('input[aria-label="End"]').value, "03/01/2024");
    assert.equal(ui.get('[role="dialog"]'), null);
    assert.deepEqual(changes.at(-1), { start: "2024-02-28", end: "2024-03-01" });

    await ui.click(ui.all("button").find((button) => button.textContent === "Clear range"));
    assert.equal(ui.get('input[aria-label="Start"]').value, "");
    assert.equal(changes.at(-1), null);
  } finally {
    await ui.unmount();
  }
});

test("DateRangePicker rejects ranges containing disabled dates and marks existing invalid ranges", async () => {
  const changes = [];
  const ui = await mount(
    h(DateRangePicker, {
      locale: "en-US",
      startLabel: "Start",
      endLabel: "End",
      openLabel: "Choose range",
      incompleteLabel: "Pick an end date",
      invalidLabel: "Unavailable range",
      minDate: "2024-02-01",
      maxDate: "2024-03-31",
      disabledDates: ["2024-02-29"],
      onValueChange: (value) => changes.push(value),
    }),
  );
  try {
    await ui.click(ui.get('button[aria-haspopup="dialog"]'));
    await ui.click(day(ui, "Wednesday, February 28, 2024"));
    await ui.click(day(ui, "Friday, March 1, 2024"));
    assert.equal(changes.length, 1);
    assert.deepEqual(changes[0], { start: "2024-02-28", end: null });
    assert.equal(ui.get('[role="status"]').textContent, "Unavailable range");
    assert.ok(ui.get('[role="alert"]'));
  } finally {
    await ui.unmount();
  }

  const invalid = await mount(
    h(DateRangePicker, {
      locale: "en-US",
      startLabel: "Start",
      endLabel: "End",
      openLabel: "Choose range",
      incompleteLabel: "Pick an end date",
      invalidLabel: "Unavailable range",
      defaultValue: { start: "2024-02-28", end: "2024-03-01" },
      disabledDates: ["2024-02-29"],
    }),
  );
  try {
    assert.equal(invalid.get('input[aria-label="Start"]').getAttribute("aria-invalid"), "true");
    assert.equal(invalid.get('[role="status"]').textContent, "Unavailable range");
  } finally {
    await invalid.unmount();
  }
});

test("DateRangePicker displays a second month when the measured surface has room", async () => {
  const PreviousResizeObserver = globalThis.ResizeObserver;
  const previousComputedStyle = globalThis.getComputedStyle;
  globalThis.ResizeObserver = class {
    constructor(callback) {
      this.callback = callback;
    }
    observe(target) {
      this.callback([{ target, contentRect: { width: 800, height: 400 } }]);
    }
    disconnect() {}
  };
  globalThis.getComputedStyle = (target) => ({
    ...previousComputedStyle(target),
    getPropertyValue: (name) =>
      name === "--suna-component-sizing-date-picker-width-value"
        ? "320px"
        : previousComputedStyle(target).getPropertyValue(name),
  });
  const ui = await mount(interactiveCases["date-range-picker"]);
  try {
    await ui.click(ui.get('button[aria-haspopup="dialog"]'));
    assert.equal(ui.all('[role="grid"]').length, 2);
    assert.equal(ui.all('[data-suna-part="month-label"]')[0].textContent, "February 2024");
    assert.equal(ui.all('[data-suna-part="month-label"]')[1].textContent, "March 2024");
    await ui.click(ui.all('[data-suna-part="month-next"]')[1]);
    assert.equal(ui.all('[data-suna-part="month-label"]')[0].textContent, "March 2024");
    assert.equal(ui.all('[data-suna-part="month-label"]')[1].textContent, "April 2024");
  } finally {
    await ui.unmount();
    globalThis.getComputedStyle = previousComputedStyle;
    if (PreviousResizeObserver === undefined) delete globalThis.ResizeObserver;
    else globalThis.ResizeObserver = PreviousResizeObserver;
  }
});
