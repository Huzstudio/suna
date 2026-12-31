import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";

test("every block has a gallery entry and uses the shared stylesheet", async () => {
  const files = (await readdir("blocks")).filter((name) => name.endsWith(".tsx"));
  assert.equal(files.length, 24);
  const gallery = await readFile("gallery/main.tsx", "utf8");
  for (const file of files) {
    const source = await readFile("blocks/" + file, "utf8");
    assert.ok(gallery.includes('"../blocks/' + file.slice(0, -4) + '"'), file);
    assert.match(source, /export default function /);
    assert.ok(source.includes('import "./blocks.css"'));
  }
});
test("the built gallery includes inline fonts, scripts and styles", async () => {
  const html = await readFile("dist/index.html", "utf8");
  assert.match(html, /data:font\/woff2;base64,/);
  assert.match(html, /<script>/);
  assert.match(html, /\.sb-panel/);
  assert.doesNotMatch(html, /<(?:link|script)\b[^>]* (?:src|href)=/i);
});
