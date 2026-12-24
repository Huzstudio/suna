import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { radiusTokens } from "@huzstudio/suna-tokens/radius";
import { typographyTokens } from "@huzstudio/suna-tokens/typography";

const packageDirectory = fileURLToPath(new URL("..", import.meta.url));
const tokensDirectory = resolve(packageDirectory, "../suna-tokens/dist");
const inventory = JSON.parse(
  await readFile(resolve(packageDirectory, "audit/canonical-token-compatibility.json"), "utf8"),
);
const [lightCss, darkCss, tokenCss, adapterCss] = await Promise.all([
  readFile(resolve(tokensDirectory, "tokens.light.css"), "utf8"),
  readFile(resolve(tokensDirectory, "tokens.dark.css"), "utf8"),
  readFile(resolve(tokensDirectory, "tokens.css"), "utf8"),
  readFile(resolve(packageDirectory, "dist/styles/theme.css"), "utf8"),
]);

function variables(css) {
  return new Set([...css.matchAll(/^\s*(--[a-z0-9-]+):/gim)].map((match) => match[1]));
}

function modeMappings(css, mode) {
  const result = new Map();
  const regex = new RegExp(
    `^\\s*(--suna-semantic-color-${mode}-([a-z0-9-]+)):\\s*(.+);\\s*$`,
    "gm",
  );
  for (const match of css.matchAll(regex))
    result.set(match[2], { variable: match[1], value: match[3] });
  return result;
}

const sourceLight = modeMappings(lightCss, "light");
const sourceDark = modeMappings(darkCss, "dark");
const aliasVariables = variables(adapterCss);
assert.equal(
  sourceLight.size,
  sourceDark.size,
  "Canonical Light/Dark semantic color role counts differ.",
);
assert.equal(
  inventory.modeCounts.light,
  sourceLight.size,
  "Traceable inventory is stale for Light semantic roles.",
);
assert.equal(
  inventory.modeCounts.dark,
  sourceDark.size,
  "Traceable inventory is stale for Dark semantic roles.",
);
assert.deepEqual(
  [...sourceLight.keys()].sort(),
  [...sourceDark.keys()].sort(),
  "Canonical Light/Dark semantic role sets differ.",
);

for (const entry of inventory.mappings) {
  const source = entry.mode === "light" ? sourceLight : sourceDark;
  assert.equal(
    source.get(entry.semanticPath)?.variable,
    entry.canonicalVariable,
    `Missing canonical mapping ${entry.mode}:${entry.semanticPath}.`,
  );
  assert.ok(
    aliasVariables.has(entry.aliasVariable),
    `Missing theme adapter alias ${entry.aliasVariable}.`,
  );
}

const sharedSources = new Map();
for (const match of tokenCss.matchAll(
  /^\s*(--suna-semantic-color-brand-([a-z0-9-]+)):\s*(.+);\s*$/gm,
))
  sharedSources.set(match[2], match[1]);
assert.equal(
  inventory.modeCounts.sharedBrand,
  sharedSources.size,
  "Traceable inventory is stale for shared brand roles.",
);
for (const entry of inventory.sharedMappings) {
  assert.equal(
    sharedSources.get(entry.canonicalVariable.replace("--suna-semantic-color-brand-", "")),
    entry.canonicalVariable,
    `Missing shared canonical mapping ${entry.canonicalVariable}.`,
  );
  assert.ok(
    aliasVariables.has(entry.aliasVariable),
    `Missing shared theme adapter alias ${entry.aliasVariable}.`,
  );
}

const requiredAliases = [
  "--suna-color-border-interactive",
  "--suna-color-payment-succeeded",
  "--suna-color-payment-failed",
  "--suna-color-payment-pending",
  "--suna-color-payment-authorized",
  "--suna-color-chart-02",
  "--suna-color-chart-04",
  "--suna-color-chart-06",
  "--suna-color-chart-07",
];
for (const alias of requiredAliases)
  assert.ok(aliasVariables.has(alias), `Required semantic role is missing: ${alias}.`);
for (const mode of ["light", "dark"]) {
  const source = mode === "light" ? sourceLight : sourceDark;
  assert.ok(source.has("payment-succeeded"), `Payment role missing for ${mode}.`);
  assert.ok(source.has("status-success-foreground"), `General status role missing for ${mode}.`);
}

const allSourceVariables = new Set([
  ...variables(lightCss),
  ...variables(darkCss),
  ...variables(tokenCss),
]);
for (const reference of adapterCss.matchAll(/var\((--[a-z0-9-]+)/g)) {
  const variable = reference[1];
  assert.ok(
    allSourceVariables.has(variable) || aliasVariables.has(variable),
    `Unresolved CSS token reference ${variable}.`,
  );
}
const semanticTypography = Object.entries(typographyTokens).filter(([path]) =>
  path.startsWith("semantic.typography."),
);
assert.equal(
  inventory.typographyMappings.length,
  semanticTypography.length,
  "Traceable typography inventory is stale.",
);
for (const entry of inventory.typographyMappings) {
  assert.ok(
    typographyTokens[entry.semanticPath],
    `Missing canonical typography contract ${entry.semanticPath}.`,
  );
  assert.ok(
    allSourceVariables.has(entry.canonicalVariable),
    `Missing generated typography value ${entry.canonicalVariable}.`,
  );
  assert.ok(
    adapterCss.includes(`${entry.aliasVariable}: var(${entry.canonicalVariable});`),
    `Missing theme typography alias ${entry.aliasVariable}.`,
  );
  assert.ok(
    adapterCss.includes(`${entry.letterSpacingVariable}: ${entry.letterSpacingValue};`),
    `Missing canonical letter spacing alias ${entry.letterSpacingVariable}.`,
  );
}
const canonicalRadiusPaths = Object.keys(radiusTokens).filter(
  (path) => path.startsWith("primitive.radius.") && path.endsWith(".px"),
);
assert.equal(
  inventory.radiusMappings.length,
  canonicalRadiusPaths.length,
  "Traceable radius inventory is stale.",
);
for (const entry of inventory.radiusMappings) {
  assert.ok(
    allSourceVariables.has(entry.canonicalVariable),
    `Missing generated radius value ${entry.canonicalVariable}.`,
  );
  assert.ok(
    adapterCss.includes(`${entry.aliasVariable}: var(${entry.canonicalVariable});`),
    `Missing theme radius alias ${entry.aliasVariable}.`,
  );
}
assert.match(
  adapterCss,
  /^@layer suna\.reset, suna\.tokens, suna\.themes, suna\.base, suna\.components, suna\.utilities, suna\.overrides;/,
);
assert.doesNotMatch(
  adapterCss,
  /@import|--suna-primitive-color-[^:]+:\s*#/i,
  "Theme adapter must not re-layer or redefine canonical primitives.",
);
assert.match(adapterCss, /prefers-color-scheme: dark/);
assert.match(adapterCss, /prefers-color-scheme: light/);
assert.match(adapterCss, /data-theme-preference="system"/);
assert.match(adapterCss, /data-theme="dark"/);
assert.match(adapterCss, /data-theme="light"/);
assert.match(adapterCss, /prefers-reduced-motion: reduce/);
assert.match(adapterCss, /forced-colors: active/);

console.log(
  `Canonical token compatibility PASS: ${sourceLight.size} Light, ${sourceDark.size} Dark, ${sharedSources.size} shared brand, ${inventory.typographyMappings.length} typography and ${inventory.radiusMappings.length} radius mappings; approved remediation roles present.`,
);
