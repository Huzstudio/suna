import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement, createRef } from "react";
import { Input } from "../dist/input.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Input renders a native text control at the default size", () => {
  const html = renderToStaticMarkup(createElement(Input, { "aria-label": "Name" }));

  assert.match(html, /^<span data-suna-component="input" data-size="md">/);
  assert.match(html, /<input aria-label="Name" type="text" data-slot="control"\/>/);
  assert.doesNotMatch(html, /data-full-width|(?:leading|trailing)-icon/);
});

test("Input keeps form ownership, validation and accessible text on the native element", () => {
  const html = renderToStaticMarkup(
    createElement(
      "form",
      { id: "contact" },
      createElement("label", { htmlFor: "email" }, "Email address"),
      createElement(Input, {
        id: "email",
        name: "email",
        form: "contact",
        type: "email",
        autoComplete: "email",
        placeholder: "name@example.test",
        defaultValue: "ada@example.test",
        required: true,
        maxLength: 128,
        "aria-invalid": true,
        "aria-describedby": "email-help email-error",
        "aria-errormessage": "email-error",
      }),
      createElement("p", { id: "email-help" }, "Use a test address."),
      createElement("p", { id: "email-error" }, "Check the address."),
    ),
  );
  const control = html.match(/<input[^>]+>/)?.[0] ?? "";

  assert.match(html, /<label for="email">Email address<\/label>/);
  for (const attribute of [
    'id="email"',
    'name="email"',
    'form="contact"',
    'type="email"',
    'autoComplete="email"',
    'placeholder="name@example.test"',
    'value="ada@example.test"',
    'required=""',
    'maxLength="128"',
    'aria-invalid="true"',
    'aria-describedby="email-help email-error"',
    'aria-errormessage="email-error"',
  ]) {
    assert.ok(control.includes(attribute), `Input did not forward ${attribute}`);
  }
  assert.match(html, /id="email-help"/);
  assert.match(html, /id="email-error"/);
});

test("Input renders inert decorative icons in logical order", () => {
  const html = renderToStaticMarkup(
    createElement(Input, {
      "aria-label": "بحث",
      dir: "rtl",
      size: "xl",
      fullWidth: true,
      leadingIcon: createElement("svg", { "aria-label": "Decoration" }),
      trailingIcon: createElement("svg", { "aria-label": "Decoration" }),
    }),
  );

  assert.match(
    html,
    /^<span dir="rtl" data-suna-component="input" data-size="xl" data-full-width="true">/,
  );
  assert.match(
    html,
    /aria-hidden="true" inert="" data-slot="leading-icon"><svg[^>]*><\/svg><\/span><input[^>]* dir="rtl"[^>]*\/><span aria-hidden="true" inert="" data-slot="trailing-icon"/,
  );
  const trailingOnly = renderToStaticMarkup(
    createElement(Input, { leadingIcon: false, trailingIcon: createElement("svg") }),
  );
  assert.doesNotMatch(trailingOnly, /data-slot="leading-icon"/);
  assert.match(trailingOnly, /data-slot="trailing-icon"/);
});

test("Input forwards controlled values, DOM refs and handlers without wrapping them", () => {
  const ref = createRef();
  const onChange = () => {};
  const onInvalid = () => {};
  const style = { inlineSize: "12rem" };
  const input = Input({
    ref,
    onChange,
    onInvalid,
    value: "İstanbul",
    readOnly: true,
    disabled: true,
    className: "contact-input",
    style,
  }).props.children[1];

  assert.equal(input.type, "input");
  assert.equal(input.props.ref, ref);
  assert.equal(input.props.onChange, onChange);
  assert.equal(input.props.onInvalid, onInvalid);
  assert.equal(input.props.value, "İstanbul");
  assert.equal(input.props.readOnly, true);
  assert.equal(input.props.disabled, true);
  assert.equal(input.props.className, "contact-input");
  assert.equal(input.props.style, style);
});
