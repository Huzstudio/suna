import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { snapshot } from "./snapshot.mjs";

const here = new URL("./", import.meta.url);
const root = new URL("../../", here);
const read = (path) => readFile(new URL(path, root), "utf8");
const iconRoot = new URL("packages/suna-icons/", root);
const ui = new URL("packages/suna-ui/", root);
const requireThemes = createRequire(new URL("packages/suna-themes/package.json", root));
const requireIcons = createRequire(new URL("packages/suna-icons/package.json", root));
const { chromium } = requireThemes("@playwright/test");
const { build } = requireIcons("esbuild");
const manifest = JSON.parse(await read("packages/suna-ui/package.json"));
const registry = JSON.parse(await read("packages/suna-ui/registry/components.json"));
const entries = registry.components.filter((entry) => entry.implementation === "implemented");
const byId = new Map(entries.map((entry) => [entry.id, entry]));
const exports = Object.entries(manifest.exports).filter(([key, value]) => key !== "." && value?.types);
assert.deepEqual(exports.map(([key]) => key.slice(2)).sort(), [...byId.keys()].sort());

const declarations = new Map();
for (const name of await readdir(new URL("dist/", ui))) {
  if (name.endsWith(".d.ts")) declarations.set(name, await read(`packages/suna-ui/dist/${name}`));
}
const union = (source) => /^\s*"[^"]+"(?:\s*\|\s*"[^"]+")*\s*$/.test(source)
  ? [...source.matchAll(/"([^"]+)"/g)].map((match) => match[1])
  : [];
const aliases = new Map([...declarations.values()].flatMap((source) =>
  [...source.matchAll(/^(?:export )?(?:declare )?type (\w+) = ([^;\n]+);/gm)].map((match) => [match[1], match[2]])));
function literals(source, depth = 0) {
  if (!source || depth > 5) return [];
  const exclude = source.match(/^Exclude<(\w+), (.+)>$/);
  if (exclude) return literals(exclude[1], depth + 1).filter((value) => !union(exclude[2]).includes(value));
  return aliases.has(source) ? literals(aliases.get(source), depth + 1) : union(source);
}

const visualProps = new Set([
  "size", "variant", "intent", "tone", "color", "weight", "family", "align", "orientation",
  "density", "side", "placement", "status", "brand", "axis", "gap", "maxWidth", "appearance",
  "radius", "truncate", "emphasis", "justify", "wrap", "kind", "position", "format",
]);
const visualFlags = new Set([
  "disabled", "loading", "invalid", "readOnly", "indeterminate", "fullWidth", "compact",
  "defaultChecked", "defaultPressed", "defaultOpen", "defaultExpanded", "collapsed", "striped",
]);
const scenarios = Object.fromEntries(entries.map(({ id }) => {
  const source = declarations.get(`${id}.d.ts`);
  const rows = [{ label: "Default", props: {} }];
  const declaredProps = new Set();
  for (const [, prop, type] of source.matchAll(/^    (?:readonly )?(\w+)\??: ([^;\n]+);/gm)) {
    if (type === "never" || declaredProps.has(prop)) continue;
    declaredProps.add(prop);
    if (visualFlags.has(prop) && type === "boolean") rows.push({ label: prop, props: { [prop]: true } });
    if (visualProps.has(prop)) {
      for (const value of literals(type)) rows.push({ label: `${prop} · ${value}`, props: { [prop]: value } });
    }
  }
  return [id, rows];
}));

for (const id of ["button", "icon-button"]) {
  scenarios[id] = literals("ActionVariant").flatMap((variant) =>
    literals("ActionSize").flatMap((size) =>
      ["Default", "Hover", "Pressed", "Focus visible", "Disabled", "Loading"].map((state) => ({
        matrix: { Variant: variant, Size: size, State: state },
        props: { variant, size, disabled: state === "Disabled", loading: state === "Loading" },
        pseudo: { Hover: ["hover"], Pressed: ["hover", "active"], "Focus visible": ["focus", "focus-visible"] }[state],
      }))));
}
for (const id of ["dialog", "alert-dialog", "drawer", "command"]) {
  scenarios[id] = scenarios[id].filter(({ props }) => !props.defaultOpen);
  scenarios[id][0].label = "Open";
}
const interactions = {
  accordion: ["click", "button"], popover: ["click", "button"], tooltip: ["hover", "button"],
  "dropdown-menu": ["click", "button"], "context-menu": ["contextmenu", "button"],
  "hover-card": ["hover", "button"], combobox: ["click", "input"],
  "date-picker": ["click", "button"], "date-range-picker": ["click", "button"],
  "navigation-menu": ["click", "button"],
};
for (const [id, interaction] of Object.entries(interactions)) scenarios[id].push({ label: "Open", props: {}, interaction });

const controlIds = ["input", "textarea", "select", "checkbox", "radio", "switch", "number-input",
  "password-input", "search-input", "otp-input", "file-input", "currency-input", "currency-select", "combobox"];
