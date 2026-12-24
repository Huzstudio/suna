import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { createRequire } from "node:module";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");
import {
  Calendar,
  addCalendarMonths,
  getCalendarMonthGrid,
  getCalendarWeekStart,
  isCalendarDate,
} from "../dist/calendar.js";

test("Calendar date helpers keep date-only values in the Gregorian calendar", () => {
  assert.equal(isCalendarDate("2024-02-29"), true);
  assert.equal(isCalendarDate("2023-02-29"), false);
  assert.equal(isCalendarDate("2024-2-09"), false);
  assert.equal(addCalendarMonths("2024-01-31", 1), "2024-02-29");
  assert.equal(addCalendarMonths("2024-03-31", -1), "2024-02-29");
});

test("Calendar derives the week start and a stable seven-column month grid from locale", () => {
  assert.equal(getCalendarWeekStart("en-US"), 0);
  assert.equal(getCalendarWeekStart("en-GB"), 1);

  const sundayStart = getCalendarMonthGrid("2024-01", "en-US");
  const mondayStart = getCalendarMonthGrid("2024-01", "en-GB");
  assert.equal(sundayStart.length % 7, 0);
  assert.equal(mondayStart.length % 7, 0);
  assert.equal(sundayStart[0], "2023-12-31");
  assert.equal(mondayStart[0], "2024-01-01");
  assert.ok(sundayStart.length >= 35 && sundayStart.length <= 42);
});

test("Calendar server markup exposes localized date names, selected state, and local status", () => {
  const html = renderToStaticMarkup(
    h(Calendar, {
      locale: "en-US",
      month: "2024-02",
      value: "2024-02-14",
      minDate: "2024-02-01",
      maxDate: "2024-02-29",
      "aria-label": "Choose a date",
    }),
  );

  assert.match(html, /role="grid" aria-label="Choose a date"/);
  assert.match(html, /aria-label="Wednesday, February 14, 2024" aria-selected="true"/);
  assert.match(html, /role="status" aria-live="polite" aria-atomic="true"/);
  assert.match(html, /data-suna-part="month-previous"/);
  assert.match(html, /data-suna-part="month-next"/);
});

import { formatCalendarInput, parseCalendarInput } from "../dist/calendar.js";
test("Gregorian input round trips locale order and digits without date rollover", () => {
  for (const locale of ["tr-TR", "en-US", "ar-EG", "de-DE", "th-TH"]) {
    assert.equal(
      parseCalendarInput(formatCalendarInput("2024-02-29", locale), locale),
      "2024-02-29",
    );
  }
  assert.equal(parseCalendarInput("02/29/2025", "en-US"), null);
  assert.equal(parseCalendarInput("02/29/2024xyz", "en-US"), null);
});

test("date-only parsing rejects missing fields, oversized values and foreign separators", () => {
  for (const text of ["", "01-01-2024", "02/1/", "013/01/2024", "02/01/12345"]) {
    assert.equal(parseCalendarInput(text, "en-US"), null);
  }
});
