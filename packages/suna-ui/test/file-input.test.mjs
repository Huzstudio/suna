import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { FileInput } from "../dist/file-input.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("FileInput keeps native browse-only input semantics", () => {
  const html = renderToStaticMarkup(
    createElement(FileInput, {
      name: "documents",
      accept: ".pdf",
      multiple: true,
      required: true,
      "aria-label": "Upload documents",
    }),
  );
  assert.match(
    html,
    /^<input accept=".pdf" multiple="" required="" aria-label="Upload documents" data-suna-component="file-input" type="file" name="documents"\/>$/,
  );
});

test("FileInput supports disabled and invalid native states", () => {
  const html = renderToStaticMarkup(
    createElement(FileInput, { disabled: true, invalid: true, "aria-describedby": "error" }),
  );
  assert.match(html, /disabled=""/);
  assert.match(html, /aria-invalid="true"/);
  assert.match(html, /aria-describedby="error"/);
  assert.doesNotMatch(html, /drop|drag|onchange/i);
});