for (const id of controlIds) {
  scenarios[id].push({ label: "Disabled", props: { disabled: true } });
  scenarios[id].push({ label: "Invalid", props: { "aria-invalid": true, ...(["checkbox", "radio", "switch", "select"].includes(id) ? { invalid: true } : {}) } });
  if (["input", "textarea", "select", "file-input"].includes(id)) {
    scenarios[id].push({ label: "Focus visible", props: {}, pseudo: ["focus", "focus-visible"] });
  }
}
for (const id of ["checkbox", "radio", "switch"]) scenarios[id].push({ label: "Checked", props: { defaultChecked: true } });
for (const value of literals("InputSize")) scenarios["password-input"].push({ label: `size · ${value}`, props: { size: value } });
scenarios.input.push({ label: "PhoneInput", fixture: "PhoneInput" }, { label: "TimePicker", fixture: "TimePicker" });
scenarios.select.push({ label: "MultiSelect", fixture: "MultiSelect" });
scenarios["file-input"].push({ label: "FileDropzone", fixture: "FileDropzone", target: "file-dropzone" });
scenarios.progress.push({ label: "Indeterminate", props: { value: undefined } });
scenarios.input.push({ label: "Placeholder", props: { placeholder: "Search" } });
scenarios.textarea.push({ label: "Placeholder", props: { placeholder: "Write a description" } });

const client = await build({
  stdin: {
    resolveDir: fileURLToPath(new URL("test/", ui)),
    contents: `
      import { createElement as h, cloneElement } from "react";
      import { createRoot } from "react-dom/client";
      import { flushSync } from "react-dom";
      import { ThemeProvider } from "@huzstudio/suna-themes/react";
      import { cases } from "./static-cases.mjs";
      import { interactiveCases } from "./interactive.browser.mjs";
      import { Button, IconButton, Separator, Text, PhoneInput, TimePicker, MultiSelect, FileDropzone } from "../dist/index.js";
      import { SettingsIcon } from "../../suna-icons/dist/generated/icons/settings.js";
      const examples = {
        ...Object.fromEntries(cases), ...interactiveCases,
        button: h(Button, null, "Continue"),
        "icon-button": h(IconButton, { "aria-label": "Settings", icon: h(SettingsIcon) }),
        separator: h(Separator, { decorative: true }),
        text: h(Text, null, "Account details"),
      };
      const formExamples = {
        PhoneInput: h(PhoneInput, { defaultValue: "+90 555 010 00 00", fullWidth: true }),
        TimePicker: h(TimePicker, { defaultValue: "09:15", fullWidth: true }),
        MultiSelect: h(MultiSelect, {
          options: ["Design","Engineering","Finance","Marketing"].map(label => ({label,value:label})),
          defaultValue: ["Design","Finance"],
        }),
        FileDropzone: h(FileDropzone, { label: "Choose or drop a file below" }),
      };
      const root = createRoot(document.querySelector("main"));
      globalThis.fixtureIds = Object.keys(examples);
      globalThis.showCase = (id, theme, props, key, fixture) => flushSync(() => root.render(
        h(ThemeProvider, { forcedTheme: theme, key }, fixture ? formExamples[fixture] : cloneElement(examples[id], props))
      ));
    `,
  },
  bundle: true, write: false, format: "iife", define: { "process.env.NODE_ENV": '"production"' },
});

