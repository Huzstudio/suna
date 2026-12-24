import assert from "node:assert/strict";
import {
  cp,
  lstat,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  symlink,
  writeFile,
} from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const execFileAsync = promisify(execFile);
const packageDirectory = fileURLToPath(new URL("..", import.meta.url));
const workspaceDirectory = resolve(packageDirectory, "../..");
const tokenPackageDirectory = resolve(workspaceDirectory, "packages/suna-tokens");
const packageManifest = JSON.parse(await readFile(join(packageDirectory, "package.json"), "utf8"));
const tokenManifest = JSON.parse(
  await readFile(join(tokenPackageDirectory, "package.json"), "utf8"),
);
const temporaryDirectory = await mkdtemp(join(tmpdir(), "suna-themes-package-"));
const packageStage = join(temporaryDirectory, "stage", "package");
const consumerRoot = join(temporaryDirectory, "consumer");
const consumerNodeModules = join(consumerRoot, "node_modules");
const packedPackage = join(consumerNodeModules, ...packageManifest.name.split("/"));
const packedTokens = join(consumerNodeModules, ...tokenManifest.name.split("/"));

async function exists(path) {
  try {
    await lstat(path);
    return true;
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT")
      return false;
    throw error;
  }
}

async function walkFiles(directory, root = directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const paths = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) paths.push(...(await walkFiles(path, root)));
    else if (entry.isFile())
      paths.push(
        path
          .slice(root.length + 1)
          .split("\\")
          .join("/"),
      );
  }
  return paths;
}

