import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { DescriptionList, DescriptionListItem } from "../dist/description-list.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("DescriptionList retains term/value grouping and reading order", () => {
  const html = renderToStaticMarkup(
    h(
      DescriptionList,
      { lang: "tr", dir: "rtl", "aria-label": "Hesap" },
      h(DescriptionListItem, { term: "Referans", id: "reference" }, "Örnek-123"),
      h(
        DescriptionListItem,
        { term: "Adres" },
        h("div", null, "Karanfil Sokak"),
        h("div", null, "Ankara"),
      ),
    ),
  );
  assert.match(
    html,
    /^<dl lang="tr" dir="rtl" aria-label="Hesap" data-suna-component="description-list">/,
  );
  assert.match(
    html,
    /id="reference" data-slot="item"><dt data-slot="term">Referans<\/dt><dd data-slot="value">Örnek-123<\/dd>/,
  );
  assert.match(
    html,
    /<dt data-slot="term">Adres<\/dt><dd data-slot="value"><div>Karanfil Sokak<\/div><div>Ankara<\/div><\/dd>/,
  );
});

test("DescriptionList leaves placeholder content to the caller", () => {
  const html = renderToStaticMarkup(
    h(
      DescriptionList,
      null,
      h(DescriptionListItem, { term: "Note" }, "Unavailable"),
      h(DescriptionListItem, { term: "Reference" }, null),
    ),
  );
  assert.match(html, /Note<\/dt><dd data-slot="value">Unavailable<\/dd>/);
  assert.match(html, /Reference<\/dt><dd data-slot="value"><\/dd>/);
});
