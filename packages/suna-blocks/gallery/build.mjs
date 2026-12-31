import { build } from "esbuild";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
const output = new URL("../dist/", import.meta.url);
const read = (path, encoding = "utf8") => readFile(new URL(path, import.meta.url), encoding);
const sources = {};
for (const file of await readdir(new URL("../blocks/", import.meta.url))) {
  if (file.endsWith(".tsx") || file === "blocks.css")
    sources[file] = await read("../blocks/" + file);
}
const { outputFiles } = await build({
  entryPoints: ["gallery/main.tsx"],
  bundle: true,
  jsx: "automatic",
  write: false,
  minify: true,
  loader: { ".css": "empty" },
  define: { BLOCK_SOURCES: JSON.stringify(sources), "process.env.NODE_ENV": '"production"' },
});
const font = await read(
  "../../suna-themes/dist/assets/fonts/google-sans-flex-latin-variable.woff2",
  "base64",
);
const styles = await Promise.all(
  [
    "../../suna-tokens/dist/tokens.css",
    "../../suna-themes/dist/styles/theme.css",
    "../../suna-ui/dist/styles.css",
    "../../suna-charts/dist/styles.css",
    "../blocks/blocks.css",
    "./gallery.css",
  ].map((path) => read(path)),
);
const html = `<!doctype html><html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Suna Blocks · 0.4.0</title><style>@font-face{font-family:Suna;src:url(data:font/woff2;base64,${font});font-weight:1 1000}${styles.join("\n")}</style></head><body><div id="root"></div><script>${outputFiles[0].text.replaceAll("</script", "<\\/script")}</script></body></html>`;
await mkdir(output, { recursive: true });
await writeFile(new URL("index.html", output), html);
console.log(output.href);
