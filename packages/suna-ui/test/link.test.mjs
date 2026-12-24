import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Link } from "../dist/link.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Link renders a native anchor with its destination and native attributes", () => {
  const html = renderToStaticMarkup(
    createElement(
      Link,
      {
        href: "/guide#actions",
        target: "_blank",
        rel: "noopener",
        "aria-current": "page",
        "aria-describedby": "guide-description",
      },
      "İşlem kılavuzu",
    ),
  );

  assert.match(html, /^<a [^>]*href="\/guide#actions"[^>]*>İşlem kılavuzu<\/a>$/);
  assert.match(html, /target="_blank" rel="noopener"/);
  assert.match(html, /aria-current="page" aria-describedby="guide-description"/);
  assert.match(html, /data-suna-component="link" data-size="md"/);
  assert.doesNotMatch(html, /role=|aria-disabled=|tabindex=/i);
});

test("Link keeps its label between decorative icons in the compact size", () => {
  const html = renderToStaticMarkup(
    createElement(
      Link,
      { href: "#help", size: "sm", leadingIcon: "↗", trailingIcon: "→" },
      "Yardım",
    ),
  );

  assert.match(html, /data-size="sm"/);
  assert.ok(
    html.includes(
      '<span aria-hidden="true" data-slot="leading-icon">↗</span>Yardım<span aria-hidden="true" data-slot="trailing-icon">→</span>',
    ),
  );
});

test("disabled Link retains its link semantics and drops the destination and tab stop", () => {
  const html = renderToStaticMarkup(
    createElement(Link, { href: "/guide", disabled: true, tabIndex: 0 }, "Read guide"),
  );

  assert.match(html, /^<a [^>]*role="link" aria-disabled="true"[^>]*>Read guide<\/a>$/);
  assert.doesNotMatch(html, /href=|tabindex=/i);
});

test("Link rejects empty destinations and accepts native fragment and relative URLs", () => {
  for (const href of [undefined, "", " \t "]) {
    assert.throws(
      () => renderToStaticMarkup(createElement(Link, { href }, "Guide")),
      /requires a non-empty href/,
    );
  }
  for (const href of ["#", "../guide", "mailto:help@example.test"]) {
    const html = renderToStaticMarkup(createElement(Link, { href }, "Guide"));
    assert.ok(html.includes(`href="${href}"`));
  }
});
