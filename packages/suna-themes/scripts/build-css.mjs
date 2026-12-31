import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { format, resolveConfig } from "prettier";
import { radiusTokens } from "@huzstudio/suna-tokens/radius";
import { typographyTokens } from "@huzstudio/suna-tokens/typography";

const packageDirectory = fileURLToPath(new URL("..", import.meta.url));
const tokenDirectory = resolve(packageDirectory, "../suna-tokens/dist");
const outputDirectory = resolve(packageDirectory, "dist/styles");
const auditDirectory = resolve(packageDirectory, "audit");
const [lightCss, darkCss, tokenCss] = await Promise.all([
  readFile(resolve(tokenDirectory, "tokens.light.css"), "utf8"),
  readFile(resolve(tokenDirectory, "tokens.dark.css"), "utf8"),
  readFile(resolve(tokenDirectory, "tokens.css"), "utf8"),
]);

const layerOrder =
  "@layer suna.reset, suna.tokens, suna.themes, suna.base, suna.components, suna.utilities, suna.overrides;";

function semanticColorDeclarations(css, expectedMode) {
  const declarations = new Map();
  for (const line of css.split(/\r?\n/)) {
    const match = line.match(/^\s*(--suna-semantic-color-(light|dark)-([a-z0-9-]+)):\s*(.+);\s*$/);
    if (!match || match[2] !== expectedMode) continue;
    if (declarations.has(match[3]))
      throw new Error(`Duplicate ${expectedMode} semantic color '${match[3]}'.`);
    declarations.set(match[3], { source: match[1], value: match[4].trim() });
  }
  return declarations;
}

const light = semanticColorDeclarations(lightCss, "light");
const dark = semanticColorDeclarations(darkCss, "dark");
if (light.size === 0 || dark.size === 0)
  throw new Error("Generated token CSS has no mode-qualified semantic color mappings.");
const lightPaths = [...light.keys()].sort();
const darkPaths = [...dark.keys()].sort();
if (JSON.stringify(lightPaths) !== JSON.stringify(darkPaths)) {
  const missingLight = darkPaths.filter((path) => !light.has(path));
  const missingDark = lightPaths.filter((path) => !dark.has(path));
  throw new Error(
    `Semantic color mode inventory mismatch. Light missing: ${missingLight.join(", ")}; Dark missing: ${missingDark.join(", ")}.`,
  );
}

const shared = new Map();
for (const line of tokenCss.split(/\r?\n/)) {
  const match = line.match(/^\s*(--suna-semantic-color-brand-([a-z0-9-]+)):\s*(.+);\s*$/);
  if (match) shared.set(match[2], { source: match[1], value: match[3].trim() });
}
if (shared.size === 0)
  throw new Error("Generated token CSS has no shared brand semantic mappings.");

