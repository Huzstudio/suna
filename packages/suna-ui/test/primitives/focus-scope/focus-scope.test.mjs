import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { FocusScope } from "../../../dist/primitives/focus-scope/index.js";

const requireThemes = createRequire(
  new URL("../../../../suna-themes/package.json", import.meta.url),
);
const { renderToStaticMarkup } = requireThemes("react-dom/server");

test("FocusScope preserves the caller's root and children during server rendering", () => {
  const html = renderToStaticMarkup(
    h(
      FocusScope,
      { trapped: true, loop: true },
      h("section", { id: "scope" }, h("button", null, "Continue")),
    ),
  );
  assert.equal(html, '<section id="scope"><button>Continue</button></section>');
});
