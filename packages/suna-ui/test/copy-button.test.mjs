import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { test } from "node:test";
import { act, createElement as h } from "react";
import { CopyButton, copyTextToClipboard } from "../dist/copy-button.js";
import { mount } from "./client.mjs";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("CopyButton keeps a stable named button and an initially empty live region", () => {
  const html = renderToStaticMarkup(h(CopyButton, { value: "opaque-reference-123" }));
  assert.match(html, /data-suna-component="copy-button" data-copy-state="idle"/);
  assert.match(html, /<button[^>]*aria-label="Copy to clipboard"[^>]*type="button"/);
  assert.match(html, /data-slot="label">Copy<\/span>/);
  assert.match(html, /data-slot="status"[^>]*role="status"[^>]*aria-live="polite"[^>]*><\/span>/);
  assert.doesNotMatch(html, /opaque-reference-123/);
});

test("CopyButton writes exact text and reports success without logging or altering it", async () => {
  const writes = [];
  const result = await copyTextToClipboard("000012345678901234567", {
    writeText: async (value) => writes.push(value),
  });
  assert.equal(result, true);
  assert.deepEqual(writes, ["000012345678901234567"]);
});

test("CopyButton converts unavailable and rejected clipboard access to a safe failure", async () => {
  assert.equal(await copyTextToClipboard("value", undefined), false);
  assert.equal(
    await copyTextToClipboard("value", {
      get writeText() {
        throw new Error("clipboard unavailable");
      },
    }),
    false,
  );
  assert.equal(
    await copyTextToClipboard("value", {
      writeText: async () => {
        throw new Error("permission denied");
      },
    }),
    false,
  );
});

test("CopyButton keeps the latest copy result when an older clipboard write settles last", async (t) => {
  const writes = new Map();
  const previousClipboard = Object.getOwnPropertyDescriptor(globalThis.navigator, "clipboard");
  Object.defineProperty(globalThis.navigator, "clipboard", {
    configurable: true,
    value: {
      writeText(value) {
        const write = Promise.withResolvers();
        writes.set(value, write);
        return write.promise;
      },
    },
  });
  t.after(() => {
    if (previousClipboard)
      Object.defineProperty(globalThis.navigator, "clipboard", previousClipboard);
    else delete globalThis.navigator.clipboard;
  });

  const app = await mount(h(CopyButton, { value: "older" }));
  t.after(app.unmount);
  const button = app.get("button");
  await app.click(button);
  await app.render(h(CopyButton, { value: "current" }));
  assert.equal(button.dataset.copyState, "idle");
  await app.click(button);
  await act(async () => writes.get("current").resolve());
  assert.equal(button.dataset.copyState, "copied");

  await act(async () => writes.get("older").reject(new Error("late write failure")));
  assert.equal(button.dataset.copyState, "copied");
  assert.equal(app.get('[role="status"]').textContent, "Copied to clipboard");

  await app.render(h(CopyButton, { value: "older" }));
  assert.equal(button.dataset.copyState, "idle");
});

test("CopyButton status text is optional and CSS keeps its state announcement available", async () => {
  const html = renderToStaticMarkup(
    h(CopyButton, { value: "sample", showStatus: true, copiedMessage: "Copied safely" }),
  );
  assert.match(html, /data-slot="status" data-visible="true" role="status"/);
  const css = await readFile(new URL("../src/styles/copy-button.css", import.meta.url), "utf8");
  assert.match(css, /clip-path:\s*inset\(50%\)/);
  assert.match(css, /data-copy-state="failed"/);
});
