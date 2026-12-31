import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
const output = new URL("../../../artifacts/preview-0.3.0/", import.meta.url);
const read = (path, encoding = "utf8") => readFile(new URL(path, import.meta.url), encoding);
const { outputFiles } = await build({
  entryPoints: ["examples/demo.jsx"],
  bundle: true,
  jsx: "automatic",
  write: false,
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
});
const font = await read(
  "../../suna-themes/dist/assets/fonts/google-sans-flex-latin-variable.woff2",
  "base64",
);
const styles = await Promise.all(
  [
    "../../suna-tokens/dist/tokens.css",
    "../../suna-themes/dist/styles/theme.css",
    "../dist/styles.css",
    "./demo.css",
  ].map((path) => read(path)),
);
const html = `<!doctype html><html lang="tr" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Suna Charts · 0.3.0</title><style>@font-face{font-family:Suna;src:url(data:font/woff2;base64,${font});font-weight:1 1000}${styles.join("\n")}</style></head><body><div id="root"></div><script>${outputFiles[0].text.replaceAll("</script", "<\\/script")}</script></body></html>`;
await mkdir(output, { recursive: true });
await writeFile(new URL("index.html", output), html);
console.log(output.href);
