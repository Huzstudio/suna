#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { project } from "./project.mjs";

const read = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8"));

const version = read("../package.json").version;
const help = `Suna ${version}

  suna init [--theme system|light|dark] [--color blue|purple|teal]
  suna add button login dashboard
  suna list [ui|blocks]

Use ui:sidebar or block:sidebar for names shared by a component and a block.
Options: --cwd <directory>  --dry-run  --no-install  --help  --version`;

function resolveItem(input, catalog) {
  const match = /^(?:(ui|block):)?([a-z0-9-]+)$/.exec(input);
  if (!match) throw Error("Invalid item: " + input);
  const [, kind, id] = match;
  const ui = kind !== "block" && Object.hasOwn(catalog.ui, id);
  const block = kind !== "ui" && Object.hasOwn(catalog.blocks, id);
  if (ui && block) throw Error("Choose ui:" + id + " or block:" + id + ".");
  if (!ui && !block) throw Error("Unknown item: " + input + ". Run suna list.");
  return { id, block, item: block ? catalog.blocks[id] : catalog.ui[id] };
}

function brand(color) {
  const shades = color === "teal" ? [700, 800, 900] : [600, 700, 800];
  const rules = ["primary", "hover", "pressed"].map(
    (key, i) =>
      "  --suna-color-brand-" +
      key +
      ": var(--suna-primitive-color-" +
      color +
      "-" +
      shades[i] +
      ");",
  );
  return ":root {\n" + rules.join("\n") + "\n}\n";
}

function setTheme(text, theme) {
  const roots = [...text.matchAll(/<html(?=[\s>])[^>]*>/gi)];
  if (roots.length !== 1)
    throw Error("Expected one static HTML root. Omit --theme to preserve the document.");
  const tag = roots[0][0];
  const attribute = theme === "system" ? "data-theme-preference" : "data-theme";
  const existing = tag.match(/\s(data-theme(?:-preference)?)\s*=\s*(["'])(.*?)\2/i);
  if (existing?.[1] === attribute && existing[3] === theme) return text;
  if (/\sdata-theme(?:-preference)?\s*=/.test(tag))
    throw Error("A theme is already configured. Keep it and omit --theme.");
  return text.replace(
    tag,
    () => tag.slice(0, 5) + " " + attribute + '="' + theme + '"' + tag.slice(5),
  );
}

function addImports(source, files) {
  const included = new Set(
    [...source.matchAll(/^\s*import\s*["']([^"'\n]+)["']/gm)].map((match) => match[1]),
  );
  if (included.has("@huzstudio/suna-themes/css")) included.add("@huzstudio/suna-themes/theme.css");
  const imports = files.filter((file) => !included.has(file));
  if (!imports.length) return source;
  const eol = source.includes("\r\n") ? "\r\n" : "\n";
  // Leave directive prologues and leading comments in place.
  let index = source.match(
    /^(?:\s+|\/\/[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/|["']use (?:client|server|strict)["'];?)*/,
  )[0].length;
  const existing = source
    .slice(index)
    .match(/^(?:import\s+["']@huzstudio\/suna-[^"'\n]+\.css["'];?[ \t]*\r?\n)*/)[0];
  index += existing.length;
  const head = source.slice(0, index);
  return (
    head +
    (head && !head.endsWith("\n") ? eol : "") +
    imports.map((file) => 'import "' + file + '";').join(eol) +
    eol +
    source.slice(index)
  );
}

function main() {
  const {
    values: options,
    positionals: [cmd, ...names],
  } = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
      cwd: { type: "string" },
      theme: { type: "string" },
      color: { type: "string" },
      "no-install": { type: "boolean" },
      "dry-run": { type: "boolean" },
    },
  });
  if (options.version) return console.log(version);
  if (options.help || !cmd) return console.log(help);
  const catalog = read("../dist/catalog.json");
  if (cmd === "list") {
    if (names.length > 1 || (names.length && !["ui", "blocks"].includes(names[0])))
      throw Error("Use suna list [ui|blocks].");
    for (const key of ["ui", "blocks"])
      if (!names.length || names[0] === key) {
        const ids = Object.keys(catalog[key]).sort();
        console.log(key + " (" + ids.length + ")\n" + ids.join("  "));
      }
    return;
  }
  if (
    !["init", "add"].includes(cmd) ||
    (cmd === "init" && names.length) ||
    (cmd === "add" && !names.length)
  )
    throw Error(help);
  if (options.theme !== undefined && !["light", "dark", "system"].includes(options.theme))
    throw Error("Choose light, dark or system.");
  if (options.color !== undefined && !["blue", "purple", "teal"].includes(options.color))
    throw Error("Choose blue, purple or teal.");
  const items = [...new Set(names)].map((name) => resolveItem(name, catalog));
  const app = project(resolve(options.cwd ?? "."));
  const packages = new Set(["tokens", "themes", "ui"]);
  const styles = [
    "@huzstudio/suna-tokens/tokens.css",
    "@huzstudio/suna-themes/theme.css",
    "@huzstudio/suna-ui/styles.css",
  ];
  const messages = [];
  for (const { id, item, block } of items) {
    const dir = app.folder + (block ? "/blocks/" : "/ui/");
    if (block) {
      for (const pkg of item.packages) packages.add(pkg);
      const source = app.typed ? item.tsx : item.jsx;
      app.plan(
        dir + id + (app.typed ? ".tsx" : ".jsx"),
        source.replace('import "./blocks.css";\n', ""),
      );
    } else {
      app.plan(
        dir + id + (app.typed ? ".ts" : ".js"),
        'export * from "@huzstudio/suna-ui/' + item.entry + '";\n',
      );
    }
    messages.push(
      "import " +
        (block ? item.name : "{ " + item.name + " }") +
        ' from "' +
        app.specifier(dir + id) +
        '";',
    );
  }
  let source = app.read(app.entry);
  if (packages.has("charts")) styles.push("@huzstudio/suna-charts/styles.css");
  if (items.some((item) => item.block)) {
    const css = app.folder + "/blocks/blocks.css";
    app.plan(css, catalog.css);
    styles.push(app.specifier(css));
  }
  if (options.color) {
    const file = app.folder + "/brand.css";
    app.plan(file, brand(options.color));
    styles.push(app.specifier(file));
  }
  if (options.theme) {
    if (!app.html) throw Error("Set the theme on your document root manually and omit --theme.");
    const original = app.html === app.entry ? source : app.read(app.html);
    const next = setTheme(original, options.theme);
    if (app.html === app.entry) source = next;
    else app.plan(app.html, next, true);
  }
  app.plan(app.entry, addImports(source, styles), true);
  app.apply(packages, catalog.version, options);
  if (messages.length)
    console.log("Imports relative to " + app.entry + ":\n" + messages.join("\n"));
}
try {
  main();
} catch (error) {
  console.error("Suna: " + error.message);
  process.exitCode = 1;
}
