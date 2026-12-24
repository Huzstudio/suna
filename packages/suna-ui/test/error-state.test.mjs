import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { createRequire } from "node:module";
const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");
import { ErrorState } from "../dist/error-state.js";

test("ErrorState exposes recovery and host-provided retry without owning its lifecycle", () => {
  const html = renderToStaticMarkup(
    h(ErrorState, {
      title: "Could not load",
      description: "Try later",
      icon: h("svg"),
      recovery: "Refresh",
      retry: h("button", null, "Retry"),
    }),
  );
  assert.match(html, /data-retryable="true"/);
  assert.match(html, /data-slot="recovery">Refresh/);
  assert.match(html, /<button>Retry<\/button>/);
  assert.match(html, /aria-hidden="true" inert=""/);
});
