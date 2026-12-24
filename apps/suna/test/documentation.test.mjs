import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");
const catalog = JSON.parse(read("../app/catalog.json"));

test("Documentation matches the accepted Suna registry in catalog order", () => {
  const { components } = JSON.parse(read("../../../packages/suna-ui/registry/components.json"));
  const identity = ({ id, name, category }) => ({ id, name, category });
  assert.deepEqual(
    catalog.map(identity),
    components.filter((c) => c.acceptance === "accepted").map(identity),
  );
});

test("Every accepted component has guidance and a live example using its public API", () => {
  const examples = read("../app/examples.tsx");
  for (const { name, summary, usage } of catalog) {
    assert.ok(summary.trim() && usage.trim(), name);
    const body = examples.split(`export function ${name}Example()`)[1]?.split("\n}")[0];
    assert.ok(body, name);
    assert.match(body, new RegExp(`<${name}\\b`));
  }
});
