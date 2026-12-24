import assert from "node:assert/strict";
import test from "node:test";
import {
  getThemeAttributes,
  resolvePreference,
  resolveServerTheme,
  resolveTheme,
} from "../../dist/core/index.js";
import { isResolvedTheme } from "../../dist/core/resolver.js";

test("resolved-theme type guard accepts only explicit palette modes", () => {
  assert.equal(isResolvedTheme("light"), true);
  assert.equal(isResolvedTheme("dark"), true);
  for (const value of ["system", null, undefined, 1]) assert.equal(isResolvedTheme(value), false);
});

test("resolves explicit modes, observed system modes and unavailable system fallback", () => {
  for (const theme of ["light", "dark"]) {
    assert.equal(
      resolveTheme({ theme, systemTheme: { status: "observed", theme: "dark" } }).resolvedTheme,
      theme,
    );
  }
  assert.equal(resolvePreference("system", { status: "observed", theme: "dark" }), "dark");
  assert.equal(resolvePreference("system", { status: "observed", theme: "light" }), "light");
  assert.equal(resolvePreference("system", { status: "unavailable" }), "light");
  assert.equal(resolvePreference("system", { status: "unresolved" }), "light");
});

test("forced mode wins visually without replacing the preference", () => {
  const state = resolveTheme({
    theme: "system",
    systemTheme: { status: "observed", theme: "dark" },
    forcedTheme: "light",
  });
  assert.deepEqual(state, {
    theme: "system",
    resolvedTheme: "light",
    systemTheme: { status: "observed", theme: "dark" },
    forcedTheme: "light",
  });
});

test("server snapshots keep unknown system preference unresolved", () => {
  const state = resolveServerTheme({ cookiePreference: "system" });
  assert.equal(state.resolvedTheme, null);
  assert.deepEqual(state.systemTheme, { status: "unresolved" });
  assert.deepEqual(getThemeAttributes(state), { "data-theme-preference": "system" });
  assert.deepEqual(getThemeAttributes(resolveServerTheme({ cookiePreference: "dark" })), {
    "data-theme-preference": "dark",
    "data-theme": "dark",
    "data-suna-theme": "dark",
  });
  assert.deepEqual(
    getThemeAttributes(resolveServerTheme({ cookiePreference: "light", brand: "fixture-brand" })),
    {
      "data-theme-preference": "light",
      "data-theme": "light",
      "data-suna-theme": "light",
      "data-brand": "fixture-brand",
    },
  );
  assert.equal(resolveTheme({ theme: "dark", brand: null }).brand, undefined);
});

test("server resolution validates application fallback and forced theme", () => {
  assert.equal(
    resolveServerTheme({ cookiePreference: "invalid", defaultTheme: "dark" }).theme,
    "dark",
  );
  assert.equal(
    resolveServerTheme({ cookiePreference: "light", forcedTheme: "dark" }).resolvedTheme,
    "dark",
  );
  assert.throws(() => resolveTheme({ theme: "other" }), /preference must be/);
  assert.throws(() => resolveTheme({ theme: "dark", forcedTheme: "system" }), /mode must be/);
  assert.throws(() => resolveTheme({ theme: "dark", brand: "Bad Brand" }), /Brand identifiers/);
  assert.throws(
    () => resolveServerTheme({ cookiePreference: "system", brand: "Bad Brand" }),
    /Brand identifiers/,
  );
  assert.throws(
    () => resolveServerTheme({ cookiePreference: null, defaultTheme: "other" }),
    /preference must be/,
  );
});