const themePath = "packages/suna-themes/dist/";
const fontCss = await Promise.all(["sans", "mono"].map(async (name) => {
  const css = await read(`${themePath}styles/fonts-${name}.css`);
  const match = css.match(/\.\.\/assets\/fonts\/[^")]+/);
  const font = await readFile(new URL(`${themePath}${match[0].slice(3)}`, root));
  return css.replace(match[0], `data:font/woff2;base64,${font.toString("base64")}`);
}));
const css = (await Promise.all([
  "packages/suna-tokens/dist/tokens.css",
  `${themePath}styles/theme.css`,
  "packages/suna-ui/dist/styles.css",
].map(read))).concat(fontCss).join("\n");

const browser = await chromium.launch();
const catalog = [];
const warnings = [];
let colorTokens = [];
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 780 }, reducedMotion: "reduce" });
  page.on("pageerror", (error) => warnings.push(error.message));
  await page.setContent(`<!doctype html><style>${css}
    body { margin: 0; }
    main { width: 416px; margin: 150px 96px; }
    main > [data-theme] { min-width: 0; }
    *, *::before, *::after { animation-play-state: paused !important; transition: none !important; }
  </style><main></main>`);
  await page.addScriptTag({ content: client.outputFiles[0].text });
  assert.deepEqual((await page.evaluate(() => globalThis.fixtureIds)).sort(), [...byId.keys()].sort());
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");
  const make = async (id, row, theme, key) => {
    await page.mouse.move(0, 0);
    await page.evaluate(({ id, props, theme, key, fixture }) => {
      document.documentElement.dataset.theme = theme;
      document.documentElement.dataset.sunaTheme = theme;
      globalThis.showCase(id, theme, props, key, fixture);
      return document.fonts.ready.then(() => undefined);
    }, { id, props: row.props, theme, key, fixture: row.fixture });
    const selector = `[data-suna-component="${row.target ?? id}"]`;
    if (row.interaction) {
      const [action, target] = row.interaction;
      const locator = page.locator(`main ${target}`).first();
      if (!(await locator.count())) throw new Error(`Missing ${target} trigger`);
      if (action === "hover") await locator.hover({ timeout: 1600 });
      else await locator.click({ timeout: 1600, button: action === "contextmenu" ? "right" : "left" });
      await page.waitForTimeout(850);
    }
    if (row.pseudo) {
      const { root: documentNode } = await cdp.send("DOM.getDocument");
      const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: documentNode.nodeId, selector });
      await cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: row.pseudo });
    }
    const art = await page.evaluate(snapshot, { id, selector, includeTrigger: !!row.interaction });
    if (!art) throw new Error("No rendered layers");
    return art;
  };
  for (const entry of entries) {
    const variants = [];
    const seen = new Set();
    for (const [index, row] of scenarios[entry.id].entries()) {
      const pair = [];
      for (const theme of ["light", "dark"]) {
        try {
          pair.push(await make(entry.id, row, theme, `${entry.id}-${index}-${theme}`));
        } catch (error) {
          if (index === 0) throw new Error(`${entry.id}/${theme}: ${error.message}`, { cause: error });
          warnings.push(`${entry.id}/${row.label}/${theme}: ${error.message}`);
          break;
        }
      }
      if (pair.length !== 2) continue;
      const signature = JSON.stringify(pair);
      if (!row.matrix && seen.has(signature)) continue;
      seen.add(signature);
      for (const [index, Theme] of ["Light", "Dark"].entries()) {
        const values = row.matrix ? { ...row.matrix, Theme } : { Example: row.label, Theme };
        variants.push([Object.entries(values).map(([prop, value]) => `${prop}=${value}`).join(", "), pair[index]]);
      }
    }
    catalog.push({ id: entry.id, name: entry.name, category: entry.category,
      description: [entry.documentation.summary, entry.documentation.usage,
        `${manifest.name}/${entry.id}`].filter(Boolean).join("\n\n"), variants });
    console.log(`${entry.name}: ${variants.length}`);
  }
  const { variables } = JSON.parse(await read("packages/suna-tokens/dist/tokens.figma.json"));
  const valid = variables.filter(({ collection, type }) => ["primitive", "semantic"].includes(collection) && type === "color");
  const names = new Set(valid.map(({ name }) => name));
  colorTokens = valid.flatMap(({ name, value, alias }) => {
    const path = name.replaceAll(".", "/");
    if (typeof value === "string" && names.has(alias)) return [[path, alias.replaceAll(".", "/")]];
    if (value?.colorSpace === "srgb") return [[path, [...value.components, value.alpha ?? 1]]];
    return [];
  });
} finally {
  await browser.close();
}

const commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
const revision = commit + "-" + createHash("sha256").update(JSON.stringify([catalog, colorTokens])).digest("hex").slice(0, 12);
const count = catalog.reduce((n, entry) => n + entry.variants.length, 0);
const iconComponents = await import(new URL("dist/index.js", iconRoot));
const iconRequire = createRequire(new URL("package.json", iconRoot));
const { createElement } = iconRequire("react");
const { renderToStaticMarkup } = iconRequire("react-dom/server");
const icons = Object.entries(iconComponents).filter(([name]) => name.endsWith("Icon")).map(([name, Icon]) =>
  [name, ["outline", "filled", "sharp"].map((variant) => renderToStaticMarkup(createElement(Icon, { variant, size: 24 }))
    .replaceAll("currentColor", "#171717"))]);
const mapping = JSON.parse(await read("packages/suna-icons/providers/mapping.json"));
assert.equal(icons.length, Object.keys(mapping).length);
const payload = gzipSync(JSON.stringify({ version: manifest.version, revision, count, catalog, colorTokens, icons })).toString("base64");
const output = new URL("dist/", here);
await mkdir(output, { recursive: true });
const uiHtml = (await readFile(new URL("ui.html", here), "utf8"))
  .replace("%%PAYLOAD%%", payload)
  .replace("%%SUMMARY%%", `${catalog.length} UI bileşeni · ${count} görünüm · ${icons.length} ikon ailesi`);
await Promise.all([
  writeFile(new URL("ui.html", output), uiHtml),
  writeFile(new URL("code.ts", output), await readFile(new URL("code.ts", here))),
  writeFile(new URL("coverage.json", output), JSON.stringify({
    version: manifest.version, revision, count, colorVariables: colorTokens.length, iconFamilies: icons.length, iconVariants: icons.length * 3,
    components: catalog.map(({ name, variants }) => ({ name, variants: variants.map(([label]) => label) })),
    warnings: [...new Set(warnings)],
  }, null, 2) + "\n"),
]);
console.log(`${catalog.length} components, ${count} variants, ${colorTokens.length} colors, ${payload.length} encoded bytes`);
console.log([...new Set(warnings)].join("\n"));
