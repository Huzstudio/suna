import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";
import { compileThemeCss } from "../../scripts/compile-theme.mjs";
import {
  acquireThemeDomController,
  defineTheme,
  readSystemTheme,
  subscribeSystemTheme,
  themeCss,
  themeOverridePaths,
  validateThemeDefinition,
} from "../../dist/index.js";
import { getThemeBootstrapScript } from "../../dist/server/index.js";

test("bootstrap is deterministic and validated without browser imports", () => {
  const options = { storageKey: "suna-theme", defaultTheme: "system", forcedTheme: "dark" };
  const script = getThemeBootstrapScript(options);
  assert.equal(script, getThemeBootstrapScript(options));
  assert.match(script, /prefers-color-scheme/);
  assert.match(script, /data-theme-preference/);
  assert.doesNotMatch(script, /React|fetch\(|eval\(|document\.write|addEventListener/);
  assert.throws(() => getThemeBootstrapScript({ storageKey: "bad key" }));
  assert.throws(() => getThemeBootstrapScript({ defaultTheme: "invalid" }));
  const controlled = getThemeBootstrapScript({ controlledTheme: "dark", forcedTheme: "light" });
  assert.match(controlled, /"controlled":true/);
  assert.match(controlled, /"forced":"light"/);
  const unforced = getThemeBootstrapScript({ defaultTheme: "light" });
  assert.match(unforced, /"fallback":"light"/);
  assert.match(unforced, /"forced":null/);
});

test("legacy CSS entry preserves its compatibility variables", () => {
  const css = themeCss();
  assert.match(css, /:root, \[data-suna-theme="light"\]/);
  assert.match(css, /\[data-suna-theme="dark"\]/);
  assert.match(css, /--suna-surface: var\(--suna-color-white\)/);
  assert.match(css, /--suna-control-text: var\(--suna-color-white\)/);
});

test("system preference distinguishes observed values from unavailable APIs", () => {
  assert.deepEqual(readSystemTheme(null), { status: "unavailable" });
  assert.deepEqual(readSystemTheme({ matchMedia: () => ({ matches: false }) }), {
    status: "observed",
    theme: "light",
  });
  assert.deepEqual(readSystemTheme({ matchMedia: () => ({ matches: true }) }), {
    status: "observed",
    theme: "dark",
  });
  assert.deepEqual(
    readSystemTheme({
      matchMedia: () => {
        throw new Error("unavailable");
      },
    }),
    { status: "unavailable" },
  );
});

test("system preference observer subscribes once and removes its listener", () => {
  let callback;
  let removed = false;
  const media = {
    matches: false,
    addEventListener(_type, listener) {
      callback = listener;
    },
    removeEventListener(_type, listener) {
      if (listener === callback) removed = true;
    },
  };
  const updates = [];
  const unsubscribe = subscribeSystemTheme({ matchMedia: () => media }, (value) =>
    updates.push(value),
  );
  callback({ matches: true });
  unsubscribe();
  assert.deepEqual(updates, [{ status: "observed", theme: "dark" }]);
  assert.equal(removed, true);
});

test("system preference observer handles unavailable APIs and legacy listeners", () => {
  let callback;
  let removed = false;
  const media = {
    matches: true,
    addListener(listener) {
      callback = listener;
    },
    removeListener(listener) {
      if (listener === callback) removed = true;
    },
  };
  const values = [];
  assert.deepEqual(
    subscribeSystemTheme(null, () => assert.fail("No source is available."))(),
    undefined,
  );
  assert.deepEqual(
    subscribeSystemTheme(
      {
        matchMedia() {
          throw new Error("blocked");
        },
      },
      () => assert.fail("No media query is available."),
    )(),
    undefined,
  );
  const unsubscribe = subscribeSystemTheme({ matchMedia: () => media }, (value) =>
    values.push(value),
  );
  callback({ matches: false });
  unsubscribe();
  assert.deepEqual(values, [{ status: "observed", theme: "light" }]);
  assert.equal(removed, true);
  assert.deepEqual(
    subscribeSystemTheme({ matchMedia: () => ({ matches: false }) }, () =>
      assert.fail("No listener API is available."),
    )(),
    undefined,
  );
});

function fakeDocument(initial = {}) {
  const values = new Map(Object.entries(initial));
  const root = {
    getAttribute(name) {
      return values.get(name) ?? null;
    },
    setAttribute(name, value) {
      values.set(name, value);
    },
    removeAttribute(name) {
      values.delete(name);
    },
  };
  return { documentElement: root, values };
}

test("DOM controller owns document attributes, mirrors token compatibility and restores on release", () => {
  const document = fakeDocument({ "data-theme": "dark", "data-brand": "original" });
  const owner = {};
  const lease = acquireThemeDomController(document, owner);
  assert.throws(() => acquireThemeDomController(document, owner), /cannot be acquired twice/);
  lease.apply(
    { theme: "light", resolvedTheme: "light", systemTheme: { status: "unavailable" } },
    { brand: "fixture-brand" },
  );
  lease.setTransition(true);
  assert.equal(document.values.get("data-theme"), "light");
  assert.equal(document.values.get("data-suna-theme"), "light");
  assert.equal(document.values.get("data-brand"), "fixture-brand");
  assert.equal(document.values.get("data-theme-transition"), "enabled");
  assert.throws(() => acquireThemeDomController(document, {}), /Only one ThemeProvider/);
  lease.release();
  assert.equal(document.values.get("data-theme"), "dark");
  assert.equal(document.values.get("data-brand"), "original");
  assert.equal(document.values.has("data-suna-theme"), false);
  const nextLease = acquireThemeDomController(document, {});
  nextLease.apply({
    theme: "system",
    resolvedTheme: "dark",
    systemTheme: { status: "unavailable" },
    brand: "fixture-brand",
  });
  assert.equal(document.values.get("data-brand"), "fixture-brand");
  nextLease.setTransition(false);
  nextLease.release();
  nextLease.release();
  nextLease.apply({
    theme: "light",
    resolvedTheme: "light",
    systemTheme: { status: "unavailable" },
  });
  assert.equal(document.values.get("data-theme"), "dark");
  assert.throws(() => acquireThemeDomController({ documentElement: null }, {}), /root element/);
});

test("build-time theme definitions accept semantic and typed overrides while protecting financial roles", () => {
  const definition = defineTheme({
    id: "brand-preview",
    name: "Brand Preview",
    overrides: {
      shared: {
        "semantic.color.brand.primary": "#123456",
        "typography.semantic.typography.body.md.fontWeight": 900,
        "typography.semantic.typography.body.md.letterSpacing": "-0.02em",
      },
      light: {
        "semantic.color.light.background.default": "#ffffff",
        "radius.primitive.radius.radius.md.px": "12px",
        "typography.semantic.typography.body.md.fontSize": "18px",
        "typography.semantic.typography.body.md.lineHeight": "1.5",
      },
      dark: {
        "semantic.color.dark.background.default": "#000000",
        "typography.semantic.typography.body.md.fontFamily": "Inter, sans-serif",
      },
    },
  });
  assert.equal(definition.id, "brand-preview");
  assert.equal(Object.isFrozen(definition.overrides.shared), true);
  assert.ok(themeOverridePaths().includes("semantic.color.brand.primary"));
  assert.ok(themeOverridePaths().includes("typography.semantic.typography.body.md.fontWeight"));
  assert.equal(
    definition.overrides.shared["typography.semantic.typography.body.md.fontWeight"],
    900,
  );
  assert.equal(validateThemeDefinition(definition), true);
  assert.equal(validateThemeDefinition(null), false);
  assert.throws(() => defineTheme({ id: "bad id", name: "Invalid", overrides: {} }));
  assert.equal(validateThemeDefinition({ id: ["brand"], name: "Invalid", overrides: {} }), false);
  assert.equal(validateThemeDefinition({ id: "brand", name: "Invalid", overrides: [] }), false);
  for (const shared of [null, 1, []]) {
    assert.equal(
      validateThemeDefinition({ id: "brand", name: "Invalid", overrides: { shared } }),
      false,
    );
  }
  assert.throws(() => defineTheme("not an object"));
  assert.throws(() => defineTheme({ id: "invalid-name", name: 12, overrides: {} }));
  assert.throws(() => defineTheme({ id: "missing-overrides", name: "Missing" }));
  assert.throws(
    () =>
      defineTheme({
        id: "protected",
        name: "Invalid",
        overrides: { light: { "semantic.color.light.payment.succeeded": "#123456" } },
      }),
    /protected/,
  );
  assert.throws(
    () =>
      defineTheme({
        id: "unsafe",
        name: "Invalid",
        overrides: { shared: { "semantic.color.brand.primary": "url(https://example.test)" } },
      }),
    /Unsafe or invalid/,
  );
  assert.throws(
    () =>
      defineTheme({
        id: "weight",
        name: "Invalid",
        overrides: { shared: { "typography.semantic.typography.body.md.fontWeight": 350 } },
      }),
    /canonical Suna weight/,
  );
  assert.throws(
    () =>
      defineTheme({
        id: "wrong-mode",
        name: "Invalid",
        overrides: { light: { "semantic.color.dark.background.default": "#ffffff" } },
      }),
    /must match its 'light' mode/,
  );
  assert.throws(
    () =>
      defineTheme({
        id: "wrong-shared",
        name: "Invalid",
        overrides: { shared: { "semantic.color.light.background.default": "#ffffff" } },
      }),
    /must use a shared brand semantic/,
  );
});

test("build-time typography customization preserves every canonical weight and rejects unsafe values", () => {
  for (const weight of [100, 200, 300, 400, 500, 600, 700, 800, 900]) {
    const definition = defineTheme({
      id: `weight-${weight}`,
      name: `Weight ${weight}`,
      overrides: { shared: { "typography.semantic.typography.body.md.fontWeight": weight } },
    });
    assert.equal(
      definition.overrides.shared["typography.semantic.typography.body.md.fontWeight"],
      weight,
    );
  }
  const invalidDefinitions = [
    { id: "invalid-name", name: " ", overrides: {} },
    { id: "invalid-name", name: "x".repeat(101), overrides: {} },
    { id: "no-overrides", name: "No overrides" },
    {
      id: "unknown-path",
      name: "Unknown path",
      overrides: { shared: { "semantic.color.brand.unknown": "#123456" } },
    },
    {
      id: "unknown-typography-field",
      name: "Unknown typography field",
      overrides: {
        shared: { "typography.semantic.typography.body.md.unknown": "12px" },
      },
    },
    {
      id: "bad-family",
      name: "Bad family",
      overrides: {
        shared: { "typography.semantic.typography.body.md.fontFamily": "var(--secret)" },
      },
    },
    {
      id: "empty-family",
      name: "Empty family",
      overrides: {
        shared: { "typography.semantic.typography.body.md.fontFamily": "" },
      },
    },
    {
      id: "long-family",
      name: "Long family",
      overrides: {
        shared: { "typography.semantic.typography.body.md.fontFamily": "A".repeat(161) },
      },
    },
    {
      id: "bad-size",
      name: "Bad size",
      overrides: { shared: { "typography.semantic.typography.body.md.fontSize": "0" } },
    },
    {
      id: "bad-weight-type",
      name: "Bad weight type",
      overrides: {
        shared: { "typography.semantic.typography.body.md.fontWeight": "400" },
      },
    },
    {
      id: "bad-line",
      name: "Bad line",
      overrides: { shared: { "typography.semantic.typography.body.md.lineHeight": "auto" } },
    },
    {
      id: "bad-spacing",
      name: "Bad spacing",
      overrides: {
        shared: { "typography.semantic.typography.body.md.letterSpacing": "calc(1px)" },
      },
    },
    {
      id: "bad-radius",
      name: "Bad radius",
      overrides: { shared: { "radius.primitive.radius.radius.md.px": "inherit" } },
    },
    {
      id: "bad-color",
      name: "Bad color",
      overrides: { shared: { "semantic.color.brand.primary": "rgb(1 2 3)" } },
    },
  ];
  for (const definition of invalidDefinitions) assert.throws(() => defineTheme(definition));
  assert.equal(
    validateThemeDefinition({
      id: "valid-family",
      name: "Valid family",
      overrides: {
        shared: { "typography.semantic.typography.body.md.fontFamily": "Inter, sans-serif" },
      },
    }),
    true,
  );
});

test("theme compiler emits deterministic brand, mode, typography and radius overrides", async () => {
  const directory = await mkdtemp(join(tmpdir(), "suna-theme-css-test-"));
  try {
    const output = join(directory, "brand.css");
    const compiler = resolve(new URL("../../scripts/compile-theme.mjs", import.meta.url).pathname);
    const fixture = resolve(new URL("./fixtures/brand-fixture.mjs", import.meta.url).pathname);
    execFileSync(process.execPath, [compiler, "--input", fixture, "--output", output]);
    const first = await readFile(output, "utf8");
    execFileSync(process.execPath, [compiler, "--input", fixture, "--output", output]);
    const second = await readFile(output, "utf8");
    assert.equal(first, second);
    assert.match(first, /\[data-brand="brand-fixture"\]/);
    assert.match(first, /--suna-color-brand-primary: #123456/);
    assert.match(first, /\[data-brand="brand-fixture"\]\[data-theme="light"\]/);
    assert.match(first, /\[data-theme-preference="system"\]:not\(\[data-theme\]\)/);
    assert.match(first, /--suna-theme-typography-body-md: 900 18px\/24px/);
    assert.match(first, /--suna-theme-typography-body-md-letter-spacing: -0\.02em/);
    assert.match(first, /--suna-theme-radius-radius-md-px: 12px/);

    const unsafeInput = join(directory, "low-contrast.mjs");
    await writeFile(
      unsafeInput,
      `export default { id: "low-contrast", name: "Synthetic failure", overrides: { shared: { "semantic.color.brand.primary": "#ffffff", "semantic.color.brand.hover": "#ffffff", "semantic.color.brand.pressed": "#ffffff", "semantic.color.brand.foreground": "#ffffff" } } };\n`,
    );
    assert.throws(
      () =>
        execFileSync(process.execPath, [compiler, "--input", unsafeInput, "--output", output], {
          encoding: "utf8",
          stdio: "pipe",
        }),
      (error) => {
        return (
          error &&
          typeof error === "object" &&
          "stderr" in error &&
          String(error.stderr).includes("brand text contrast")
        );
      },
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("theme compiler validates definition collections and accessible interactive boundaries", async () => {
  const fixture = await import("./fixtures/brand-fixture.mjs");
  const css = await compileThemeCss([
    fixture.default,
    {
      id: "second-brand",
      name: "Second synthetic brand",
      overrides: {
        shared: { "typography.semantic.typography.body.md.fontFamily": "Inter, sans-serif" },
      },
    },
  ]);
  assert.ok(css.indexOf('data-brand="brand-fixture"') < css.indexOf('data-brand="second-brand"'));
  assert.match(css, /--suna-theme-typography-body-md: 400 16px\/24px "Inter", sans-serif/);
  await assert.rejects(() => compileThemeCss([]), /At least one theme definition/);
  await assert.rejects(
    () => compileThemeCss([fixture.default, fixture.default]),
    /Duplicate theme identifier/,
  );
  await assert.rejects(
    () =>
      compileThemeCss({
        id: "invalid-interactive-boundary",
        name: "Synthetic failure",
        overrides: { light: { "semantic.color.light.border.interactive": "#ffffff" } },
      }),
    /interactive control boundary/,
  );

  const directory = await mkdtemp(join(tmpdir(), "suna-theme-cli-usage-"));
  try {
    const compiler = resolve(new URL("../../scripts/compile-theme.mjs", import.meta.url).pathname);
    const fixturePath = resolve(new URL("./fixtures/brand-fixture.mjs", import.meta.url).pathname);
    assert.throws(
      () => execFileSync(process.execPath, [compiler], { encoding: "utf8", stdio: "pipe" }),
      (error) => {
        return (
          error &&
          typeof error === "object" &&
          "stderr" in error &&
          String(error.stderr).includes("Usage:")
        );
      },
    );
    assert.throws(
      () =>
        execFileSync(process.execPath, [compiler, "--input", fixturePath], {
          encoding: "utf8",
          stdio: "pipe",
        }),
      (error) =>
        error &&
        typeof error === "object" &&
        "stderr" in error &&
        String(error.stderr).includes("Usage:"),
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
