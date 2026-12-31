import { existsSync, lstatSync, readFileSync, mkdirSync, writeFileSync, unlinkSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import { spawnSync } from "node:child_process";

const extensions = ["tsx", "jsx", "js", "ts"];
const managers = {
  npm: "package-lock.json",
  pnpm: "pnpm-lock.yaml",
  yarn: "yarn.lock",
  bun: "bun.lock",
};
export function project(root) {
  const path = (file) => resolve(root, file);
  const exists = (file) => existsSync(path(file));
  const read = (file) => readFileSync(path(file), "utf8");
  if (!exists("package.json"))
    throw Error("Run this command in a React project with a package.json.");
  const pkg = JSON.parse(read("package.json"));
  const deps = { ...pkg.devDependencies, ...pkg.dependencies };
  if (!deps.react || !deps["react-dom"])
    throw Error("Install react and react-dom in this project first.");
  for (const name of ["react", "react-dom"]) {
    const installed = "node_modules/" + name + "/package.json";
    const spec = exists(installed) ? JSON.parse(read(installed)).version : deps[name];
    const v = spec.match(/^([~^]?)(\d+)\.(\d+)\.(\d+)$/);
    if (!v) continue;
    const [, range, major, minor, patch] = v;
    if (+major !== 19 || (range !== "^" && +minor < 3) || (!range && +minor === 3 && +patch < 1))
      throw Error("Suna requires React and React DOM ^19.3.1.");
  }
  const candidates = deps.next
    ? ["src/app/layout", "app/layout", "src/pages/_app", "pages/_app"]
    : ["src/main", "src/index", "main", "index"];
  const entry = candidates
    .flatMap((base) => extensions.map((ext) => base + "." + ext))
    .find(exists);
  if (!entry)
    throw Error(
      "No React entry found. Use a Next.js layout or _app, or a React main or index file.",
    );
  const folder = (entry.startsWith("src/") ? "src/" : "") + "suna";
  const typed = /\.tsx?$/.test(entry);
  const html = deps.next
    ? entry.includes("app/layout.")
      ? entry
      : null
    : ["index.html", "public/index.html"].find(exists);
  const locks = Object.keys(managers).filter(
    (m) => exists(managers[m]) || (m === "bun" && exists("bun.lockb")),
  );
  const manager = pkg.packageManager?.split("@")[0] ?? locks[0] ?? "npm";
  if (!Object.hasOwn(managers, manager) || locks.some((m) => m !== manager))
    throw Error("Check packageManager and lockfiles. Expected one of npm, pnpm, yarn or bun.");
  const changes = new Map();
  function checkPath(file) {
    let cursor = root;
    for (const segment of file.split("/")) {
      cursor = resolve(cursor, segment);
      const stat = lstatSync(cursor, { throwIfNoEntry: false });
      if (stat?.isSymbolicLink()) throw Error("Refusing to write through a symbolic link: " + file);
      if (stat && cursor !== path(file) && !stat.isDirectory())
        throw Error("Not a directory: " + cursor);
    }
  }
  function plan(file, content, allowEdit = false) {
    checkPath(file);
    const original = exists(file) ? read(file) : null;
    if (original !== null) {
      if (original === content) return;
      if (!allowEdit) throw Error("Existing file differs: " + file + ". Your changes were kept.");
    }
    changes.set(file, { original, content });
  }
  function apply(packages, version, options) {
    const missing = [...packages]
      .map((n) => "@huzstudio/suna-" + n)
      .filter((n) => !deps[n])
      .map((n) => n + "@" + version);
    const args = [manager === "npm" ? "install" : "add", ...missing];
    if (options["dry-run"]) console.log("Dry run. No files or packages will be changed.");
    if (missing.length)
      console.log((options["no-install"] ? "Run manually: " : "") + [manager, ...args].join(" "));
    for (const file of changes.keys()) console.log((exists(file) ? "Update " : "Create ") + file);
    if (!changes.size && !missing.length) console.log("Already up to date.");
    if (options["dry-run"]) return;
    if (missing.length && !options["no-install"]) {
      const result = spawnSync(manager, args, {
        cwd: root,
        stdio: "inherit",
        shell: process.platform === "win32",
      });
      if (result.status !== 0)
        throw Error("Installation failed. No Suna source files were written.");
    }
    // A dependency install can run project hooks. Check the plan again before writing.
    for (const [file, { original }] of changes) {
      checkPath(file);
      if ((exists(file) ? read(file) : null) !== original)
        throw Error("File changed during setup: " + file + ". Run the command again.");
    }
    const written = [];
    try {
      for (const [file, { original, content }] of changes) {
        mkdirSync(dirname(path(file)), { recursive: true });
        writeFileSync(path(file), content, { flag: original === null ? "wx" : "w" });
        written.push(file);
      }
    } catch (error) {
      for (const file of written.reverse()) {
        const { original, content } = changes.get(file);
        if (read(file) !== content) continue;
        if (original === null) unlinkSync(path(file));
        else writeFileSync(path(file), original);
      }
      throw error;
    }
  }
  const specifier = (file) => {
    const ref = relative(dirname(path(entry)), path(file))
      .split(sep)
      .join("/");
    return ref.startsWith(".") ? ref : "./" + ref;
  };
  return { exists, read, plan, apply, entry, html, folder, typed, specifier };
}
