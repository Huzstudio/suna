import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Field } from "../dist/field.js";
import { Input } from "../dist/input.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Field associates its label, description, and error with the native control", () => {
  const html = renderToStaticMarkup(
    createElement(
      Field,
      {
        label: "Email address",
        indicator: "(required)",
        description: "Use the address for this sandbox account.",
        error: "Enter a valid address.",
        success: "Address accepted.",
      },
      createElement(Input, { name: "email", required: true }),
    ),
  );
  const controlId = html.match(/<label for="([^"]+)"/)?.[1];
  const descriptionId = html.match(
    /<p id="([^"]+)"[^>]*data-suna-component="form-description"/,
  )?.[1];
  const messageId = html.match(/<div id="([^"]+)"[^>]*data-suna-component="form-message"/)?.[1];

  assert.ok(controlId);
  assert.ok(descriptionId);
  assert.ok(messageId);
  assert.match(html, /Email address \(required\)/);
  assert.match(html, new RegExp(`id="${controlId}"`));
  assert.match(html, new RegExp(`aria-describedby="${descriptionId} ${messageId}"`));
  assert.match(html, /aria-invalid="true"/);
  assert.match(html, new RegExp(`aria-errormessage="${messageId}"`));
  assert.match(html, /data-intent="error"/);
  assert.doesNotMatch(html, /Address accepted\./);
  assert.match(html, /required=""/);
});

test("Field keeps an existing control ID and description references without adding state", () => {
  const html = renderToStaticMarkup(
    createElement(
      Field,
      { label: "Reference", description: "A sandbox-only value." },
      createElement(Input, { id: "reference", "aria-describedby": "external-help" }),
    ),
  );

  assert.match(html, /<label for="reference"/);
  assert.match(html, /id="reference"/);
  assert.match(html, /aria-describedby="external-help [^" ]+-description"/);
  assert.doesNotMatch(html, /aria-invalid=|aria-errormessage=|data-intent=/);
});
