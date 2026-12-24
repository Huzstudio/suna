import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Breadcrumb } from "../dist/breadcrumb.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

const items = [
  { label: "Ana sayfa", href: "/" },
  { label: "İşlemler", href: "/payments" },
  { label: "Ödeme ayrıntıları" },
];

test("Breadcrumb renders ancestor links and one semantic current page", () => {
  const html = renderToStaticMarkup(
    createElement(Breadcrumb, { label: "Sayfa konumu", items, id: "page-path" }),
  );

  const nav = html.match(/<nav[^>]*>/)?.[0] ?? "";
  assert.match(nav, /aria-label="Sayfa konumu"/);
  assert.match(nav, /data-suna-component="breadcrumb"/);
  assert.match(nav, /id="page-path"/);
  assert.match(html, /<a[^>]*href="\/"[^>]*>Ana sayfa<\/a>/);
  assert.match(html, /<a[^>]*href="\/payments"[^>]*>İşlemler<\/a>/);
  assert.match(html, /<span aria-current="page" data-slot="current">Ödeme ayrıntıları<\/span>/);
  assert.equal([...html.matchAll(/aria-current=/g)].length, 1);
  assert.equal([...html.matchAll(/data-slot="separator" aria-hidden="true"/g)].length, 2);
});

test("Breadcrumb keeps separator decoration out of the accessibility tree and preserves RTL attributes", () => {
  const html = renderToStaticMarkup(
    createElement(Breadcrumb, {
      label: "Konum",
      items,
      dir: "rtl",
      lang: "tr",
      className: "path",
    }),
  );

  assert.match(html, /dir="rtl" lang="tr" class="path"/);
  assert.equal(
    [...html.matchAll(/data-slot="separator" aria-hidden="true" data-chevron="true"><\/span>/g)]
      .length,
    2,
  );
  assert.doesNotMatch(html, /<button\b|tabindex=/i);
});

test("Breadcrumb supports collapsed ancestors, custom separators and rendered links", () => {
  const html = renderToStaticMarkup(
    createElement(Breadcrumb, {
      label: "Location",
      separator: "·",
      items: [
        { label: "More levels", collapsed: true },
        {
          label: "Components",
          href: "/components",
          render: (props) => createElement("a", { ...props, "data-custom-link": "true" }),
        },
        { label: "Breadcrumb" },
      ],
    }),
  );
  assert.match(html, /data-slot="collapsed-label">More levels<\/span>/);
  assert.match(html, /data-slot="separator" aria-hidden="true">·<\/span>/);
  assert.match(
    html,
    /<a href="\/components" data-slot="link" data-custom-link="true">Components<\/a>/,
  );
  assert.doesNotMatch(html, /data-chevron/);
});

test("Breadcrumb rejects empty names, labels and ancestor destinations", () => {
  assert.throws(
    () => renderToStaticMarkup(createElement(Breadcrumb, { label: " ", items })),
    /non-empty accessible label/,
  );
  assert.throws(
    () => renderToStaticMarkup(createElement(Breadcrumb, { label: "Location", items: [] })),
    /current page item/,
  );
  assert.throws(
    () =>
      renderToStaticMarkup(
        createElement(Breadcrumb, {
          label: "Location",
          items: [{ label: "Parent", href: " " }, { label: "Current" }],
        }),
      ),
    /ancestor items require a non-empty href/,
  );
  assert.throws(
    () =>
      renderToStaticMarkup(
        createElement(Breadcrumb, {
          label: "Location",
          items: [{ label: " " }],
        }),
      ),
    /non-empty labels/,
  );
});
