import { wasExecuted } from "./coverage-ranges.mjs";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { brotliCompressSync, gzipSync } from "node:zlib";
import { readRegistry, registeredCssClosure } from "../scripts/registry.mjs";

const pkg = new URL("../", import.meta.url);
const requireIcons = createRequire(new URL("../../suna-icons/package.json", import.meta.url));
const { build, transform, version } = requireIcons("esbuild");

const packageResolve = createRequire(pkg).resolve;
const minifiedBytes = async (specifier) => {
  const raw = await readFile(packageResolve(specifier), "utf8");
  const { code } = await transform(raw, { loader: "css", minify: true, target: "es2022" });
  return {
    raw: Buffer.byteLength(raw),
    minified: Buffer.byteLength(code),
    gzip: gzipSync(code, { level: 9 }).length,
    brotli: brotliCompressSync(code).length,
  };
};

const measures = {};
const registry = readRegistry();
const bundleCases = {
  root: 'export { Button, IconButton, Text, Separator } from "@huzstudio/suna-ui";',
  rootTextSeparator: 'export { Text, Separator } from "@huzstudio/suna-ui";',
  button: 'export { Button } from "@huzstudio/suna-ui/button";',
  iconButton: 'export { IconButton } from "@huzstudio/suna-ui/icon-button";',
  text: 'export { Text } from "@huzstudio/suna-ui/text";',
  separator: 'export { Separator } from "@huzstudio/suna-ui/separator";',
  combined:
    'export { Text } from "@huzstudio/suna-ui/text"; export { Separator } from "@huzstudio/suna-ui/separator";',
};
for (const [name, contents] of Object.entries(bundleCases)) {
  const result = await build({
    absWorkingDir: fileURLToPath(pkg),
    bundle: true,
    write: false,
    metafile: true,
    format: "esm",
    minify: true,
    target: "es2022",
    external: ["react", "react-dom", "react/jsx-runtime"],
    stdin: { loader: "ts", resolveDir: fileURLToPath(pkg), contents },
  });
  const unminified = await build({
    absWorkingDir: fileURLToPath(pkg),
    bundle: true,
    write: false,
    format: "esm",
    minify: false,
    target: "es2022",
    external: ["react", "react-dom", "react/jsx-runtime"],
    stdin: { loader: "ts", resolveDir: fileURLToPath(pkg), contents },
  });
  const output = result.outputFiles[0].contents;
  const resolvedInputs = Object.keys(result.metafile.inputs);
  const emittedInputs = Object.entries(Object.values(result.metafile.outputs)[0].inputs)
    .filter(([, metadata]) => metadata.bytesInOutput > 0)
    .map(([path]) => path);
  assert(!resolvedInputs.some((path) => path.includes("node_modules")));
  if (name === "text") {
    assert(emittedInputs.some((path) => path.endsWith("dist/text.js")));
    assert(!emittedInputs.some((path) => /dist\/(?:button|icon-button|separator)\.js$/.test(path)));
  }
  if (name === "separator") {
    assert(emittedInputs.some((path) => path.endsWith("dist/separator.js")));
    assert(!emittedInputs.some((path) => /dist\/(?:button|icon-button|text)\.js$/.test(path)));
  }
  if (name === "rootTextSeparator" || name === "combined") {
    assert(emittedInputs.some((path) => path.endsWith("dist/text.js")));
    assert(emittedInputs.some((path) => path.endsWith("dist/separator.js")));
    assert(!emittedInputs.some((path) => /dist\/(?:button|icon-button)\.js$/.test(path)));
  }
  measures[name] = {
    raw: unminified.outputFiles[0].contents.length,
    minified: output.length,
    gzip: gzipSync(output, { level: 9 }).length,
    brotli: brotliCompressSync(output).length,
    resolvedInputs,
    emittedInputs,
  };
  assert(measures[name].gzip <= (name === "text" || name === "separator" ? 1024 : 3 * 1024));
}
for (const [name, entry, typeName] of [
  ["root", "@huzstudio/suna-ui", "TextProps"],
  ["text", "@huzstudio/suna-ui/text", "TextProps"],
  ["separator", "@huzstudio/suna-ui/separator", "SeparatorProps"],
]) {
  const typeOnly = await build({
    absWorkingDir: fileURLToPath(pkg),
    bundle: true,
    write: false,
    format: "esm",
    minify: true,
    target: "es2022",
    external: ["react", "react-dom", "react/jsx-runtime"],
    stdin: {
      loader: "ts",
      resolveDir: fileURLToPath(pkg),
      contents: `import type { ${typeName} } from "${entry}"; export type Props = ${typeName};`,
    },
  });
  assert.equal(typeOnly.outputFiles[0].contents.length, 0);
  measures[`${name} type-only`] = { minified: 0, gzip: 0, brotli: 0 };
}
const requireThemes = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const shared = await build({
  bundle: true,
  minify: true,
  write: false,
  metafile: true,
  format: "esm",
  target: "es2022",
  define: { "process.env.NODE_ENV": '"production"' },
  stdin: {
    resolveDir: fileURLToPath(new URL("../../suna-themes/", import.meta.url)),
    contents:
      'export { createElement } from "react"; export { jsx } from "react/jsx-runtime"; export { createRoot } from "react-dom/client";',
  },
});
assert.equal(requireThemes("react").version, "19.3.1");
const runtime = shared.outputFiles[0].contents;
const resolveThemes = requireThemes.resolve;
const foundationCSS = {};
for (const specifier of [
  "@huzstudio/suna-tokens/tokens.css",
  "@huzstudio/suna-themes/css",
  "@huzstudio/suna-themes/css/fonts",
]) {
  const raw = await readFile(resolveThemes(specifier), "utf8");
  const { code } = await transform(raw, { loader: "css", minify: true, target: "es2022" });
  foundationCSS[specifier] = {
    minified: Buffer.byteLength(code),
    gzip: gzipSync(code, { level: 9 }).length,
  };
}
const fonts = Object.fromEntries(
  await Promise.all(
    ["mono", "sans"].map(async (name) => {
      const cssPath = resolveThemes(`@huzstudio/suna-themes/css/fonts/${name}`);
      const fontPath = (await readFile(cssPath, "utf8")).match(/url\("([^"]+)"\)/)[1];
      return [name, (await readFile(new URL(fontPath, pathToFileURL(cssPath)))).length];
    }),
  ),
);

