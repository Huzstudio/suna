#!/usr/bin/env node
import { realpathSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { defineTheme } from "../dist/customization/define-theme.js";
import { colorTokens } from "@huzstudio/suna-tokens/color";
import { typographyTokens } from "@huzstudio/suna-tokens/typography";

function usage() {
  console.error("Usage: suna-theme-compile --input <theme-module.mjs> --output <theme.css>");
  process.exitCode = 2;
}

function variableFromColorPath(path) {
  const segments = path.split(".");
  if (segments[0] !== "semantic" || segments[1] !== "color")
    throw new TypeError(`Invalid color path '${path}'.`);
  if (segments[2] === "brand") return `--suna-color-brand-${segments.slice(3).join("-")}`;
  if (segments[2] !== "light" && segments[2] !== "dark")
    throw new TypeError(`Invalid color mode in '${path}'.`);
  return `--suna-color-${segments.slice(3).join("-")}`;
}

function variableFromRadiusPath(path) {
  const canonicalPath = path.slice("radius.".length);
  if (!canonicalPath.startsWith("primitive.radius."))
    throw new TypeError(`Invalid radius path '${path}'.`);
  return `--suna-theme-${canonicalPath.slice("primitive.".length).replaceAll(".", "-")}`;
}

function variableFromTypographyPath(path) {
  const canonicalPath = path.slice("typography.".length);
  if (!canonicalPath.startsWith("semantic.typography."))
    throw new TypeError(`Invalid typography path '${path}'.`);
  return `--suna-theme-typography-${canonicalPath.slice("semantic.typography.".length).replaceAll(".", "-")}`;
}

function quoteFamily(value) {
  return value
    .split(",")
    .map((family) => {
      const trimmed = family.trim();
      if (!trimmed || /[;{}]/.test(trimmed))
        throw new TypeError("Invalid typography family override.");
      if (
        /^(?:sans-serif|serif|monospace|system-ui|ui-sans-serif|ui-serif|ui-monospace|cursive|fantasy)$/i.test(
          trimmed,
        )
      )
        return trimmed;
      return `"${trimmed.replaceAll('"', '\\"')}"`;
    })
    .join(", ");
}

function cssEscape(value) {
  return value.replaceAll("\\", "\\5c ").replaceAll('"', "\\22 ").replaceAll("\n", "\\a ");
}

async function canonicalTypographyShorthands() {
  const cssUrl = import.meta.resolve("@huzstudio/suna-tokens/tokens.css");
  const css = await readFile(fileURLToPath(cssUrl), "utf8");
  const values = new Map();
  for (const match of css.matchAll(/^\s*(--suna-semantic-typography-[a-z0-9-]+):\s*(.+);\s*$/gim))
    values.set(match[1], match[2].trim());
  return values;
}

async function canonicalAccessibilityReport() {
  const reportUrl = import.meta.resolve("@huzstudio/suna-tokens/accessibility-report.json");
  return JSON.parse(await readFile(fileURLToPath(reportUrl), "utf8"));
}

function validateContrast(definition, accessibilityReport) {
  const effective = new Map();
  const defaults = new Map(Object.entries(colorTokens));
  const apply = (mode) => {
    const colors = new Map(defaults);
    for (const [path, value] of Object.entries(definition.overrides.shared ?? {})) {
      if (path.startsWith("semantic.color.")) colors.set(path, value);
    }
    for (const [path, value] of Object.entries(definition.overrides[mode] ?? {})) {
      if (path.startsWith("semantic.color.")) colors.set(path, value);
    }
    effective.set(mode, colors);
  };
  apply("light");
  apply("dark");

  function rgba(value, path) {
    const hex = typeof value === "string" ? value : value?.hex;
    if (typeof hex !== "string" || !/^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(hex)) {
      throw new TypeError(`Contrast validation requires a supported hex color at '${path}'.`);
    }
    const short = hex.length === 4 || hex.length === 5;
    const digits = short ? [...hex.slice(1)].map((digit) => digit + digit).join("") : hex.slice(1);
    return {
      channels: [0, 2, 4].map((index) => Number.parseInt(digits.slice(index, index + 2), 16) / 255),
      alpha: digits.length === 8 ? Number.parseInt(digits.slice(6, 8), 16) / 255 : 1,
    };
  }
  function composite(foreground, background) {
    return foreground.channels.map(
      (channel, index) =>
        channel * foreground.alpha + background.channels[index] * (1 - foreground.alpha),
    );
  }
  function opaqueBackground(value, path) {
    const color = rgba(value, path);
    if (color.alpha !== 1)
      throw new TypeError(`Contrast validation requires an opaque background at '${path}'.`);
    return color.channels;
  }
  function luminance(rgb) {
    const linear = rgb.map((channel) =>
      channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
    );
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  }
  function contrast(left, right) {
    const values = [luminance(left), luminance(right)].sort((a, b) => b - a);
    return (values[0] + 0.05) / (values[1] + 0.05);
  }

  const changed = new Set(
    Object.entries(definition.overrides).flatMap(([, entries]) =>
      Object.keys(entries ?? {}).filter((path) => path.startsWith("semantic.color.")),
    ),
  );
  for (const mode of ["light", "dark"]) {
    const colors = effective.get(mode);
    for (const check of accessibilityReport.checks) {
      const affected = changed.has(check.foreground) || changed.has(check.background);
      if (!affected || !check.foreground.startsWith(`semantic.color.${mode}.`)) continue;
      if (check.status === "below-threshold" && !check.foreground.endsWith(".border.interactive"))
        continue;
      const foreground = rgba(colors.get(check.foreground), check.foreground);
      const background = opaqueBackground(colors.get(check.background), check.background);
      const ratio = contrast(composite(foreground, { channels: background }), background);
      if (ratio < check.threshold) {
        throw new TypeError(
          `Theme '${definition.id}' has ${ratio.toFixed(2)}:1 contrast for ${check.label}; ${check.threshold}:1 is required.`,
        );
      }
    }

    for (const foregroundPath of [
      `semantic.color.${mode}.foreground.on-brand`,
      "semantic.color.brand.foreground",
    ]) {
      for (const backgroundPath of [
        "semantic.color.brand.primary",
        "semantic.color.brand.hover",
        "semantic.color.brand.pressed",
      ]) {
        const background = opaqueBackground(colors.get(backgroundPath), backgroundPath);
        const ratio = contrast(
          composite(rgba(colors.get(foregroundPath), foregroundPath), { channels: background }),
          background,
        );
        if (ratio < 4.5)
          throw new TypeError(
            `Theme '${definition.id}' has ${ratio.toFixed(2)}:1 brand text contrast for ${mode} ${foregroundPath} on ${backgroundPath}; 4.5:1 is required.`,
          );
      }
    }

    for (const backgroundPath of ["background.default", "background.canvas", "surface.default"]) {
      const foregroundPath = `semantic.color.${mode}.border.interactive`;
      const foreground = rgba(colors.get(foregroundPath), foregroundPath);
      const background = opaqueBackground(
        colors.get(`semantic.color.${mode}.${backgroundPath}`),
        backgroundPath,
      );
      const ratio = contrast(composite(foreground, { channels: background }), background);
      if (ratio < 3)
        throw new TypeError(
          `Theme '${definition.id}' has ${ratio.toFixed(2)}:1 essential boundary contrast for ${mode} ${foregroundPath} on ${backgroundPath}; 3:1 is required.`,
        );
    }
  }
}

function modeCss(definition, mode, typographyDefaults) {
  const entries = { ...(definition.overrides.shared ?? {}), ...(definition.overrides[mode] ?? {}) };
  const declarations = new Map();
  const typographyGroups = new Map();
  for (const [path, value] of Object.entries(entries)) {
    if (path.startsWith("semantic.color.")) {
      if (!path.startsWith(`semantic.color.${mode}.`) && !path.startsWith("semantic.color.brand."))
        continue;
      declarations.set(variableFromColorPath(path), value);
    } else if (path.startsWith("radius.")) {
      declarations.set(variableFromRadiusPath(path), value);
    } else if (path.startsWith("typography.")) {
      const suffix = path.slice("typography.".length);
      const separator = suffix.lastIndexOf(".");
      const typographyPath = suffix.slice(0, separator);
      const field = suffix.slice(separator + 1);
      const group = typographyGroups.get(typographyPath) ?? {};
      group[field] = value;
      typographyGroups.set(typographyPath, group);
    }
  }

  for (const [path, overrides] of typographyGroups) {
    const variable = variableFromTypographyPath(`typography.${path}`);
    const canonicalVariable = `--suna-${path.replaceAll(".", "-")}`;
    const canonical = typographyDefaults.get(canonicalVariable);
    if (!canonical) throw new TypeError(`Missing generated canonical typography value '${path}'.`);
    const match = canonical.match(/^(\d+)\s+([^\s/]+)\/([^\s]+)\s+(.+)$/);
    const token = typographyTokens[path];
    if (!match || !token) throw new TypeError(`Cannot parse generated typography token '${path}'.`);
    const weight = overrides.fontWeight ?? Number(match[1]);
    const size = overrides.fontSize ?? match[2];
    const lineHeight = overrides.lineHeight ?? match[3];
    const family = overrides.fontFamily ? quoteFamily(overrides.fontFamily) : match[4];
    declarations.set(variable, `${weight} ${size}/${lineHeight} ${family}`);
    const canonicalLetterSpacing = `${token.letterSpacing.value}${token.letterSpacing.unit}`;
    declarations.set(
      `${variable}-letter-spacing`,
      overrides.letterSpacing ?? canonicalLetterSpacing,
    );
  }

  return [...declarations]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([name, value]) => `    ${name}: ${value};`);
}

