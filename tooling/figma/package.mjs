import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { gunzipSync, gzipSync } from "node:zlib";

const here = new URL("./", import.meta.url);
const out = new URL("dist/", here);
const desktop = new URL("Suna UI Library/", out);
const remote = new URL("figma-account/", out);
const { transform } = createRequire(new URL("../../packages/suna-icons/package.json", here))("esbuild");
const code = await readFile(new URL("code.ts", here), "utf8");
const template = await readFile(new URL("ui.html", here), "utf8");
const generated = await readFile(new URL("ui.html", out), "utf8");
const data = JSON.parse(gunzipSync(Buffer.from(generated.match(/octet-stream">([^<]+)/)[1], "base64")));
const iconCount = data.icons.length;

const html = (catalog, source, summary) => source
  .replace("%%PAYLOAD%%", gzipSync(JSON.stringify(catalog)).toString("base64"))
  .replace("%%SUMMARY%%", summary);

const summary = `${data.catalog.length} UI bileşeni · ${data.count} görünüm`;
const remoteHtml = html({ ...data, revision: data.revision + "-ui", icons: [] }, template, summary);
const desktopTemplate = template
  .replace('<fig-button id="run" type="submit">Kütüphaneyi oluştur</fig-button>',
    '<button id="run" type="button">Kütüphaneyi oluştur</button>')
  .replace("button { font: inherit; }", `button { background: var(--figma-color-bg-brand, #0d69e1);
      color: var(--figma-color-text-onbrand, white); border: 0; border-radius: 6px;
      padding: 8px 14px; font: inherit; cursor: pointer; }
    button:disabled { opacity: 0.5; cursor: default; }`);
const desktopHtml = html(data, desktopTemplate, `${summary} · ${iconCount} ikon ailesi`);
const cloudId = "15545a2f-c97a-48d4-a56f-e4f811a9c841";
const desktopCode = code.replace(`"${cloudId}": "Suna UI Library"`, '"generate": "Suna UI Library"');
const compiled = await transform(desktopCode, { loader: "ts", target: "es2020" });
const manifest = {
  name: "Suna UI Library",
  id: cloudId,
  api: "1.0.0",
  editorType: ["figma"],
  main: "code.js",
  ui: "ui.html",
  documentAccess: "dynamic-page",
  networkAccess: { allowedDomains: ["none"] },
  relaunchButtons: [{ command: "generate", name: "Suna UI Library" }],
};
await Promise.all([mkdir(desktop, { recursive: true }), mkdir(remote, { recursive: true })]);
await Promise.all([
  writeFile(new URL("manifest.json", desktop), JSON.stringify(manifest, null, 2) + "\n"),
  writeFile(new URL("code.js", desktop), compiled.code),
  writeFile(new URL("ui.html", desktop), desktopHtml),
  writeFile(new URL("code.ts", remote), code),
  writeFile(new URL("ui.html", remote), remoteHtml),
  copyFile(new URL("../../LICENSE", here), new URL("LICENSE", desktop)),
  copyFile(new URL("../../packages/suna-icons/licenses/ionicons-MIT.txt", here), new URL("ionicons-MIT.txt", desktop)),
  copyFile(new URL("coverage.json", out), new URL("coverage.json", desktop)),
]);
execFileSync("zip", ["-q", "-r", "suna-figma-plugin.zip", "Suna UI Library"], { cwd: fileURLToPath(out) });
console.log(`Figma account payload: ${Buffer.byteLength(JSON.stringify([code, remoteHtml]))} bytes.`);