const candidateComponents = registry.components.filter(
  ({ implementation, id }) =>
    implementation === "implemented" &&
    !["button", "icon-button", "text", "separator"].includes(id),
);
const layerPrelude = await readFile(
  requireThemes.resolve("@huzstudio/suna-themes/css/layers"),
  "utf8",
);
const candidateBundles = {};
for (const { id, acceptance } of candidateComponents) {
  const entry = `${acceptance === "accepted" ? "dist" : ".candidate-dist"}/${id}.js`;
  const [minified, readable] = await Promise.all(
    [true, false].map((minify) =>
      build({
        absWorkingDir: fileURLToPath(pkg),
        bundle: true,
        write: false,
        format: "esm",
        minify,
        target: "es2022",
        external: ["react", "react-dom", "react/jsx-runtime"],
        entryPoints: [entry],
      }),
    ),
  );
  const javascript = minified.outputFiles[0].contents;
  const cssSource = [
    layerPrelude,
    ...(await Promise.all(
      registeredCssClosure(registry, id).map((path) => readFile(new URL(path, pkg), "utf8")),
    )),
  ].join("");
  const { code: css } = await transform(cssSource, {
    loader: "css",
    minify: true,
    target: "es2022",
  });
  candidateBundles[id] = {
    javascript: {
      rawBundle: readable.outputFiles[0].contents.length,
      minified: javascript.length,
      gzip: gzipSync(javascript, { level: 9 }).length,
      brotli: brotliCompressSync(javascript).length,
    },
    css: {
      raw: Buffer.byteLength(cssSource),
      minified: Buffer.byteLength(css),
      gzip: gzipSync(css, { level: 9 }).length,
      brotli: brotliCompressSync(css).length,
    },
  };
}

