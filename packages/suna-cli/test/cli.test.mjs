import test from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  existsSync,
  rmSync,
  symlinkSync,
} from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { transformSync } from "esbuild";
const exe = fileURLToPath(new URL("../src/cli.mjs", import.meta.url));
const catalog = JSON.parse(readFileSync(new URL("../dist/catalog.json", import.meta.url), "utf8"));
function fixture(t, entry = "src/main.tsx", deps = {}) {
  const root = mkdtempSync(join(tmpdir(), "suna-cli-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const file = (name) => join(root, name);
  const write = (name, text) => {
    mkdirSync(dirname(file(name)), { recursive: true });
    writeFileSync(file(name), text);
  };
  const read = (name) => readFileSync(file(name), "utf8");
  const run = (...args) =>
    spawnSync(process.execPath, [exe, "--cwd", root, ...args], { encoding: "utf8" });
  const ok = (...args) => {
    const r = run(...args);
    assert.equal(r.status, 0, r.stderr);
    return r.stdout;
  };
  write(
    "package.json",
    JSON.stringify({ dependencies: { react: "19.3.1", "react-dom": "19.3.1", ...deps } }),
  );
  write(entry, '"use client";\nexport default function Main(){return null}\n');
  write("index.html", '<html lang="en"></html>');
  return { file, write, read, run, ok, entry };
}
test("the catalog matches public UI entries and both block formats compile", async () => {
  assert.equal(Object.keys(catalog.ui).length, 90);
  assert.equal(Object.keys(catalog.blocks).length, 24);
  for (const { name, entry } of Object.values(catalog.ui)) {
    assert.ok(name in (await import("@huzstudio/suna-ui/" + entry)), name);
  }
  for (const block of Object.values(catalog.blocks)) {
    for (const loader of ["jsx", "tsx"]) transformSync(block[loader], { loader });
  }
});
test("dry run makes no changes, even when adding multiple items", (t) => {
  const { ok, file, read, entry } = fixture(t);
  const before = read(entry);
  const out = ok("add", "button", "login", "dashboard", "--dry-run");
  assert.match(out, /npm install .*suna-charts/);
  assert.ok(!existsSync(file("src/suna")));
  assert.equal(read(entry), before);
});
test("React TypeScript keeps directives, imports once and skips unchanged files", (t) => {
  const { ok, read, entry } = fixture(t);
  ok("init", "--theme", "dark", "--color", "purple", "--no-install");
  const args = ["add", "login", "button", "dashboard", "--no-install"];
  ok(...args);
  const before = read(entry);
  assert.match(before, /^"use client";\nimport "@huzstudio\/suna-tokens/);
  assert.equal(before.split("blocks.css").length, 2);
  assert.ok(before.indexOf("suna-ui/styles") < before.indexOf("suna-charts/styles"));
  assert.match(read("src/suna/brand.css"), /purple-600/);
  assert.match(read("index.html"), /data-theme="dark"/);
  assert.match(read("src/suna/ui/button.ts"), /suna-ui\/button/);
  assert.match(read("src/suna/blocks/login.tsx"), /function Login/);
  assert.doesNotMatch(ok(...args), /Create |Update /);
  assert.equal(read(entry), before);
});
test("Next.js app layout uses system mode and JavaScript blocks", (t) => {
  const { ok, write, read, entry } = fixture(t, "app/layout.jsx", { next: "16.5.3" });
  write(entry, 'export default function Layout(){return <html lang="en"><body /></html>}');
  write("pnpm-lock.yaml", "");
  const out = ok("add", "login", "--theme", "system", "--no-install");
  assert.match(out, /pnpm add/);
  assert.doesNotMatch(out, /suna-charts/);
  assert.match(read(entry), /data-theme-preference="system"/);
  assert.match(read(entry), /\.\.\/suna\/blocks\/blocks.css/);
  assert.doesNotMatch(read("suna/blocks/login.jsx"), /blocks.css/);
});
test("Next Pages Router uses _app for global CSS", (t) => {
  const { ok, read, entry } = fixture(t, "src/pages/_app.js", { next: "16.5.3" });
  ok("add", "ui:sidebar", "block:sidebar", "--no-install");
  assert.match(read(entry), /blocks.css/);
  assert.match(read("src/suna/ui/sidebar.js"), /suna-ui\/sidebar/);
  assert.match(read("src/suna/blocks/sidebar.jsx"), /function Sidebar/);
});
test("invalid, ambiguous and conflicting files abort the entire batch", (t) => {
  const { run, read, write, entry, file } = fixture(t);
  const before = read(entry);
  write("src/suna/blocks/login.tsx", "customized");
  for (const name of ["sidebar", "login", "missing", "../oops", "constructor"]) {
    const r = run("add", "button", name, "--no-install");
    assert.equal(r.status, 1);
    assert.ok(!existsSync(file("src/suna/ui/button.ts")));
    assert.equal(read(entry), before);
  }
  assert.equal(read("src/suna/blocks/login.tsx"), "customized");
});
test("existing theme and conflicting managers are preserved", (t) => {
  const { run, write, read } = fixture(t);
  const html = '<html data-theme="dark"></html>';
  write("index.html", html);
  assert.equal(run("init", "--theme", "light", "--no-install").status, 1);
  assert.equal(read("index.html"), html);
  write("yarn.lock", "");
  write("package-lock.json", "{}");
  assert.equal(run("init", "--no-install").status, 1);
});
test("linked output folders are rejected", { skip: process.platform === "win32" }, (t) => {
  const { file, run } = fixture(t);
  mkdirSync(file("other"));
  symlinkSync(file("other"), file("src/suna"));
  assert.equal(run("add", "button", "--no-install").status, 1);
  assert.ok(!existsSync(file("other/ui/button.ts")));
});

test("a commented import does not hide a missing stylesheet", (t) => {
  const { ok, entry, read, write } = fixture(t);
  write(
    entry,
    '// import "@huzstudio/suna-ui/styles.css";\r\n"use client";\r\nimport "@huzstudio/suna-themes/css";\r\n',
  );
  ok("init", "--no-install");
  const result = read(entry);
  assert.match(result, /^import "@huzstudio\/suna-ui\/styles.css";/m);
  assert.doesNotMatch(result, /suna-themes\/theme.css/);
  assert.ok(!result.replaceAll("\r\n", "").includes("\n"));
});
test("unsupported installed React versions fail before edits", (t) => {
  const { run, write, entry, read } = fixture(t);
  const original = read(entry);
  write("node_modules/react/package.json", JSON.stringify({ version: "19.1.2" }));
  assert.equal(run("init", "--no-install").status, 1);
  assert.equal(read(entry), original);
});
test("theme preferences support single quotes and repeated init", (t) => {
  const { ok, write, read } = fixture(t);
  const html = "<html lang='en' data-theme='dark'></html>";
  write("index.html", html);
  ok("init", "--theme", "dark", "--no-install");
  assert.equal(read("index.html"), html);
});
test("unsupported options and missing entries fail clearly", (t) => {
  const { run, entry, file } = fixture(t);
  assert.equal(run("add", "login", "--color", "unknown").status, 1);
  rmSync(file(entry));
  assert.match(run("init").stderr, /No React entry/);
});
