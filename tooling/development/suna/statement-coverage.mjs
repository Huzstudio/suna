import { readdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { wasExecuted } from "../../../packages/suna-ui/test/coverage-ranges.mjs";

export async function measureStatements(pkg, dir, statementFiles) {
  const requirePackage = createRequire(pkg);
  const espree = createRequire(requirePackage.resolve("eslint"))("espree");
  const files = await Promise.all(
    (await readdir(dir))
      .filter((name) => name.endsWith(".json"))
      .map(async (name) => JSON.parse(await readFile(join(dir, name), "utf8"))),
  );
  const statements = {};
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
  return statements;
}