let statements;
if (process.argv[2]) {
  const requireUI = createRequire(pkg);
  const espree = createRequire(requireUI.resolve("eslint"))("espree");
  const dir = process.argv[2];
  const files = await Promise.all(
    (await readdir(dir))
      .filter((name) => name.endsWith(".json"))
      .map(async (name) => JSON.parse(await readFile(`${dir}/${name}`, "utf8"))),
  );
  statements = {};
  const statementFiles = [
    ...(await readdir(new URL("dist/", pkg), { recursive: true }))
      .filter((name) => name.endsWith(".js"))
      .map((name) => `dist/${name}`),
    ...[
      ...candidateComponents.filter((c) => c.acceptance !== "accepted"),
      ...registry.primitives.filter(
        (cap) =>
          cap.lifecycle.implementation === "implemented" && cap.lifecycle.acceptance !== "accepted",
      ),
    ].flatMap((item) =>
      item.sourceFiles.map((source) =>
        source.replace(/^src\//u, ".candidate-dist/").replace(/\.tsx?$/u, ".js"),
      ),
    ),
  ];
  for (const path of statementFiles) {
    const name = path;
    const url = new URL(path, pkg);
    const source = await readFile(url, "utf8");
    const ast = espree.parse(source, {
      ecmaVersion: "latest",
      sourceType: "module",
      range: true,
    });
    const sessions = files.flatMap(({ result }) =>
      result
        .filter((s) => s.url === url.href)
        .map(({ functions }) => functions.flatMap(({ ranges }) => ranges)),
    );
    const missing = [];
    const covered = [];
    const kinds = new Set([
      "ImportDeclaration",
      "ExportNamedDeclaration",
      "FunctionDeclaration",
      "VariableDeclaration",
      "ReturnStatement",
    ]);
    function visit(node) {
      if (kinds.has(node.type)) {
        const [start] = node.range;
        const hit = wasExecuted(sessions, start);
        covered.push(hit);
        if (!hit) missing.push(source.slice(0, start).split("\n").length);
      }
      for (const child of Object.values(node).flat()) {
        if (child?.type && Array.isArray(child.range)) visit(child);
      }
    }
    visit(ast);
    if (missing.length > covered.length * 0.05) console.error(name, missing.join(","));
    statements[name] = { covered: covered.filter(Boolean).length, total: covered.length };
  }
  const belowFloor = Object.entries(statements)
    .filter(([, row]) => !row.total || row.covered / row.total < 0.95)
    .map(([file, row]) => file + " " + row.covered + "/" + row.total);
  assert.equal(belowFloor.length, 0, "Statement floor: " + belowFloor.join(", "));
}

console.log(
  JSON.stringify(
    {
      bundler: `esbuild ${version}`,
      target: "es2022",
      gzipLevel: 9,
      measures,
      sharedRuntime: { minified: runtime.length, gzip: gzipSync(runtime, { level: 9 }).length },
      candidateBundles: {
        reviewOnly: true,
        thresholdPolicy: "Existing thresholds only; no new binding component budget approved.",
        components: candidateBundles,
      },
      css: {
        aggregate: await minifiedBytes("@huzstudio/suna-ui/styles.css"),
        button: await minifiedBytes("@huzstudio/suna-ui/button.css"),
        iconButton: await minifiedBytes("@huzstudio/suna-ui/icon-button.css"),
        text: await minifiedBytes("@huzstudio/suna-ui/text.css"),
        separator: await minifiedBytes("@huzstudio/suna-ui/separator.css"),
        foundation: foundationCSS,
      },
      transferredFontBytes: fonts,
      statements,
    },
    null,
    2,
  ),
);
