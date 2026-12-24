import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Pagination } from "../dist/pagination.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

function renderPagination(props = {}) {
  return renderToStaticMarkup(
    createElement(Pagination, {
      label: "Sayfalandırma",
      currentPage: 3,
      pageCount: 5,
      previousLabel: "Önceki",
      nextLabel: "Sonraki",
      getPageLabel: (page) => `Sayfa ${page}`,
      getPageHref: (page) => `/payments?page=${page}`,
      ...props,
    }),
  );
}

test("Pagination renders linked pages, one current page and an optional range summary", () => {
  const html = renderPagination({ rangeSummary: "41–60 / 100", id: "payments-pages" });

  const nav = html.match(/<nav[^>]*>/)?.[0] ?? "";
  assert.match(nav, /aria-label="Sayfalandırma"/);
  assert.match(nav, /data-suna-component="pagination"/);
  assert.match(nav, /data-size="md"/);
  assert.match(nav, /id="payments-pages"/);
  assert.match(
    html,
    /data-slot="previous"[^>]*href="\/payments\?page=2"|href="\/payments\?page=2"[^>]*data-slot="previous"/,
  );
  assert.match(
    html,
    /<span aria-current="page" aria-label="Sayfa 3" data-slot="current-page">3<\/span>/,
  );
  assert.match(
    html,
    /href="\/payments\?page=4"[^>]*aria-label="Sonraki"|aria-label="Sonraki"[^>]*href="\/payments\?page=4"/,
  );
  assert.match(html, /<p data-slot="range-summary">41–60 \/ 100<\/p>/);
  assert.equal([...html.matchAll(/aria-current="page"/g)].length, 1);
});

test("Pagination hides ellipses from assistive technology and keeps a bounded page window", () => {
  const html = renderPagination({ currentPage: 8, pageCount: 20 });
  const pageNumbers = [...html.matchAll(/data-slot="(?:page|current-page)"[^>]*>(\d+)</g)].map(
    (match) => Number(match[1]),
  );

  assert.deepEqual(pageNumbers, [1, 7, 8, 9, 20]);
  assert.equal([...html.matchAll(/aria-hidden="true" data-slot="ellipsis">…<\/span>/g)].length, 2);
  assert.doesNotMatch(html, /<button\b|tabindex=/i);
});

test("Pagination marks unavailable boundary controls and supports small RTL rendering", () => {
  const html = renderPagination({
    currentPage: 1,
    pageCount: 9,
    size: "sm",
    dir: "rtl",
    lang: "tr",
  });

  assert.match(html, /data-size="sm"/);
  assert.match(html, /dir="rtl" lang="tr"/);
  assert.match(
    html,
    /<span aria-disabled="true" data-disabled="true" data-slot="previous">Önceki<\/span>/,
  );
  assert.match(
    html,
    /href="\/payments\?page=2"[^>]*data-slot="next"|data-slot="next"[^>]*href="\/payments\?page=2"/,
  );
});

test("Pagination renders all pages for a short range and disables both ends on one page", () => {
  const html = renderPagination({ currentPage: 1, pageCount: 1 });

  assert.match(
    html,
    /<span aria-disabled="true" data-disabled="true" data-slot="previous">Önceki<\/span>/,
  );
  assert.match(
    html,
    /<span aria-disabled="true" data-disabled="true" data-slot="next">Sonraki<\/span>/,
  );
  assert.equal([...html.matchAll(/data-slot="page"/g)].length, 0);
  assert.match(
    html,
    /<span aria-current="page" aria-label="Sayfa 1" data-slot="current-page">1<\/span>/,
  );
});

test("Pagination supports numbered and directional layouts", () => {
  const numbers = renderPagination({ variant: "numbers" });
  assert.doesNotMatch(numbers, /data-slot="(?:previous|next)"/);
  assert.match(numbers, /aria-current="page"/);

  const controls = renderPagination({ variant: "controls" });
  assert.match(controls, /<a(?=[^>]*href="\/payments\?page=2")(?=[^>]*data-slot="previous")/);
  assert.match(controls, /<a(?=[^>]*href="\/payments\?page=4")(?=[^>]*data-slot="next")/);
  assert.doesNotMatch(controls, /data-slot="(?:page|current-page|ellipsis)"/);
});

test("Pagination rejects invalid ranges and unlabeled landmarks", () => {
  assert.throws(() => renderPagination({ currentPage: 0 }), /within a positive page count/);
  assert.throws(
    () => renderPagination({ currentPage: 6, pageCount: 5 }),
    /within a positive page count/,
  );
  assert.throws(() => renderPagination({ pageCount: 1.5 }), /within a positive page count/);
  assert.throws(() => renderPagination({ label: " " }), /non-empty accessible label/);
  assert.throws(
    () => renderPagination({ getPageLabel: () => " " }),
    /page labels must be non-empty/,
  );
});
