import assert from "node:assert/strict";
import { test } from "node:test";
import { createRequire } from "node:module";
import { createElement as h } from "react";
import { DatePicker } from "../dist/date-picker.js";
const { renderToStaticMarkup: render } = createRequire(
  new URL("../../suna-themes/package.json", import.meta.url),
)("react-dom/server");
test("date picker keeps the form date separate from localized display", () => {
  const html = render(
    h(DatePicker, {
      label: "Day",
      openLabel: "Choose",
      invalidLabel: "Invalid",
      locale: "en-US",
      name: "date",
      value: "2024-03-10",
    }),
  );
  assert.match(html, /03\/10\/2024/);
  assert.match(html, /value="2024-03-10"/);
  assert.doesNotMatch(html, /role="grid"/);
});
