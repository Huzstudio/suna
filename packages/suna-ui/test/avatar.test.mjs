import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { Avatar } from "../dist/avatar.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Avatar defaults to a circular medium fallback with an accessible name", () => {
  const html = renderToStaticMarkup(h(Avatar, { alt: "Aylin Demir", initials: "AD" }));
  assert.equal(
    html,
    '<span data-suna-component="avatar" data-size="md" data-shape="circle"><span aria-label="Aylin Demir" role="img" data-slot="fallback"><span aria-hidden="true">AD</span></span></span>',
  );
});

test("Avatar renders a cropped image, square shape and labelled status", () => {
  const html = renderToStaticMarkup(
    h(Avatar, {
      alt: "Aylin Demir",
      src: "/avatars/aylin.webp",
      shape: "square",
      size: "lg",
      status: { label: "Available", tone: "success" },
      lang: "tr",
    }),
  );
  assert.match(
    html,
    /lang="tr"[^>]*data-suna-component="avatar" data-size="lg" data-shape="square"/,
  );
  assert.match(html, /data-suna-component="avatar" data-size="lg" data-shape="square"/);
  assert.match(html, /<img src="\/avatars\/aylin.webp" alt="Aylin Demir" data-slot="image"\/>/);
  assert.match(html, /data-slot="status" data-tone="success"/);
});

test("Avatar accepts an icon fallback and preserves an explicit accessible label", () => {
  const html = renderToStaticMarkup(
    h(Avatar, { alt: "Account owner", fallback: h("svg", { "aria-hidden": true }) }),
  );
  assert.match(html, /aria-label="Account owner" role="img" data-slot="fallback"/);
  assert.match(
    html,
    /data-slot="fallback"><span aria-hidden="true"><svg aria-hidden="true"><\/svg><\/span><\/span>/,
  );
});
