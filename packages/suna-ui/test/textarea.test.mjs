import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Textarea } from "../dist/textarea.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("Textarea renders a native editor with its default size and resize mode", () => {
  const html = renderToStaticMarkup(createElement(Textarea, { "aria-label": "Notes" }));

  assert.equal(
    html,
    '<textarea aria-label="Notes" data-suna-component="textarea" data-size="md" data-resize="vertical"></textarea>',
  );
});

test("Textarea preserves multiline values, form constraints and external accessible text", () => {
  const text = "İlk satır\nİkinci <satır>";
  const html = renderToStaticMarkup(
    createElement(
      "form",
      { id: "details" },
      createElement("label", { htmlFor: "notes" }, "Notlar"),
      createElement(Textarea, {
        id: "notes",
        form: "details",
        name: "notes",
        rows: 8,
        cols: 20,
        defaultValue: text,
        required: true,
        minLength: 3,
        maxLength: 400,
        "aria-invalid": true,
        "aria-describedby": "notes-help notes-error",
        "aria-errormessage": "notes-error",
        dir: "rtl",
        size: "sm",
        resize: "none",
      }),
      createElement("p", { id: "notes-help" }, "Yalnızca sentetik veri girin."),
      createElement("p", { id: "notes-error" }, "Metni kontrol edin."),
    ),
  );
  const editor = html.match(/<textarea[^>]+>/)?.[0] ?? "";

  assert.match(html, /<label for="notes">Notlar<\/label>/);
  for (const attribute of [
    'id="notes"',
    'form="details"',
    'name="notes"',
    'rows="8"',
    'cols="20"',
    'required=""',
    'minLength="3"',
    'maxLength="400"',
    'aria-invalid="true"',
    'aria-describedby="notes-help notes-error"',
    'aria-errormessage="notes-error"',
    'dir="rtl"',
    'data-size="sm"',
    'data-resize="none"',
  ]) {
    assert.ok(editor.includes(attribute), `Textarea did not forward ${attribute}`);
  }
  assert.match(html, />İlk satır\nİkinci &lt;satır&gt;<\/textarea>/);
  assert.match(html, /id="notes-help"/);
  assert.match(html, /id="notes-error"/);
});

test("Textarea forwards controlled values, DOM refs and handlers without wrapping them", () => {
  const ref = () => {};
  const onChange = () => {};
  const onInvalid = () => {};
  const style = { minBlockSize: "8rem" };
  const editor = Textarea({
    ref,
    onChange,
    onInvalid,
    value: "First line\nSecond line",
    readOnly: true,
    disabled: true,
    className: "notes",
    style,
  });

  assert.equal(editor.type, "textarea");
  assert.equal(editor.props.ref, ref);
  assert.equal(editor.props.onChange, onChange);
  assert.equal(editor.props.onInvalid, onInvalid);
  assert.equal(editor.props.value, "First line\nSecond line");
  assert.equal(editor.props.readOnly, true);
  assert.equal(editor.props.disabled, true);
  assert.equal(editor.props.className, "notes");
  assert.equal(editor.props.style, style);
});
