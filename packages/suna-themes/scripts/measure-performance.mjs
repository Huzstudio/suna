import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { relative, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { getThemeBootstrapScript } from "../dist/server/index.js";

const packageDirectory = fileURLToPath(new URL("..", import.meta.url));
const distDirectory = resolve(packageDirectory, "dist");
const outputPath =
  process.argv[2] ?? resolve(packageDirectory, "audit/performance-measurements.json");
const gzip = (value) => gzipSync(value, { level: 9 }).byteLength;
const sha256 = (value) => createHash("sha256").update(value).digest("hex");

async function moduleClosure(entry, seen = new Map()) {
  const path = resolve(distDirectory, entry);
  if (seen.has(path)) return seen;
  const source = await readFile(path, "utf8");
  seen.set(path, source);
  const imports = [
    ...source.matchAll(/(?:\bfrom\s*|\bimport\s*)["'](\.{1,2}\/[^"']+\.js)["']/g),
  ].map((match) => match[1]);
  for (const imported of imports) await moduleClosure(resolve(path, "..", imported), seen);
  return seen;
}

function measureGraph(graph) {
  const source = [...graph]
    .map(([path, value]) => [relative(distDirectory, path).replaceAll("\\", "/"), value])
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([path, value]) => `// ${path}\n${value}`)
    .join("\n");
  return {
    sourceBytes: Buffer.byteLength(source),
    gzipBytes: gzip(source),
    sha256: sha256(source),
  };
}

const coreGraph = await moduleClosure("core/index.js");
const storageGraph = await moduleClosure("storage/index.js");
const reactGraph = await moduleClosure("react/index.js");
const serverGraph = await moduleClosure("server/index.js");
const combinedCoreStorage = new Map([...coreGraph, ...storageGraph]);
const combinedReact = new Map([...coreGraph, ...storageGraph, ...reactGraph]);
const bootstrap = Buffer.from(getThemeBootstrapScript({ defaultTheme: "system" }));
const themeCss = await readFile(resolve(distDirectory, "styles/theme.css"));
const sansFont = await readFile(
  resolve(distDirectory, "assets/fonts/google-sans-flex-latin-variable.woff2"),
);
const codeFont = await readFile(
  resolve(distDirectory, "assets/fonts/google-sans-code-latin-variable.woff2"),
);

const measurements = {
  schemaVersion: 1,
  method: {
    gzip: "Node.js zlib gzip level 9, gzip container included, byte counts divided by 1,000 per KB",
    javascript:
      "Unminified emitted ESM entry-point dependency closure with external peers excluded; conservative versus tree-shaken/minified output",
    css: "Generated CSS file directly, no concatenation with Suna Tokens CSS",
    fonts: "Packaged WOFF2 file byte counts; WOFF2 is already compressed",
  },
  toolchain: { node: process.version },
  budgets: {
    bootstrapGzipBytes: 2000,
    coreGzipBytes: 5000,
    reactAdapterGzipBytes: 8000,
    coreCssGzipBytes: 15000,
    primaryFontBytes: 100000,
    codeFontBytes: 80000,
    criticalFontsCombinedBytes: 180000,
  },
  artifacts: {
    bootstrap: {
      rawBytes: bootstrap.byteLength,
      gzipBytes: gzip(bootstrap),
      sha256: sha256(bootstrap),
    },
    core: measureGraph(coreGraph),
    coreAndStorage: measureGraph(combinedCoreStorage),
    reactAdapterAndDependencies: measureGraph(combinedReact),
    serverAdapter: measureGraph(serverGraph),
    themeCss: {
      rawBytes: themeCss.byteLength,
      gzipBytes: gzip(themeCss),
      sha256: sha256(themeCss),
    },
    fonts: {
      sans: { rawBytes: sansFont.byteLength, sha256: sha256(sansFont) },
      mono: { rawBytes: codeFont.byteLength, sha256: sha256(codeFont) },
      criticalCombinedBytes: sansFont.byteLength + codeFont.byteLength,
    },
  },
  limitations: [
    "JavaScript measurements include emitted ESM modules without minification; CSS/JS tree-shaking is not assumed for the recorded upper bound.",
    "CLS and theme-switch layout shift are measured by the Chromium browser fixture and recorded separately from package byte counts.",
    "WebKit automation is not real Safari verification; assistive-technology verification is not automated by this fixture.",
  ],
};

assert.ok(
  measurements.artifacts.bootstrap.gzipBytes <= measurements.budgets.bootstrapGzipBytes,
  "bootstrap gzip budget exceeded",
);
assert.ok(
  measurements.artifacts.core.gzipBytes <= measurements.budgets.coreGzipBytes,
  "core gzip budget exceeded",
);
assert.ok(
  measurements.artifacts.reactAdapterAndDependencies.gzipBytes <=
    measurements.budgets.reactAdapterGzipBytes,
  "React adapter gzip budget exceeded",
);
assert.ok(
  measurements.artifacts.themeCss.gzipBytes <= measurements.budgets.coreCssGzipBytes,
  "core CSS gzip budget exceeded",
);
assert.ok(
  measurements.artifacts.fonts.sans.rawBytes <= measurements.budgets.primaryFontBytes,
  "primary font budget exceeded",
);
assert.ok(
  measurements.artifacts.fonts.mono.rawBytes <= measurements.budgets.codeFontBytes,
  "code font budget exceeded",
);
assert.ok(
  measurements.artifacts.fonts.criticalCombinedBytes <=
    measurements.budgets.criticalFontsCombinedBytes,
  "combined critical font budget exceeded",
);

await writeFile(outputPath, `${JSON.stringify(measurements, null, 2)}\n`);
console.log(
  `Performance budgets PASS: bootstrap ${measurements.artifacts.bootstrap.gzipBytes} B gzip; core ${measurements.artifacts.core.gzipBytes} B gzip; React closure ${measurements.artifacts.reactAdapterAndDependencies.gzipBytes} B gzip; CSS ${measurements.artifacts.themeCss.gzipBytes} B gzip; fonts ${measurements.artifacts.fonts.criticalCombinedBytes} B.`,
);