export async function compileThemeCss(definitions) {
  const values = (Array.isArray(definitions) ? definitions : [definitions]).map((definition) =>
    defineTheme(definition),
  );
  if (values.length === 0) throw new TypeError("At least one theme definition is required.");
  const ids = new Set();
  const accessibilityReport = await canonicalAccessibilityReport();
  for (const definition of values) {
    if (ids.has(definition.id))
      throw new TypeError(`Duplicate theme identifier '${definition.id}'.`);
    ids.add(definition.id);
    validateContrast(definition, accessibilityReport);
  }
  const typographyDefaults = await canonicalTypographyShorthands();
  const output = ["@layer suna.overrides {"];
  for (const definition of values.sort((left, right) => left.id.localeCompare(right.id))) {
    const selector = `[data-brand="${cssEscape(definition.id)}"]`;
    const shared = modeCss(
      { overrides: { shared: definition.overrides.shared } },
      "light",
      typographyDefaults,
    );
    if (shared.length > 0) {
      output.push(`  :where(${selector}) {`, ...shared, "  }");
    }
    for (const mode of ["light", "dark"]) {
      const declarations = modeCss(
        { overrides: { [mode]: definition.overrides[mode] } },
        mode,
        typographyDefaults,
      );
      if (declarations.length === 0) continue;
      output.push(`  :where(${selector}[data-theme="${mode}"]) {`, ...declarations, "  }");
      output.push(
        `  :where(${selector}[data-theme-preference="${mode}"]:not([data-theme])) {`,
        ...declarations,
        "  }",
      );
      const system = mode === "light" ? "light" : "dark";
      output.push(
        `  @media (prefers-color-scheme: ${system}) {`,
        `    :where(${selector}[data-theme-preference="system"]:not([data-theme])) {`,
        ...declarations.map((line) => `  ${line}`),
        "    }",
        "  }",
      );
    }
  }
  output.push("}");
  return `${output.join("\n")}\n`;
}

const isCommandLineEntry =
  process.argv[1] &&
  realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url));
if (isCommandLineEntry) {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    usage();
  } else {
    const options = new Map();
    for (let index = 0; index < args.length; index += 2) {
      if (!args[index]?.startsWith("--") || !args[index + 1])
        throw new TypeError("Theme compiler arguments must be named values.");
      options.set(args[index].slice(2), args[index + 1]);
    }
    const input = options.get("input");
    const output = options.get("output");
    if (!input || !output || options.size !== 2) {
      usage();
    } else {
      const inputPath = resolve(input);
      const themeModule = await import(pathToFileURL(inputPath).href);
      const definitions = themeModule.default ?? themeModule.themes ?? themeModule.theme;
      const css = await compileThemeCss(definitions);
      const outputPath = resolve(output);
      await writeFile(outputPath, css);
      console.log(
        `Generated ${outputPath} from ${dirname(inputPath)} using canonical Suna tokens.`,
      );
    }
  }
}