const allTokenDeclarations = new Set();
for (const css of [lightCss, darkCss, tokenCss]) {
  for (const match of css.matchAll(/^\s*(--[a-z0-9-]+):/gim)) allTokenDeclarations.add(match[1]);
}
const mappings = [
  ...lightPaths.map((path) => ({ mode: "light", path, ...light.get(path) })),
  ...darkPaths.map((path) => ({ mode: "dark", path, ...dark.get(path) })),
];
for (const mapping of [
  ...mappings,
  ...[...shared].map(([path, value]) => ({ mode: "shared", path: `brand-${path}`, ...value })),
]) {
  for (const [, reference] of mapping.value.matchAll(/var\((--[a-z0-9-]+)/g)) {
    if (!allTokenDeclarations.has(reference))
      throw new Error(`Missing token reference '${reference}' for '${mapping.source}'.`);
  }
}

function sourceForMode(mode) {
  return mode === "light" ? light : dark;
}

function normalizeValue(value, mode) {
  return value.replace(
    /var\((--suna-semantic-color-(?:(light|dark)-)?([a-z0-9-]+))\)/g,
    (reference, _source, referencedMode, path) => {
      if (referencedMode && referencedMode !== mode)
        throw new Error(`Cross-mode semantic alias '${reference}' found in ${mode} output.`);
      if (referencedMode) {
        if (!sourceForMode(mode).has(path))
          throw new Error(`Unresolved semantic alias '${reference}'.`);
        return `var(--suna-color-${path})`;
      }
      if (!shared.has(path)) throw new Error(`Unresolved shared semantic alias '${reference}'.`);
      return `var(--suna-color-brand-${path})`;
    },
  );
}

function declarations(mode) {
  const source = sourceForMode(mode);
  return [...source]
    .map(([path, mapping]) => `    --suna-color-${path}: ${normalizeValue(mapping.value, mode)};`)
    .join("\n");
}

const sharedDeclarations = [...shared]
  .map(([path, mapping]) => `    --suna-color-brand-${path}: ${mapping.value};`)
  .join("\n");
const typographyMappings = Object.entries(typographyTokens)
  .filter(([path]) => path.startsWith("semantic.typography."))
  .map(([path, value]) => {
    const suffix = path.slice("semantic.typography.".length).replaceAll(".", "-");
    return {
      semanticPath: path,
      canonicalVariable: `--suna-${path.replaceAll(".", "-")}`,
      aliasVariable: `--suna-theme-typography-${suffix}`,
      letterSpacingVariable: `--suna-theme-typography-${suffix}-letter-spacing`,
      letterSpacingValue: `${value.letterSpacing.value}${value.letterSpacing.unit}`,
    };
  });
const radiusMappings = Object.keys(radiusTokens)
  .filter((path) => path.startsWith("primitive.radius.") && path.endsWith(".px"))
  .sort()
  .map((path) => ({
    canonicalVariable: `--suna-${path.replaceAll(".", "-")}`,
    aliasVariable: `--suna-theme-${path.slice("primitive.".length).replaceAll(".", "-")}`,
  }));
if (typographyMappings.length === 0 || radiusMappings.length === 0)
  throw new Error("Generated token package is missing typography or radius compatibility entries.");
const customizationDeclarations = [
  ...typographyMappings.flatMap((mapping) => [
    `    ${mapping.aliasVariable}: var(${mapping.canonicalVariable});`,
    `    ${mapping.letterSpacingVariable}: ${mapping.letterSpacingValue};`,
  ]),
  ...radiusMappings.map(
    (mapping) => `    ${mapping.aliasVariable}: var(${mapping.canonicalVariable});`,
  ),
].join("\n");
const lightSelectors =
  ':where(:root:not([data-theme]), :root[data-theme="light"], [data-theme="light"], [data-suna-theme="light"], [data-theme]:not([data-theme="light"]):not([data-theme="dark"]))';
const darkSelectors =
  ':where(:root[data-theme="dark"], [data-theme="dark"], [data-suna-theme="dark"])';
const systemSelectors =
  ':where(:root:not([data-theme]), [data-theme-preference="system"]:not([data-theme]))';
const transitionSelectors =
  '[data-theme-transition="enabled"]:where(.suna-theme-transition-scope), [data-theme-transition="enabled"] :where(.suna-theme-transition, .suna-theme-transition-scope)';

const themeCss = `${layerOrder}
@layer suna.themes {
  :where(:root, [data-suna-theme-scope]) {
${sharedDeclarations}
${customizationDeclarations}
    --suna-field-border-color: light-dark(#949494, #656565);
  }
  ${lightSelectors} {
${declarations("light")}
    color-scheme: light;
  }
  ${darkSelectors} {
${declarations("dark")}
    color-scheme: dark;
  }
  ${systemSelectors} {
    color-scheme: light dark;
  }
  ${transitionSelectors} {
    transition-property: color, background-color, border-color, outline-color, fill, stroke, box-shadow;
    transition-duration: var(--suna-semantic-motion-motion-semantic-standard-duration-ms);
    transition-timing-function: var(--suna-primitive-motion-motion-easing-standard-de-er);
  }
}
@media (prefers-color-scheme: dark) {
  @layer suna.themes {
    ${systemSelectors} {
${declarations("dark")}
      color-scheme: dark;
    }
  }
}
@media (prefers-color-scheme: light) {
  @layer suna.themes {
    [data-theme-preference="system"]:not([data-theme]) {
${declarations("light")}
      color-scheme: light;
    }
  }
}
@media (prefers-reduced-motion: reduce) {
  @layer suna.themes {
    ${transitionSelectors} {
      transition-duration: var(--suna-primitive-motion-motion-duration-none-de-er);
    }
  }
}
@media (forced-colors: active) {
  @layer suna.themes {
    :where(:root, [data-theme], [data-suna-theme]) {
      forced-color-adjust: auto;
    }
  }
}
`;

await mkdir(outputDirectory, { recursive: true });
await mkdir(auditDirectory, { recursive: true });
await writeFile(resolve(outputDirectory, "theme.css"), themeCss);
await writeFile(resolve(outputDirectory, "layers.css"), `${layerOrder}\n`);
const compatibilityPath = resolve(auditDirectory, "canonical-token-compatibility.json");
const compatibilityReport = {
  schemaVersion: 1,
  sourcePackage: "@huzstudio/suna-tokens",
  sourceFiles: ["dist/tokens.light.css", "dist/tokens.dark.css", "dist/tokens.css"],
  modeCounts: { light: light.size, dark: dark.size, sharedBrand: shared.size },
  mappings: mappings.map(({ mode, path, source }) => ({
    mode,
    semanticPath: path,
    canonicalVariable: source,
    aliasVariable: `--suna-color-${path}`,
  })),
  sharedMappings: [...shared].map(([path, value]) => ({
    mode: "shared",
    semanticPath: `brand.${path}`,
    canonicalVariable: value.source,
    aliasVariable: `--suna-color-brand-${path}`,
  })),
  typographyMappings,
  radiusMappings,
};
await writeFile(
  compatibilityPath,
  await format(JSON.stringify(compatibilityReport), {
    ...(await resolveConfig(compatibilityPath)),
    filepath: compatibilityPath,
  }),
);

console.log(
  `Suna Themes CSS generated: ${light.size} Light + ${dark.size} Dark + ${shared.size} shared semantic color mappings.`,
);
