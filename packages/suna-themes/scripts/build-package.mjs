import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const packageDirectory = fileURLToPath(new URL("..", import.meta.url));
const distDirectory = resolve(packageDirectory, "dist");
const sourceAssetDirectory = resolve(packageDirectory, "assets");
const distAssetDirectory = resolve(distDirectory, "assets");
const styleDirectory = resolve(distDirectory, "styles");
const manifest = JSON.parse(
  await readFile(resolve(sourceAssetDirectory, "font-manifest.json"), "utf8"),
);

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

const faceFor = (font) => {
  const unicodeRange = font.unicodeRanges.join(", ");
  return `@font-face {\n  font-family: "${font.family}";\n  font-style: normal;\n  font-weight: ${font.weightRange};\n  ${font.stretchRange ? `font-stretch: ${font.stretchRange};\n  ` : ""}font-display: swap;\n  src: url("../assets/fonts/${font.outputFile}") format("woff2");\n  unicode-range: ${unicodeRange};\n}`;
};

await mkdir(styleDirectory, { recursive: true });
await mkdir(distAssetDirectory, { recursive: true });
await cp(resolve(sourceAssetDirectory, "fonts"), resolve(distAssetDirectory, "fonts"), {
  recursive: true,
});
await writeFile(
  resolve(distAssetDirectory, "font-manifest.json"),
  `${JSON.stringify(manifest, null, 2)}\n`,
);

const flex = manifest.fonts.filter((font) => font.family === "Google Sans Flex");
const code = manifest.fonts.filter((font) => font.family === "Google Sans Code");
await writeFile(resolve(styleDirectory, "fonts-sans.css"), `${flex.map(faceFor).join("\n\n")}\n`);
await writeFile(resolve(styleDirectory, "fonts-mono.css"), `${code.map(faceFor).join("\n\n")}\n`);
await writeFile(
  resolve(styleDirectory, "fonts.css"),
  '@import "./fonts-sans.css";\n@import "./fonts-mono.css";\n',
);

for (const font of manifest.fonts) {
  const output = await readFile(resolve(sourceAssetDirectory, "fonts", font.outputFile));
  if (sha256(output) !== font.outputSha256)
    throw new Error(`Font asset hash mismatch: ${font.outputFile}`);
}

console.log("Suna Themes package assets generated and font hashes verified.");
