import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const archive = resolve(process.argv[2]);
const root = mkdtempSync(join(tmpdir(), "suna-package-"));
const read = (file) => readFileSync(join(root, file), "utf8");
const run = (file, args) =>
  execFileSync(file, args, { cwd: root, encoding: "utf8", shell: process.platform === "win32" });
try {
  writeFileSync(join(root, "package.json"), '{"private":true}');
  run("npm", ["install", "--offline", "--no-audit", "--no-fund", "--ignore-scripts", archive]);
  const cli = (...args) => run(join(root, "node_modules/.bin/suna"), args);
  const installed = JSON.parse(read("node_modules/@huzstudio/suna/package.json"));
  assert.equal(cli("--version").trim(), installed.version);
  const catalog = JSON.parse(read("node_modules/@huzstudio/suna/dist/catalog.json"));
  const names = [
    ...Object.keys(catalog.ui).map((name) => "ui:" + name),
    ...Object.keys(catalog.blocks).map((name) => "block:" + name),
  ];
  for (const ext of ["tsx", "jsx"]) {
    const app = join(root, ext);
    mkdirSync(join(app, "src"), { recursive: true });
    writeFileSync(
      join(app, "package.json"),
      JSON.stringify({ dependencies: { react: "19.3.1", "react-dom": "19.3.1" } }),
    );
    writeFileSync(join(app, "src/main." + ext), 'import React from "react";\n');
    const args = ["add", ...names, "--cwd", app, "--no-install"];
    cli(...args);
    assert.equal(readdirSync(join(app, "src/suna/ui")).length, 90);
    assert.equal(readdirSync(join(app, "src/suna/blocks")).length, 25);
    assert.match(read(ext + "/src/main." + ext), /suna-charts\/styles\.css/);
    assert.doesNotMatch(cli(...args), /Create |Update /);
  }
  console.log(
    "Installed",
    installed.version,
    "and generated all UI entries and blocks in TypeScript and JavaScript.",
  );
} finally {
  rmSync(root, { recursive: true, force: true });
}
