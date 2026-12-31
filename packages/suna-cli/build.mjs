import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { transform } from "esbuild";
const read = (file) => readFile(file, "utf8");
const { components } = JSON.parse(await read("../suna-ui/registry/components.json"));
const { version, exports: entries } = JSON.parse(await read("../suna-ui/package.json"));
const ui = {};
for (const { id, entry, name, acceptance } of components) {
  if (acceptance !== "accepted") continue;
  if (!entries[entry]) throw Error("Missing entry for " + id);
  ui[id] = { entry: entry.slice(2), name };
}
const blocks = {};
const dir = "../suna-blocks/blocks/";
for (const file of (await readdir(dir)).sort()) {
  if (!file.endsWith(".tsx")) continue;
  const tsx = await read(dir + file);
  const name = tsx.match(/export default function (\w+)/)?.[1];
  if (!name) throw Error("Expected a default component in " + file);
  const jsx = (await transform(tsx, { loader: "tsx", jsx: "preserve", target: "es2022" })).code;
  const packages = [
    ...new Set([...tsx.matchAll(/from "@huzstudio\/suna-(\w+)"/g)].map((m) => m[1])),
  ];
  blocks[file.slice(0, -4)] = { name, tsx, jsx, packages };
}
await mkdir("dist", { recursive: true });
await writeFile(
  "dist/catalog.json",
  JSON.stringify({ version, ui, blocks, css: await read(dir + "blocks.css") }) + "\n",
);
