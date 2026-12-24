import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Fieldset } from "../dist/fieldset.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Fieldset names the native group with its first-child legend and preserves form props", () => {
  const html = renderToStaticMarkup(
    createElement(
      Fieldset,
      {
        legend: "Delivery details",
        form: "order",
        name: "delivery",
        disabled: true,
        "aria-describedby": "delivery-help",
      },
      createElement("p", { id: "delivery-help" }, "Complete both entries."),
      createElement("input", { name: "city" }),
    ),
  );

  assert.match(
    html,
    /^<fieldset (?=[^>]*disabled="")(?=[^>]*form="order")(?=[^>]*name="delivery")(?=[^>]*aria-describedby="delivery-help")[^>]*><legend data-slot="legend">Delivery details<\/legend>/,
  );
  assert.match(
    html,
    /<p id="delivery-help">Complete both entries\.<\/p><input name="city"\/><\/fieldset>$/,
  );
  assert.doesNotMatch(html, /role=|aria-disabled=/);
});

test("Fieldset accepts localized legend content and leaves an enabled control unmodified", () => {
  const html = renderToStaticMarkup(
    createElement(
      Fieldset,
      { legend: createElement("span", { lang: "ar" }, "عنوان التسليم"), dir: "rtl" },
      createElement("input", { name: "city", required: true }),
    ),
  );

  assert.match(html, /dir="rtl"[^>]*><legend[^>]*><span lang="ar">عنوان التسليم<\/span><\/legend>/);
  assert.match(html, /<input (?=[^>]*name="city")(?=[^>]*required="")/);
  assert.doesNotMatch(html, /disabled=/);
});
