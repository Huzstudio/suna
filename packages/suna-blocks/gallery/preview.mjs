import { mkdir, copyFile } from "node:fs/promises";
const out = new URL("../../../artifacts/preview-0.4.0/", import.meta.url);
await mkdir(out, { recursive: true });
await copyFile(new URL("../dist/index.html", import.meta.url), new URL("index.html", out));
console.log(out.href);
