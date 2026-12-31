import { relative, join, sep } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { componentCssClosure, readRegistry, validateRegistry } from "./registry.mjs";

const moduleExport = (id) => ({
  types: `./dist/${id}.d.ts`,
  default: `./dist/${id}.js`,
});

export function validateExports(exports, supported) {
  const expected = { ".": moduleExport("index"), "./styles.css": "./dist/styles.css" };
  for (const { id, entry, css } of supported) {
    expected[entry] = moduleExport(id);
    expected[css] = `./dist/${id}.css`;
  }
  assert.deepEqual(exports, expected, "Unauthorized or missing public exports");
  return [
    ...new Set(
      Object.values(expected).flatMap((value) =>
        typeof value === "string" ? value : Object.values(value),
      ),
    ),
  ];
}

export async function distribute(check) {
  const registry = readRegistry();
  const supported = validateRegistry(registry);
  const packageURL = new URL("../", import.meta.url);
  const buildURL = new URL(".candidate-dist/", packageURL);
  const distURL = new URL("dist/", packageURL);
  const metadata = JSON.parse(await readFile(new URL("package.json", packageURL), "utf8"));
  const exports = validateExports(metadata.exports, supported);
  const modules = new Set([
    "index",
    "action",
    "locale",
    "internal/interaction",
    "internal/use-resettable-input",
    "internal/multi-select-control",
  ]);
  for (const item of [
    ...supported,
    ...registry.primitives.filter((p) => p.lifecycle.acceptance === "accepted"),
  ]) {
    for (const path of item.sourceFiles)
      modules.add(path.replace(/^src\//u, "").replace(/\.tsx?$/u, ""));
  }
  if (!check) {
    await rm(distURL, { force: true, recursive: true });
    await mkdir(distURL, { recursive: true });
  }
  for (const name of modules) {
    for (const extension of ["js", "d.ts"]) {
      const source = new URL(`${name}.${extension}`, buildURL);
      const destination = new URL(`${name}.${extension}`, distURL);
      if (check) {
        assert.deepEqual(
          await readFile(destination),
          await readFile(source),
          `Stale or mismatched accepted module: ${name}.${extension}`,
        );
      } else {
        await mkdir(new URL(".", destination), { recursive: true });
        await copyFile(source, destination);
      }
    }
  }
  const prelude = await readFile(
    new URL(import.meta.resolve("@huzstudio/suna-themes/css/layers")),
    "utf8",
  );
  const readClosure = async (componentId) => {
    const files = componentCssClosure(registry, componentId);
    const contents = await Promise.all(
      files.map((path) => readFile(new URL(path, packageURL), "utf8")),
    );
    return prelude + contents.join("");
  };
  const aggregateFiles = [
    ...new Set([
      ...registry.sharedCssFiles,
      ...supported.flatMap(({ id }) => componentCssClosure(registry, id)),
    ]),
  ];
  const aggregate = await Promise.all(
    aggregateFiles.map((path) => readFile(new URL(path, packageURL), "utf8")),
  );
  const styles = new Map([["styles.css", prelude + aggregate.join("")]]);
  for (const { id } of supported) styles.set(`${id}.css`, await readClosure(id));

  for (const [name, content] of styles) {
    const destination = new URL(`dist/${name}`, packageURL);
    if (check) {
      assert.equal(await readFile(destination, "utf8"), content, `Stale or invalid CSS: ${name}`);
    } else {
      await writeFile(destination, content);
    }
  }

  for (const path of exports) {
    assert(
      (await readFile(new URL(path, packageURL))).length > 0,
      `Missing or empty export: ${path}`,
    );
  }
  const dist = (await readdir(distURL, { recursive: true, withFileTypes: true }))
    .filter((entry) => !entry.isDirectory())
    .map((entry) => {
      assert(entry.isFile(), "Unexpected non-file in distribution");
      return relative(fileURLToPath(distURL), join(entry.parentPath, entry.name))
        .split(sep)
        .join("/");
    });
  const expected = [
    ...styles.keys(),
    ...[...modules].flatMap((name) => [name + ".js", name + ".d.ts"]),
  ];
  assert.deepEqual(dist.sort(), expected.sort(), "Unexpected distribution contents");
}

if (import.meta.main) {
  await distribute(process.argv.includes("--check"));
}