try {
  assert.equal(packageManifest.type, "module", "The package must remain ESM.");
  for (const peer of ["react", "react-dom"]) {
    assert.equal(packageManifest.peerDependencies?.[peer], "^19.3.1", peer);
    assert.equal(packageManifest.peerDependenciesMeta?.[peer]?.optional, true, peer);
    assert.equal(packageManifest.dependencies?.[peer], undefined);
  }
  assert.ok(
    packageManifest.sideEffects?.some((entry) => entry.includes("*.css")),
    "CSS must be marked as a side effect.",
  );

  for (const [subpath, target] of Object.entries(packageManifest.exports)) {
    const targets = typeof target === "string" ? [target] : Object.values(target);
    for (const file of targets) {
      if (file.startsWith("./dist/")) {
        assert.ok(await exists(join(packageDirectory, file)), `Missing export ${subpath}: ${file}`);
      }
    }
  }

  const distEntries = ["dist", "README.md", "LICENSES"];
  await mkdir(packageStage, { recursive: true });
  for (const entry of distEntries) {
    assert.ok(
      await exists(join(packageDirectory, entry)),
      `The package file allowlist entry is missing: ${entry}`,
    );
    await cp(join(packageDirectory, entry), join(packageStage, entry), { recursive: true });
  }
  await mkdir(join(packageStage, "scripts"), { recursive: true });
  await cp(
    join(packageDirectory, "scripts/compile-theme.mjs"),
    join(packageStage, "scripts/compile-theme.mjs"),
  );
  const stagedManifest = {
    ...packageManifest,
    dependencies: Object.fromEntries(
      Object.entries(packageManifest.dependencies ?? {}).map(([name, version]) => [
        name,
        typeof version === "string" && version.startsWith("workspace:")
          ? tokenManifest.version
          : version,
      ]),
    ),
  };
  await writeFile(
    join(packageStage, "package.json"),
    `${JSON.stringify(stagedManifest, null, 2)}\n`,
  );

  const tarball = join(temporaryDirectory, "suna-themes.tgz");
  await execFileAsync("tar", ["-czf", tarball, "-C", dirname(packageStage), "package"]);
  await mkdir(packedPackage, { recursive: true });
  await execFileAsync("tar", ["-xzf", tarball, "--strip-components=1", "-C", packedPackage]);

  await mkdir(packedTokens, { recursive: true });
  for (const entry of ["dist", "tokens", "README.md"]) {
    if (await exists(join(tokenPackageDirectory, entry))) {
      await cp(join(tokenPackageDirectory, entry), join(packedTokens, entry), { recursive: true });
    }
  }
  await writeFile(
    join(packedTokens, "package.json"),
    `${JSON.stringify(
      {
        name: tokenManifest.name,
        version: tokenManifest.version,
        type: tokenManifest.type,
        exports: tokenManifest.exports,
      },
      null,
      2,
    )}\n`,
  );

  const isolated = (code) =>
    execFileAsync(process.execPath, ["--input-type=module", "-e", code], { cwd: consumerRoot });
  await isolated('import "@huzstudio/suna-themes/core"; import "@huzstudio/suna-themes/server"');
  const peerRoot = resolve(packageDirectory, "node_modules/react");
  const reactDomRoot = resolve(packageDirectory, "node_modules/react-dom");
  assert.ok(
    await exists(peerRoot),
    "Install the declared React peer for the package verification fixture.",
  );
  assert.ok(
    await exists(reactDomRoot),
    "Install the declared ReactDOM test peer for the package verification fixture.",
  );
  await symlink(peerRoot, join(consumerNodeModules, "react"), "dir");
  await assert.rejects(
    isolated('import "@huzstudio/suna-themes/react"'),
    /Cannot find package 'react-dom'/,
  );
  await symlink(reactDomRoot, join(consumerNodeModules, "react-dom"), "dir");
  const typeModuleDirectory = join(consumerNodeModules, "@types");
  await mkdir(typeModuleDirectory, { recursive: true });
  for (const name of ["react", "react-dom"]) {
    const typePath = resolve(packageDirectory, `node_modules/@types/${name}`);
    assert.ok(
      await exists(typePath),
      `Install @types/${name} for the declaration verification fixture.`,
    );
    await symlink(typePath, join(typeModuleDirectory, name), "dir");
  }

  const consumerScript = join(consumerRoot, "consumer.mjs");
  await writeFile(
    consumerScript,
    `
    import assert from "node:assert/strict";
    const root = await import("@huzstudio/suna-themes");
    const core = await import("@huzstudio/suna-themes/core");
    const server = await import("@huzstudio/suna-themes/server");
    const react = await import("@huzstudio/suna-themes/react");
    assert.equal(typeof root.themeCss, "function");
    assert.equal(typeof core.resolveTheme, "function");
    assert.equal(typeof server.getThemeBootstrapScript, "function");
    assert.equal(typeof react.ThemeProvider, "function");
    assert.equal(core.resolveTheme({ theme: "system", systemTheme: { status: "unavailable" } }).resolvedTheme, "light");
    assert.equal(server.getThemeBootstrapScript().includes("data-theme"), true);
    assert.equal(typeof globalThis.window, "undefined");
  `,
  );
  await execFileAsync(process.execPath, [consumerScript], { cwd: consumerRoot });

  for (const entry of ["dist/index.js", "dist/core/index.js", "dist/server/index.js"]) {
    const source = await readFile(join(packedPackage, entry), "utf8");
    const imports = [...source.matchAll(/(?:\bfrom\s*|\bimport\s*)["']([^"']+)["']/g)].map(
      (match) => match[1],
    );
    assert.ok(
      imports.every((specifier) => !/^(?:react|react-dom|next)(?:\/|$)/.test(specifier)),
      `${entry} must not import React or Next.js.`,
    );
  }

  const treeShakeEntry = join(consumerRoot, "tree-shake.mjs");
  const treeShakeBundle = join(consumerRoot, "tree-shake.bundle.mjs");
  await writeFile(
    treeShakeEntry,
    `import { resolveTheme } from "@huzstudio/suna-themes"; export const resolved = resolveTheme({ theme: "system" }).resolvedTheme;\n`,
  );
  const esbuild = join(tokenPackageDirectory, "node_modules/esbuild/bin/esbuild");
  assert.ok(
    await exists(esbuild),
    "The workspace-pinned esbuild package must be installed for tree-shaking verification.",
  );
  await execFileAsync(
    process.execPath,
    [
      esbuild,
      treeShakeEntry,
      "--bundle",
      "--format=esm",
      "--platform=browser",
      `--outfile=${treeShakeBundle}`,
    ],
    { cwd: consumerRoot },
  );
  const treeShaken = await readFile(treeShakeBundle, "utf8");
  assert.doesNotMatch(treeShaken, /ThemeProvider|react-dom|next\/server/);

  const themeModule = join(consumerRoot, "theme.mjs");
  const compiledTheme = join(consumerRoot, "theme.css");
  await writeFile(
    themeModule,
    `export const theme = { id: "packed-consumer", name: "Packed consumer", overrides: { shared: { "typography.semantic.typography.body.md.fontWeight": 900, "radius.primitive.radius.radius.md.px": "12px" } } };\n`,
  );
  const consumerBin = join(consumerNodeModules, ".bin");
  await mkdir(consumerBin, { recursive: true });
  const compilerBin = join(consumerBin, "suna-theme-compile");
  await symlink(join(packedPackage, "scripts/compile-theme.mjs"), compilerBin, "file");
  await execFileAsync(
    process.execPath,
    [compilerBin, "--input", themeModule, "--output", compiledTheme],
    { cwd: consumerRoot },
  );
  const compiledCss = await readFile(compiledTheme, "utf8");
  assert.match(compiledCss, /--suna-theme-typography-body-md:/);
  assert.match(compiledCss, /--suna-theme-radius-radius-md-px:\s*12px/);

  const declarationConsumer = join(consumerRoot, "consumer.tsx");
  await writeFile(
    declarationConsumer,
    `
    import { defineTheme, resolveTheme, type ThemePreference } from "@huzstudio/suna-themes";
    import { ThemeProvider, ThemeScope, useTheme } from "@huzstudio/suna-themes/react";
    import { getThemeAttributes, resolveServerTheme } from "@huzstudio/suna-themes/server";
    const preference: ThemePreference = "system";
    const definition = defineTheme({ id: "consumer-theme", name: "Consumer", overrides: { shared: { "typography.semantic.typography.body.md.fontWeight": 900 } } });
    const resolved = resolveTheme({ theme: preference });
    const server = resolveServerTheme({ cookiePreference: "dark", brand: "consumer-theme" });
    getThemeAttributes(server);
    function Consumer() { const theme = useTheme(); return <ThemeScope brand={null} theme="light"><button onClick={() => theme.resetTheme()}>Reset</button></ThemeScope>; }
    export const app = <ThemeProvider defaultTheme={preference} brand={definition.id}>{resolved.resolvedTheme}<Consumer /></ThemeProvider>;
  `,
  );
  const typescript = resolve(packageDirectory, "node_modules/typescript/bin/tsc");
  await execFileAsync(
    process.execPath,
    [
      typescript,
      "--noEmit",
      "--strict",
      "--skipLibCheck",
      "--moduleResolution",
      "NodeNext",
      "--module",
      "NodeNext",
      "--target",
      "ES2022",
      "--jsx",
      "react-jsx",
      declarationConsumer,
    ],
    { cwd: consumerRoot },
  );

  const publicFiles = await walkFiles(packedPackage);
  for (const file of [
    "dist/index.js",
    "dist/index.d.ts",
    "dist/styles/theme.css",
    "dist/styles/fonts.css",
    "dist/styles/fonts-sans.css",
    "dist/styles/fonts-mono.css",
    "dist/assets/fonts/google-sans-flex-latin-variable.woff2",
    "dist/assets/fonts/google-sans-code-latin-variable.woff2",
    "README.md",
    "LICENSES/GoogleSansFlex-OFL.txt",
    "LICENSES/GoogleSansCode-OFL.txt",
    "scripts/compile-theme.mjs",
  ]) {
    assert.ok(publicFiles.includes(file), `Packed consumer is missing ${file}`);
  }

  const css = await readFile(join(packedPackage, "dist/styles/fonts-sans.css"), "utf8");
  assert.match(css, /font-weight:\s*1 1000/);
  assert.match(css, /url\("\.\.\/assets\/fonts\/google-sans-flex-latin-variable\.woff2"\)/);
  console.log(
    `Package verification passed: ${publicFiles.length} packed files; universal, server, React and CSS assets resolved in an isolated consumer.`,
  );
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}
