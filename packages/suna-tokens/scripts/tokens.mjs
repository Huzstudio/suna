import { createHash } from "node:crypto";
import { approvedAccessibility } from "./approved-accessibility.mjs";
import { readSpecifications, verifySpecifications } from "./specifications.mjs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = path.join(packageRoot, "tokens/canonical.tokens.json");
const legacyPath = path.join(packageRoot, "tokens/legacy.tokens.json");
const schema = "https://www.designtokens.org/schemas/2025.10/format.json";
const categories = [
  "color",
  "typography",
  "spacing",
  "radius",
  "shadow",
  "border",
  "motion",
  "responsive",
  "z-index",
  "sizing",
  "opacity",
];
const specificationFiles = categories.map((category) => `suna-${category}-tokens.md`);

const clean = (value) =>
  value.replaceAll("\\|", "|").replaceAll("`", "").replace(/\s+/g, " ").trim();

export function normalizeCssName(tokenName) {
  const normalized = tokenName
    .normalize("NFKD")
    .toLowerCase()
    .replaceAll("/", "-")
    .replaceAll(".", "-")
    .replaceAll("_", "-")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  if (!normalized) throw new Error(`Token name has no CSS-safe characters: ${tokenName}`);
  return `--suna-${normalized}`;
}

function flattenDtcg(node, parts = [], inheritedType) {
  const result = [];
  if (!node || typeof node !== "object" || Array.isArray(node)) return result;
  const type = node.$type ?? inheritedType;
  if (Object.hasOwn(node, "$value")) {
    result.push({
      name: node.$extensions?.payhuz?.compatibilityName ?? parts.join("."),
      canonicalName: parts.join("."),
      type,
      value: node.$value,
      deprecated: node.$deprecated,
      source: node.$extensions?.payhuz?.source,
      section: node.$extensions?.payhuz?.section,
      sourceToken: node.$extensions?.payhuz?.sourceToken,
      modeValueShared: node.$extensions?.payhuz?.modeValueShared,
      extensions: node.$extensions?.payhuz,
    });
    return result;
  }
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith("$")) continue;
    result.push(...flattenDtcg(value, [...parts, key], type));
  }
  return result;
}

function projectedRecords(document) {
  const standard = flattenDtcg(document);
  const compatibility = Object.entries(
    document.$extensions?.payhuz?.compatibilityRecords ?? {},
  ).map(([name, { kind, value, deprecated, provenance, layer }]) => ({
    name,
    type: kind,
    layer,
    value,
    deprecated,
    source: provenance?.source,
    section: provenance?.section,
    sourceToken: provenance?.sourceToken,
    extensions: provenance,
  }));
  return [...standard, ...compatibility];
}

function sourceCategory(filename) {
  return filename.replace(/^suna-/, "").replace(/-tokens\.md$/, "");
}

function layerFor(category, section) {
  const lower = section.toLowerCase();
  if (lower.includes("primitive") || lower.includes("font family") || lower.includes("font size")) {
    return "primitive";
  }
  if (
    lower.includes("semantic") ||
    lower.includes("status") ||
    lower.includes("light & dark") ||
    lower.includes("financial colors") ||
    lower.includes("state layer") ||
    lower.includes("surface transparency") ||
    lower.includes("chart & data") ||
    lower.includes("loading & skeleton") ||
    lower.includes("shadow transparency") ||
    lower.includes("inner shadows") ||
    lower.includes("responsive spacing") ||
    lower.includes("responsive typography")
  ) {
    return "semantic";
  }
  if (
    lower.includes("component") ||
    lower.includes("button") ||
    lower.includes("input") ||
    lower.includes("card") ||
    lower.includes("table") ||
    lower.includes("dashboard") ||
    lower.includes("modal") ||
    lower.includes("popover") ||
    lower.includes("tooltip") ||
    lower.includes("command") ||
    lower.includes("responsive layering") ||
    lower.includes("avatar") ||
    lower.includes("drawer") ||
    lower.includes("toast") ||
    lower.includes("loading")
  ) {
    return "component";
  }
  return category === "color" ? "semantic" : "primitive";
}

function tokenPathFromRow(header, rawName) {
  const prefix = header.match(/\((?:Token\s*)?([^()]+)\)/i)?.[1]?.trim();
  const name = clean(rawName);
  return prefix && !name.includes("/") ? `${prefix}${name}` : name;
}

function safeSegment(value) {
  return (
    clean(value)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "value"
  );
}

function formatRawValue(header, raw, category, tokenName = "", section = "") {
  const value = clean(raw);
  const key = safeSegment(header);
  const number = Number(value);
  const numeric = value !== "" && Number.isFinite(number);
  const hexColor = value.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/i);
  if (hexColor) {
    const hex = `#${hexColor[1].toUpperCase()}`;
    const css = `${hex}${hexColor[2]?.toUpperCase() ?? ""}`;
    const components = [0, 2, 4].map(
      (index) => Number.parseInt(hexColor[1].slice(index, index + 2), 16) / 255,
    );
    const color = { colorSpace: "srgb", components };
    if (hexColor[2]) color.alpha = Number.parseInt(hexColor[2], 16) / 255;
    color.hex = hex;
    return { type: "color", value: color, css };
  }
  if (key === "css" && numeric && category === "opacity") {
    return { type: "number", value: number, css: String(number) };
  }
  if (
    category === "opacity" &&
    /shadow transparency/i.test(section) &&
    numeric &&
    /light|dark/i.test(header)
  ) {
    return { type: "number", value: number / 100, css: String(number / 100) };
  }
  if (numeric && category === "opacity" && /%/.test(header)) {
    return { type: "number", value: number / 100, css: String(number / 100) };
  }
  if (/%$/.test(value)) {
    const percent = Number(value.slice(0, -1));
    if (category === "opacity" && Number.isFinite(percent)) {
      return { type: "number", value: percent / 100, css: String(percent / 100) };
    }
    if (category === "typography" && /line-height/i.test(tokenName) && Number.isFinite(percent)) {
      return {
        type: "number",
        value: percent / 100,
        css: `${percent}%`,
        extensionType: "DTCG line-height multiplier",
      };
    }
    return { type: "string", value, css: value, extensionType: "percentage-or-css-value" };
  }
  if (/^-?\d+(?:\.\d+)?\s*(?:px|rem|vw|vh|dvh|svh|lvh|em|deg)$/i.test(value)) {
    const match = value.match(/^(-?\d+(?:\.\d+)?)\s*([a-z]+)$/i);
    const unit = match[2].toLowerCase();
    if (unit === "deg") return { type: "number", value: number, css: `${number}deg` };
    if (unit === "px" || unit === "rem") {
      return {
        type: "dimension",
        value: { value: Number(match[1]), unit },
        css: `${Number(match[1])}${unit}`,
      };
    }
    return { type: "string", value, css: value, extensionType: "viewport-dimension" };
  }
  if (numeric) {
    if (category === "typography" && /font\/weight/i.test(tokenName)) {
      return { type: "fontWeight", value: number, css: String(number) };
    }
    const unitHeader = clean(header).toLowerCase();
    if (unitHeader === "px" || unitHeader === "rem") {
      return {
        type: "dimension",
        value: { value: number, unit: unitHeader },
        css: `${number}${unitHeader}`,
      };
    }
    const dimensionHeaders =
      /px|width|height|size|padding|gap|offset|radius|thickness|blur|spread|stroke|target|overlap|inset|margin|gutter|span/i;
    const durationHeaders = /duration|delay|enter|exit|ms|stagger|iteration/i;
    const lowerPath = tokenName.toLowerCase();
    const responsiveDimension =
      category === "responsive" &&
      (/responsive spacing|dashboard layout|modal sizes|containers|container queries/i.test(
        section,
      ) ||
        /responsive typography/i.test(section) ||
        (section === "3. Grid" && /gutter|margin/i.test(lowerPath))) &&
      !/columns|span/i.test(lowerPath);
    const responsiveGridUnitless =
      category === "responsive" && section === "3. Grid" && !/gutter|margin/i.test(lowerPath);
    if (
      durationHeaders.test(header) ||
      (category === "motion" && /duration|delay|stagger/i.test(header))
    ) {
      return { type: "duration", value: { value: number, unit: "ms" }, css: `${number}ms` };
    }
    if (
      responsiveDimension ||
      (!responsiveGridUnitless && dimensionHeaders.test(`${header} ${tokenName}`))
    ) {
      return { type: "dimension", value: { value: number, unit: "px" }, css: `${number}px` };
    }
    return { type: "number", value: number, css: String(number) };
  }
  const bezier = value.match(
    /^(-?\d+(?:\.\d+)?)[, ]+(-?\d+(?:\.\d+)?)[, ]+(-?\d+(?:\.\d+)?)[, ]+(-?\d+(?:\.\d+)?)$/,
  );
  if (bezier) {
    const values = bezier.slice(1).map(Number);
    return { type: "cubicBezier", value: values, css: `cubic-bezier(${values.join(", ")})` };
  }
  if (value === "true" || value === "false") {
    const boolean = value === "true";
    return { type: "boolean", value: boolean, css: value };
  }
  return { type: "string", value, css: value };
}

function sourceNumber(field) {
  if (typeof field?.value === "number") return field.value;
  if (field?.value && typeof field.value === "object" && Number.isFinite(field.value.value))
    return field.value.value;
  const parsed = Number.parseFloat(field?.sourceValue ?? "");
  if (!Number.isFinite(parsed))
    throw new Error(`Expected a numeric source value, received ${field?.sourceValue ?? "<empty>"}`);
  return parsed;
}

function fieldsByName(row) {
  return Object.fromEntries(row.fields.map((field) => [field.name, field]));
}

function isFontFamilyCompositeRow(row) {
  return row.category === "typography" && row.section === "1. Font Family";
}

function buildCompositeTokens(rows) {
  const composites = [];
  const add = (name, type, value, source, section, sourceToken, extension = {}) => {
    composites.push({
      name,
      type,
      value,
      source,
      sourceToken,
      section,
      extensions: extension,
    });
  };

  for (const row of rows.filter(
    (item) => item.category === "typography" && item.section === "1. Font Family",
  )) {
    const fields = fieldsByName(row);
    const family = fields["font-family"]?.sourceValue;
    const fallback = fields.fallback?.sourceValue;
    if (family && fallback) {
      add(
        `primitive.typography.${row.sourceToken.split("/").map(safeSegment).join(".")}`,
        "fontFamily",
        [family, fallback],
        row.source,
        row.section,
        row.sourceToken,
      );
    }
  }

  const typographySections = new Set(["Display", "Heading", "Body", "Label", "Caption", "Code"]);
  for (const row of rows.filter(
    (item) => item.category === "typography" && typographySections.has(item.section),
  )) {
    const fields = fieldsByName(row);
    const size = sourceNumber(fields["size-px"]);
    const lineHeight = sourceNumber(fields["line-height-px"]);
    const letterSpacing = fields["letter-spacing"]?.sourceValue ?? "0%";
    const percentage = Number.parseFloat(letterSpacing);
    if (!Number.isFinite(percentage))
      throw new Error(`Invalid typography letter spacing at ${row.sourceToken}: ${letterSpacing}`);
    const family =
      row.section === "Code"
        ? ["Google Sans Code", "monospace"]
        : ["Google Sans Flex", "sans-serif"];
    const stylePath = row.sourceToken.split("/").map(safeSegment).join(".");
    add(
      `semantic.typography.${stylePath}`,
      "typography",
      {
        fontFamily: family,
        fontSize: { value: size, unit: "px" },
        fontWeight: sourceNumber(fields.weight),
        lineHeight: Number((lineHeight / size).toFixed(6)),
        letterSpacing: { value: Number(((size * percentage) / 100).toFixed(4)), unit: "px" },
      },
      row.source,
      row.section,
      row.sourceToken,
      { absoluteLineHeight: { value: lineHeight, unit: "px" }, sourceLetterSpacing: letterSpacing },
    );
  }

  const shadowGroups = new Map();
  for (const row of rows.filter(
    (item) => item.category === "shadow" && item.section === "1. Primitive Shadows",
  )) {
    const match = row.sourceToken.match(/^(?:[^/]+\/)?shadow\/([^/]+)(?:\/layer-(\d+))?$/);
    if (!match) continue;
    const [, shadowName, layerText = "1"] = match;
    if (shadowName === "none") continue;
    const fields = fieldsByName(row);
    const layer = {
      color: { colorSpace: "srgb", components: [0, 0, 0], alpha: 0, hex: "#000000" },
      offsetX: { value: 0, unit: "px" },
      offsetY: { value: sourceNumber(fields["y-px"]), unit: "px" },
      blur: { value: sourceNumber(fields["blur-px"]), unit: "px" },
      spread: { value: sourceNumber(fields["spread-px"]), unit: "px" },
      inset: false,
    };
    const layerIndex = Number(layerText) - 1;
    const group = shadowGroups.get(shadowName) ?? [];
    group[layerIndex] = {
      layer,
      lightOpacity: Number.parseFloat(fields["light-opacity"].sourceValue) / 100,
      darkOpacity: Number.parseFloat(fields["dark-opacity"].sourceValue) / 100,
      source: row,
    };
    shadowGroups.set(shadowName, group);
  }
  for (const [name, layers] of shadowGroups) {
    for (const mode of ["light", "dark"]) {
      const value = layers.map(({ layer, lightOpacity, darkOpacity }) => ({
        ...layer,
        color: { ...layer.color, alpha: mode === "light" ? lightOpacity : darkOpacity },
      }));
      const source = layers[0].source;
      add(
        `semantic.shadow.${mode}.${safeSegment(name)}`,
        "shadow",
        value,
        source.source,
        source.section,
        `shadow/${name}`,
      );
    }
  }
  const noneShadow = [
    {
      color: { colorSpace: "srgb", components: [0, 0, 0], alpha: 0, hex: "#000000" },
      offsetX: { value: 0, unit: "px" },
      offsetY: { value: 0, unit: "px" },
      blur: { value: 0, unit: "px" },
      spread: { value: 0, unit: "px" },
      inset: false,
    },
  ];
  for (const mode of ["light", "dark"])
    add(
      `semantic.shadow.${mode}.none`,
      "shadow",
      noneShadow,
      "suna-shadow-tokens.md",
      "1. Primitive Shadows",
      "shadow/none",
    );
  for (const row of rows.filter(
    (item) => item.category === "shadow" && item.section === "6. Inner Shadows",
  )) {
    for (const mode of ["light", "dark"]) {
      const css = fieldsByName(row)[`${mode}-css`]?.sourceValue ?? "none";
      const match = css.match(
        /^inset\s+(-?\d+(?:\.\d+)?)(?:px)?\s+(-?\d+(?:\.\d+)?)(px)\s+(-?\d+(?:\.\d+)?)(px)\s+rgba\(0,\s*0,\s*0,\s*([\d.]+)\)$/i,
      );
      const value = match
        ? [
            {
              color: {
                colorSpace: "srgb",
                components: [0, 0, 0],
                alpha: Number(match[6]),
                hex: "#000000",
              },
              offsetX: { value: Number(match[1]), unit: "px" },
              offsetY: { value: Number(match[2]), unit: match[3] },
              blur: { value: Number(match[4]), unit: match[5] },
              spread: { value: 0, unit: "px" },
              inset: true,
            },
          ]
        : noneShadow;
      add(
        `semantic.shadow.${mode}.inner.${row.sourceToken.split("/").at(-1)}`,
        "shadow",
        value,
        row.source,
        row.section,
        row.sourceToken,
        { sourceCss: css },
      );
    }
  }

  const easing = new Map();
  for (const row of rows.filter(
    (item) => item.category === "motion" && item.section === "Easing",
  )) {
    const values = row.fields.find((field) => field.type === "cubicBezier")?.value;
    if (values) easing.set(row.sourceToken.split("/").at(-1), values);
  }
  for (const row of rows.filter(
    (item) => item.category === "motion" && item.section === "Semantic motion",
  )) {
    const fields = fieldsByName(row);
    const easingName = fields.easing?.sourceValue;
    const timingFunction = easing.get(easingName);
    if (!timingFunction)
      throw new Error(`Missing easing primitive ${easingName} for ${row.sourceToken}`);
    add(
      `semantic.motion.${row.sourceToken.split("/").at(-1)}`,
      "transition",
      {
        duration: { value: sourceNumber(fields["duration-ms"]), unit: "ms" },
        delay: { value: 0, unit: "ms" },
        timingFunction,
      },
      row.source,
      row.section,
      row.sourceToken,
      { easingName },
    );
  }

  const colors = rows.filter(
    (item) => item.category === "border" && item.section === "3. Light & Dark colors",
  );
  const colorsByMode = new Map();
  for (const row of colors) {
    const fields = fieldsByName(row);
    const token = safeSegment(row.sourceToken.replace(/^border\//, ""));
    for (const mode of ["light", "dark"]) {
      const field = fields[mode];
      if (!field) continue;
      colorsByMode.set(`${mode}:${token}`, field.value);
    }
  }
  for (const row of rows.filter(
    (item) => item.category === "border" && item.section === "4. Semantic borders",
  )) {
    const fields = fieldsByName(row);
    const token = safeSegment(row.sourceToken.replace(/^border\/semantic\//, ""));
    const width = sourceNumber(fields["width-px"]);
    const style = fields.style?.sourceValue ?? "solid";
    const colorAlias = fields["color-alias"]?.sourceValue;
    if (!colorAlias) continue;
    for (const mode of ["light", "dark"]) {
      let primitive;
      if (colorAlias.startsWith("border/")) {
        const colorKey = safeSegment(colorAlias.replace(/^border\//, ""));
        if (!colorsByMode.has(`${mode}:${colorKey}`)) continue;
        primitive = `semantic.color.${mode}.border.${colorKey}`;
      } else if (colorAlias.startsWith("status/")) {
        primitive = `semantic.color.${mode}.${colorAlias.split("/").map(safeSegment).join(".")}`;
      } else if (colorAlias === "brand/primary") {
        primitive = "semantic.color.brand.primary";
      } else if (colorAlias === "transparent") {
        primitive = undefined;
      } else continue;
      const colorValue = primitive ? `{${primitive}}` : "#00000000";
      add(
        `semantic.border.${mode}.${token}`,
        "border",
        { color: colorValue, width: { value: width, unit: "px" }, style },
        row.source,
        row.section,
        row.sourceToken,
        { mode, colorAlias },
      );
    }
  }
  return composites;
}

function extensionRows(document) {
  const candidates = [];
  for (const table of document.$extensions.payhuz.specificationTables) {
    const category = sourceCategory(table.source);
    if (table.classification !== "normative-table") continue;
    const header = table.headers.map(clean);
    for (const [rowIndex, cells] of table.rows.entries()) {
      if (cells.every((cell) => /^[-:]+$/.test(clean(cell))) || /^-+$/.test(clean(cells[0] ?? "")))
        continue;
      const tokenPath = tokenPathFromRow(header[0] ?? "", cells[0] ?? "");
      if (
        !tokenPath ||
        /^(token(?: or row)?|value(?: or alias)?|component|variant|property|collection|frame|group)$/i.test(
          tokenPath,
        )
      )
        continue;
      candidates.push({
        table,
        category,
        header,
        cells,
        tokenPath,
        sourceRow: rowIndex + 1,
        sourceLabel: clean(cells[0] ?? ""),
      });
    }
  }
  const counts = new Map();
  for (const candidate of candidates) {
    const key = `${candidate.category}:${candidate.tokenPath.toLowerCase()}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const rows = [];
  for (const {
    table,
    category,
    header,
    cells,
    tokenPath: originalTokenPath,
    sourceRow,
    sourceLabel,
  } of candidates) {
    let tokenPath = originalTokenPath;
    const hasExplicitPath = tokenPath.includes("/");
    const repeated = (counts.get(`${category}:${tokenPath.toLowerCase()}`) ?? 0) > 1;
    if (!hasExplicitPath || repeated) {
      const sectionScope = safeSegment(table.section.replace(/^\d+\.\s*/, ""));
      tokenPath = `${sectionScope}/${tokenPath}`;
    }
    if (repeated && table.headers.some((value) => /layer|katman/i.test(value))) {
      const layerIndex = table.headers.findIndex((value) => /layer|katman/i.test(value));
      tokenPath = `${tokenPath}/layer-${safeSegment(cells[layerIndex] ?? "1")}`;
    }
    const layer = layerFor(category, table.section);
    const sourceScope = table.section.toLowerCase().includes("responsive layering")
      ? "responsive."
      : "";
    const base = `${layer}.${category}.${sourceScope}${tokenPath
      .split("/")
      .map(safeSegment)
      .join(".")}`;
    const sourceToken = tokenPath;
    const fields = [];
    for (let index = 1; index < cells.length; index += 1) {
      const fieldName = safeSegment(header[index] ?? `value-${index}`);
      const sourceValue = clean(cells[index]);
      if (["---", "—", "–", "-"].includes(sourceValue)) continue;
      const normalization = document.$extensions.payhuz.normalizations?.find(
        (item) =>
          item.source === table.source &&
          item.section === table.section &&
          item.sourceToken === tokenPath &&
          item.field === fieldName,
      );
      if (normalization && normalization.from !== sourceValue) {
        throw new Error(
          `Normalization source mismatch for ${table.source} § ${table.section} ${tokenPath}.${fieldName}`,
        );
      }
      const effectiveValue = normalization?.to ?? sourceValue;
      const formatted = formatRawValue(
        header[index] ?? "value",
        effectiveValue,
        category,
        tokenPath,
        table.section,
      );
      fields.push({
        name: fieldName,
        ...formatted,
        sourceValue,
        effectiveSourceValue: effectiveValue,
        sourceHeader: header[index],
        normalization: normalization?.reason,
      });
    }
    if (fields.length === 0) continue;
    rows.push({
      name: base,
      category,
      layer,
      source: table.source,
      section: table.section,
      sourceToken,
      sourceRow,
      sourceLabel,
      fields,
    });
  }
  return rows;
}

function colorCssValue(value) {
  if (typeof value === "string") return value;
  if (value?.colorSpace === "srgb" && Array.isArray(value.components)) {
    const hex = value.hex?.toUpperCase();
    if (value.alpha !== undefined && value.alpha < 1) {
      return `rgb(${value.components.map((part) => Math.round(part * 255)).join(" ")} / ${value.alpha})`;
    }
    return hex ?? `rgb(${value.components.map((part) => Math.round(part * 255)).join(" ")})`;
  }
  return value;
}

function cssValueForToken(token, value) {
  if (token.type === "dimension") return `${value.value}${value.unit}`;
  if (token.type === "duration") return `${value.value}${value.unit}`;
  if (token.type === "fontFamily" && Array.isArray(value)) return value.join(", ");
  if (token.type === "typography") {
    const absoluteLineHeight = token.extensions?.absoluteLineHeight;
    const lineHeight = absoluteLineHeight
      ? `${absoluteLineHeight.value}${absoluteLineHeight.unit}`
      : String(value.lineHeight);
    return `${value.fontWeight} ${value.fontSize.value}${value.fontSize.unit}/${lineHeight} ${value.fontFamily.map((family) => (family.includes(" ") ? `"${family}"` : family)).join(", ")}`;
  }
  if (token.type === "shadow") {
    const layers = value.map((layer) => {
      if (
        layer.color.alpha === 0 &&
        layer.offsetX.value === 0 &&
        layer.offsetY.value === 0 &&
        layer.blur.value === 0 &&
        layer.spread.value === 0
      )
        return "none";
      return `${layer.inset ? "inset " : ""}${layer.offsetX.value}${layer.offsetX.unit} ${layer.offsetY.value}${layer.offsetY.unit} ${layer.blur.value}${layer.blur.unit} ${layer.spread.value}${layer.spread.unit} ${colorCssValue(layer.color)}`;
    });
    return layers.every((layer) => layer === "none") ? "none" : layers.join(", ");
  }
  if (token.type === "border")
    return `${value.width.value}${value.width.unit} ${value.style} ${colorCssValue(value.color)}`;
  if (token.type === "transition")
    return `${value.duration.value}${value.duration.unit} cubic-bezier(${value.timingFunction.join(", ")})`;
  if (token.type === "color") return colorCssValue(value);
  if (token.type === "cubicBezier") return `cubic-bezier(${value.join(", ")})`;
  return typeof value === "string" ? value : JSON.stringify(value);
}

function legacyCssValue(token) {
  if (
    token.type === "color" &&
    token.value &&
    typeof token.value === "object" &&
    typeof token.value.hex === "string"
  ) {
    return token.value.hex;
  }
  return cssValueForToken(token, token.value);
}

function colorChannels(value) {
  if (typeof value === "string") {
    const match = value.match(/^#([\da-f]{6})([\da-f]{2})?$/i);
    if (!match) throw new Error(`Unsupported color value for contrast calculation: ${value}`);
    const [, rgb, alphaHex] = match;
    return {
      channels: [0, 2, 4].map((offset) => Number.parseInt(rgb.slice(offset, offset + 2), 16) / 255),
      alpha: alphaHex ? Number.parseInt(alphaHex, 16) / 255 : 1,
    };
  }
  if (
    value?.colorSpace === "srgb" &&
    Array.isArray(value.components) &&
    value.components.length === 3
  ) {
    return { channels: value.components, alpha: value.alpha ?? 1 };
  }
  throw new Error(
    `Unsupported DTCG color value for contrast calculation: ${JSON.stringify(value)}`,
  );
}

function compositeColor(foreground, background) {
  const front = colorChannels(foreground);
  const back = colorChannels(background);
  return front.channels.map(
    (channel, index) => channel * front.alpha + back.channels[index] * (1 - front.alpha),
  );
}

function relativeLuminance(channels) {
  const linear = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(first, second) {
  const firstLum = relativeLuminance(first);
  const secondLum = relativeLuminance(second);
  return (Math.max(firstLum, secondLum) + 0.05) / (Math.min(firstLum, secondLum) + 0.05);
}

function accessibilityReport(model) {
  const checks = [];
  const chartPairwise = [];
  const colors = model.dtcgResolved;
  const add = (label, foregroundPath, backgroundPath, threshold, criterion, intent) => {
    const foreground = colors[foregroundPath];
    const background = colors[backgroundPath];
    if (!foreground || !background) {
      checks.push({
        label,
        foreground: foregroundPath,
        background: backgroundPath,
        criterion,
        threshold,
        status: "unverified",
        reason: "Required token reference is missing.",
      });
      return;
    }
    const ratio = contrastRatio(
      compositeColor(foreground, background),
      colorChannels(background).channels,
    );
    checks.push({
      label,
      foreground: foregroundPath,
      background: backgroundPath,
      criterion,
      intent,
      threshold,
      ratio: Number(ratio.toFixed(2)),
      status: ratio >= threshold ? "pass" : "below-threshold",
    });
  };
  for (const mode of ["light", "dark"]) {
    const prefix = `semantic.color.${mode}`;
    for (const role of ["primary", "secondary", "tertiary", "placeholder", "link"]) {
      add(
        `${mode} ${role} text on default`,
        `${prefix}.foreground.${role}`,
        `${prefix}.background.default`,
        4.5,
        "WCAG 2.2 SC 1.4.3",
        "Text use; conservative normal-text threshold.",
      );
    }
    for (const state of ["success", "error", "warning", "info", "pending", "neutral"]) {
      add(
        `${mode} ${state} status text`,
        `${prefix}.status.${state}.foreground`,
        `${prefix}.status.${state}.background`,
        4.5,
        "WCAG 2.2 SC 1.4.3",
        "Status foreground used as text.",
      );
      add(
        `${mode} ${state} on solid`,
        `${prefix}.status.${state}.on-solid`,
        `${prefix}.status.${state}.solid`,
        4.5,
        "WCAG 2.2 SC 1.4.3",
        "Text on the specified solid status fill.",
      );
    }
    for (const status of [
      "succeeded",
      "failed",
      "pending",
      "processing",
      "authorized",
      "refunded",
      "partial-refund",
      "canceled",
      "disputed",
      "expired",
    ]) {
      add(
        `${mode} payment ${status} text`,
        `${prefix}.payment.${status}`,
        `${prefix}.background.default`,
        4.5,
        "WCAG 2.2 SC 1.4.3",
        "Payment status used as text; public status names remain independent.",
      );
    }
    for (const surface of ["background.canvas", "background.default", "surface.default"]) {
      add(
        `${mode} interactive control boundary on ${surface}`,
        `${prefix}.border.interactive`,
        `${prefix}.${surface}`,
        3,
        "WCAG 2.2 SC 1.4.11",
        "Identifying boundary of an active interactive control.",
      );
      add(
        `${mode} focus indicator on ${surface}`,
        `${prefix}.border.focus`,
        `${prefix}.${surface}`,
        3,
        "WCAG 2.2 SC 1.4.11",
        "Focus indicator non-text contrast.",
      );
      for (const border of ["default", "subtle", "strong"]) {
        add(
          `${mode} ${border} control boundary on ${surface}`,
          `${prefix}.border.${border}`,
          `${prefix}.${surface}`,
          3,
          "WCAG 2.2 SC 1.4.11",
          "Conditional finding: decorative border roles may only identify the component when rendered contrast meets 3:1.",
        );
      }
    }
    const chartPaths = Array.from(
      { length: 8 },
      (_, index) => `${prefix}.chart.${String(index + 1).padStart(2, "0")}`,
    );
    for (const chart of chartPaths) {
      for (const surface of ["background.canvas", "background.default", "surface.default"]) {
        add(
          `${mode} ${chart.split(".").at(-1)} chart mark on ${surface}`,
          chart,
          `${prefix}.${surface}`,
          3,
          "WCAG 2.2 SC 1.4.11",
          "Chart mark against the specified surface; series must also be distinguished by more than color where needed.",
        );
      }
    }
    for (let left = 0; left < chartPaths.length; left += 1) {
      for (let right = left + 1; right < chartPaths.length; right += 1) {
        const first = colors[chartPaths[left]];
        const second = colors[chartPaths[right]];
        const ratio = contrastRatio(colorChannels(first).channels, colorChannels(second).channels);
        chartPairwise.push({
          mode,
          first: chartPaths[left].split(".").at(-1),
          second: chartPaths[right].split(".").at(-1),
          ratio: Number(ratio.toFixed(2)),
          meets3To1: ratio >= 3,
        });
      }
    }
  }
  const unverified = checks.filter((check) => check.status === "unverified");
  const belowThreshold = checks.filter((check) => check.status === "below-threshold");
  return {
    standard: "WCAG 2.2 AA",
    scope:
      "Named foreground/background and non-text pairs from the canonical specifications; this is not a full rendered component audit.",
    checks,
    chartPairwise,
    summary: {
      checked: checks.length,
      passed: checks.filter((check) => check.status === "pass").length,
      belowThreshold: belowThreshold.length,
      unverified: unverified.length,
      chartPairwiseBelow3To1: chartPairwise.filter((item) => !item.meets3To1).length,
    },
    note: "Disabled states are excluded from failure classification because WCAG 2.2 SC 1.4.3 and 1.4.11 exempt inactive components. Overlay, state-layer, chart-on-card, focus-on-arbitrary-surface, and rendered component combinations need consumer-specific verification. Pairwise chart ratios are reported as a diagnostic; chart encodings still require labels, patterns, or other non-color cues as appropriate.",
  };
}

function resolveSpecificationAliases(aliases, rows, values) {
  const resolved = [];
  for (const alias of aliases.filter((item) => item.kind === "specification-alias")) {
    const targetByMode = {};
    const directTargets = [];
    if (alias.to.startsWith("border/")) {
      for (const mode of ["light", "dark"])
        directTargets.push([
          mode,
          `semantic.color.${mode}.border.${safeSegment(alias.to.slice("border/".length))}`,
        ]);
    } else if (alias.to.startsWith("status/")) {
      for (const mode of ["light", "dark"])
        directTargets.push([
          mode,
          `semantic.color.${mode}.${alias.to.split("/").map(safeSegment).join(".")}`,
        ]);
    } else if (alias.to === "brand/primary") {
      directTargets.push(["shared", "semantic.color.brand.primary"]);
    } else if (alias.to.startsWith("shadow/")) {
      for (const mode of ["light", "dark"])
        directTargets.push([
          mode,
          `semantic.shadow.${mode}.${safeSegment(alias.to.slice("shadow/".length))}`,
        ]);
    } else {
      const aliasRow = rows.find(
        (row) =>
          row.sourceLabel.toLowerCase() === alias.to.toLowerCase() && row.layer === "primitive",
      );
      if (aliasRow) {
        const preferredField = alias.to.startsWith("spacing/")
          ? "rem"
          : alias.to.startsWith("radius/")
            ? "px"
            : alias.to.startsWith("opacity/")
              ? "css"
              : undefined;
        const field =
          aliasRow.fields.find((item) => item.name === preferredField) ?? aliasRow.fields[0];
        if (field) directTargets.push(["shared", `${aliasRow.name}.${field.name}`]);
      }
    }
    for (const [mode, target] of directTargets) {
      const targetValue = values.get(target)?.value;
      if (targetValue === undefined) continue;
      targetByMode[mode] = { token: target, value: targetValue };
    }
    resolved.push({
      from: alias.from,
      sourceValue: alias.to,
      source: alias.source,
      section: alias.section,
      targetByMode,
      status:
        directTargets.length > 0 && Object.keys(targetByMode).length === directTargets.length
          ? "resolved"
          : "unresolved",
    });
  }
  return resolved;
}

function validateSpecificationValues(document, model) {
  for (const table of document.$extensions.payhuz.specificationTables) {
    const lowerSection = table.section.toLowerCase();
    if (
      /primitive spacing|primitive radius|primitive size tokens|primitive widths/.test(lowerSection)
    ) {
      const pxIndex = table.headers.findIndex((header) => /^px$/i.test(clean(header)));
      const remIndex = table.headers.findIndex((header) => /^rem$/i.test(clean(header)));
      if (pxIndex >= 0 && remIndex >= 0) {
        for (const cells of table.rows) {
          const px = Number(clean(cells[pxIndex]));
          const rem = Number(clean(cells[remIndex]));
          if (Number.isFinite(px) && Number.isFinite(rem) && Math.abs(px - rem * 16) > 1e-9) {
            throw new Error(
              `px/rem mismatch in ${table.source} § ${table.section}: ${px}px != ${rem}rem at 16px root`,
            );
          }
        }
      }
    }
    if (table.source === "suna-opacity-tokens.md") {
      const percentIndex = table.headers.findIndex((header) => /percentage/i.test(header));
      const alphaIndex = table.headers.findIndex((header) => /hex alpha/i.test(header));
      if (percentIndex >= 0 && alphaIndex >= 0) {
        for (const cells of table.rows) {
          const percent = Number.parseFloat(clean(cells[percentIndex]));
          const alphaHex = clean(cells[alphaIndex]).match(/([\da-f]{2})$/i)?.[1];
          if (
            Number.isFinite(percent) &&
            alphaHex &&
            Math.round((percent / 100) * 255) !== Number.parseInt(alphaHex, 16)
          ) {
            throw new Error(
              `Opacity HEX alpha mismatch in ${table.source} § ${table.section}: ${cells[percentIndex]} vs ${cells[alphaIndex]}`,
            );
          }
        }
      }
    }
  }
  const light = new Set(
    model.dtcg
      .filter((token) => token.name.startsWith("semantic.color.light."))
      .map((token) => token.name.replace("semantic.color.light.", "")),
  );
  const dark = new Set(
    model.dtcg
      .filter((token) => token.name.startsWith("semantic.color.dark."))
      .map((token) => token.name.replace("semantic.color.dark.", "")),
  );
  const unpaired = [...light]
    .filter((name) => !dark.has(name))
    .concat([...dark].filter((name) => !light.has(name)));
  if (unpaired.length)
    throw new Error(`Light/dark semantic color parity mismatch: ${unpaired.join(", ")}`);
  const breakpoints = model.rows.find(
    (row) =>
      row.category === "responsive" &&
      row.section === "1. Primitive breakpoints" &&
      row.sourceToken === "breakpoint/xs",
  )?.fields;
  if (!breakpoints) throw new Error("Missing responsive breakpoint table");
  const breakpointNames = ["xs", "sm", "md", "lg", "xl", "2xl"];
  const breakpointValues = breakpointNames.map((name) => {
    const row = model.rows.find(
      (item) => item.category === "responsive" && item.sourceToken === `breakpoint/${name}`,
    );
    const field = row?.fields.find((item) => item.name === "px");
    if (!field) throw new Error(`Missing responsive breakpoint/${name}`);
    return field.value.value;
  });
  if (breakpointValues.some((value, index) => index > 0 && value <= breakpointValues[index - 1])) {
    throw new Error(
      `Responsive breakpoints are not strictly increasing: ${breakpointValues.join(", ")}`,
    );
  }
}

function resolveDtcg(records) {
  const byName = new Map(records.map((record) => [record.name, record]));
  const cache = new Map();
  const active = new Set();
  function resolve(name) {
    if (cache.has(name)) return cache.get(name);
    const record = byName.get(name);
    if (!record) throw new Error(`Missing DTCG reference: ${name}`);
    if (active.has(name))
      throw new Error(`Circular DTCG reference: ${[...active, name].join(" -> ")}`);
    active.add(name);
    const resolveValue = (value) => {
      if (typeof value === "string" && /^\{[^{}]+\}$/.test(value))
        return resolve(value.slice(1, -1));
      if (Array.isArray(value)) return value.map(resolveValue);
      if (value && typeof value === "object")
        return Object.fromEntries(
          Object.entries(value).map(([key, part]) => [key, resolveValue(part)]),
        );
      return value;
    };
    const resolved = resolveValue(record.value);
    active.delete(name);
    cache.set(name, resolved);
    return resolved;
  }
  for (const record of records) resolve(record.name);
  return { resolve, byName };
}

function validateDtcgValue(token, pathName) {
  if (!token.type) throw new Error(`Missing $type for ${pathName}`);
  const value = token.value;
  if (typeof value === "string" && /^\{[^{}]+\}$/.test(value)) return;
  if (
    token.type === "color" &&
    (!value ||
      typeof value !== "object" ||
      value.colorSpace !== "srgb" ||
      !Array.isArray(value.components) ||
      value.components.length !== 3 ||
      value.components.some(
        (component) => !Number.isFinite(component) || component < 0 || component > 1,
      ) ||
      (value.alpha !== undefined &&
        (!Number.isFinite(value.alpha) || value.alpha < 0 || value.alpha > 1)))
  ) {
    throw new Error(`Invalid sRGB color value for ${pathName}`);
  }
  if (
    token.type === "dimension" &&
    (!value || !Number.isFinite(value.value) || !["px", "rem"].includes(value.unit))
  ) {
    throw new Error(`Invalid DTCG dimension for ${pathName}`);
  }
  if (
    token.type === "duration" &&
    (!value || !Number.isFinite(value.value) || !["ms", "s"].includes(value.unit))
  ) {
    throw new Error(`Invalid DTCG duration for ${pathName}`);
  }
  if (
    token.type === "fontFamily" &&
    !(typeof value === "string" && value.length > 0) &&
    !(
      Array.isArray(value) &&
      value.length > 0 &&
      value.every((family) => typeof family === "string")
    )
  ) {
    throw new Error(`Invalid DTCG fontFamily for ${pathName}`);
  }
  if (token.type === "fontWeight" && !Number.isFinite(value) && typeof value !== "string") {
    throw new Error(`Invalid DTCG fontWeight for ${pathName}`);
  }
  if (
    token.type === "cubicBezier" &&
    (!Array.isArray(value) || value.length !== 4 || value.some((part) => !Number.isFinite(part)))
  ) {
    throw new Error(`Invalid cubicBezier for ${pathName}`);
  }
  if (
    token.type === "typography" &&
    (!value ||
      !Array.isArray(value.fontFamily) ||
      !Number.isFinite(value.fontSize?.value) ||
      !Number.isFinite(value.fontWeight) ||
      !Number.isFinite(value.lineHeight) ||
      !Number.isFinite(value.letterSpacing?.value))
  ) {
    throw new Error(`Invalid DTCG typography composite for ${pathName}`);
  }
  if (
    token.type === "shadow" &&
    (!Array.isArray(value) ||
      value.some(
        (item) => !item.color || !item.offsetX || !item.offsetY || !item.blur || !item.spread,
      ))
  ) {
    throw new Error(`Invalid DTCG shadow composite for ${pathName}`);
  }
  if (token.type === "border" && (!value || !value.color || !value.width || !value.style)) {
    throw new Error(`Invalid DTCG border composite for ${pathName}`);
  }
  if (
    token.type === "transition" &&
    (!value ||
      !value.duration ||
      !value.delay ||
      !Array.isArray(value.timingFunction) ||
      value.timingFunction.length !== 4)
  ) {
    throw new Error(`Invalid DTCG transition composite for ${pathName}`);
  }
}

export function buildModel(document, legacyDocument) {
  if (document.$schema !== schema || legacyDocument.$schema !== schema) {
    throw new Error(`Both DTCG sources must declare ${schema}`);
  }
  if (!Array.isArray(document.$extensions?.payhuz?.specificationTables)) {
    throw new Error("Missing versioned Payhuz specificationTables extension");
  }
  const extension = document.$extensions.payhuz;
  if (extension.format !== "DTCG Format Module 2025.10") {
    throw new Error("Canonical extension must identify DTCG Format Module 2025.10");
  }
  if (extension.specificationTableSchema?.version !== 1) {
    throw new Error("Unsupported Payhuz specification table extension schema");
  }
  for (const table of extension.specificationTables) {
    if (!specificationFiles.includes(table.source))
      throw new Error(`Unknown specification source: ${table.source}`);
    if (!Array.isArray(table.headers) || !Array.isArray(table.rows) || !table.section) {
      throw new Error(
        `Invalid specification table record: ${table.source} § ${table.section ?? "?"}`,
      );
    }
    if (!["normative-table", "guidance-or-validation"].includes(table.classification)) {
      throw new Error(`Invalid classification in ${table.source} § ${table.section}`);
    }
  }
  const sourceDtcg = projectedRecords(document);
  const legacyDtcg = projectedRecords(legacyDocument);
  const rows = extensionRows(document);
  const composites = buildCompositeTokens(rows).map((token) => ({
    name: token.name,
    type: token.type,
    value: token.value,
    source: token.source,
    sourceToken: token.sourceToken,
    section: token.section,
    extensions: token.extensions,
  }));
  const sourceByName = new Map(sourceDtcg.map((token) => [token.name, token]));
  for (const composite of composites) {
    const canonical = sourceByName.get(composite.name);
    if (!canonical) throw new Error(`Missing canonical DTCG composite ${composite.name}`);
    if (
      canonical.type !== composite.type ||
      JSON.stringify(canonical.value) !== JSON.stringify(composite.value)
    ) {
      throw new Error(
        `Canonical DTCG composite does not match its source fields: ${composite.name}`,
      );
    }
  }
  const dtcg = sourceDtcg;
  const resolver = resolveDtcg([...dtcg, ...legacyDtcg]);
  for (const token of [...dtcg, ...legacyDtcg]) {
    validateDtcgValue(token, token.name);
    if (typeof token.value === "string" && /^\{[^{}]+\}$/.test(token.value)) {
      const reference = token.value.slice(1, -1);
      const target = resolver.byName.get(reference);
      if (token.type !== target.type) {
        throw new Error(
          `DTCG alias type mismatch ${token.name} (${token.type}) -> ${reference} (${target.type})`,
        );
      }
    }
  }
  const values = new Map();
  const sources = new Map();
  const cssNames = new Map();
  const aliases = [];

  for (const token of dtcg) {
    const value = resolver.resolve(token.name);
    const canonical = token.name;
    const item = {
      type: token.type,
      value,
      source: token.source,
      layer: token.layer ?? (token.canonicalName ?? token.name).split(".")[0],
      category: token.name.split(".")[1],
    };
    item.css = cssValueForToken(token, value);
    values.set(canonical, item);
    sources.set(canonical, [
      {
        source: token.source ?? "canonical.tokens.json",
        section: token.section,
        token: token.sourceToken ?? token.name,
      },
    ]);
    if (typeof token.value === "string" && /^\{[^{}]+\}$/.test(token.value))
      aliases.push({ from: token.name, to: token.value.slice(1, -1), kind: "dtcg" });
  }

  for (const row of rows) {
    const sourceList = sources.get(row.name) ?? [];
    sourceList.push({ source: row.source, section: row.section, token: row.sourceToken });
    sources.set(row.name, sourceList);
    const rowValue = {};
    if (isFontFamilyCompositeRow(row)) {
      const composite = sourceByName.get(row.name);
      const fields = fieldsByName(row);
      const expected = [fields["font-family"]?.sourceValue, fields.fallback?.sourceValue];
      if (
        composite?.type !== "fontFamily" ||
        JSON.stringify(composite.value) !== JSON.stringify(expected)
      ) {
        throw new Error(
          `Canonical font family composite does not match ${row.source} § ${row.section}`,
        );
      }
      continue;
    }
    for (const field of row.fields) {
      const fieldName = `${row.name}.${field.name}`;
      const result = {
        type: field.type,
        value: field.value,
        source: row.source,
        layer: values.get(fieldName)?.layer ?? row.layer,
        category: row.category,
        css: field.css,
        extensionType: field.extensionType,
      };
      const old = values.get(fieldName);
      if (!old) {
        throw new Error(
          `Specification mapping has no canonical DTCG token ${fieldName} from ${row.source} § ${row.section}`,
        );
      }
      if (old.type !== result.type || JSON.stringify(old.value) !== JSON.stringify(result.value)) {
        throw new Error(
          `Conflicting duplicate token ${fieldName} from ${row.source} § ${row.section} (${row.sourceToken}); existing=${JSON.stringify(old.value)} next=${JSON.stringify(result.value)}`,
        );
      }
      values.set(fieldName, result);
      rowValue[field.name] = field.value;
      const cssName = normalizeCssName(fieldName);
      const previous = cssNames.get(cssName);
      if (previous && previous !== fieldName)
        throw new Error(`CSS name collision ${cssName}: ${previous} and ${fieldName}`);
      cssNames.set(cssName, fieldName);
      if (
        field.type === "string" &&
        /(?:alias|reference)/i.test(field.sourceHeader ?? "") &&
        /^(?:[\w-]+\/)+[\w.-]+$/.test(field.sourceValue ?? "")
      ) {
        aliases.push({
          from: fieldName,
          to: field.sourceValue,
          kind: "specification-alias",
          source: row.source,
          section: row.section,
        });
      }
    }
    row.resolvedValues = rowValue;
  }

  // The only exact duplicate token path in source tables is a repeated provenance row.
  const tokenNames = [...values.keys()].sort();
  for (const name of tokenNames) {
    const cssName = normalizeCssName(name);
    const previous = cssNames.get(cssName);
    if (previous && previous !== name)
      throw new Error(`CSS name collision ${cssName}: ${previous} and ${name}`);
    cssNames.set(cssName, name);
  }

  const categoryValues = Object.fromEntries(categories.map((category) => [category, {}]));
  const resolved = {};
  for (const name of tokenNames) {
    const item = values.get(name);
    const category = item.category;
    if (categoryValues[category]) categoryValues[category][name] = item.value;
    resolved[name] = item.value;
  }
  const coverage = [];
  for (const table of document.$extensions.payhuz.specificationTables) {
    const validRows = table.rows
      .map((cells, index) => ({ cells, sourceRow: index + 1 }))
      .filter(({ cells }) => {
        const first = clean(cells[0] ?? "");
        return (
          first &&
          !/^[-:]+$/.test(first) &&
          !/^(token(?: or row)?|value(?: or alias)?|component|variant|property|collection|frame|group)$/i.test(
            first,
          )
        );
      });
    coverage.push({
      source: table.source,
      section: table.section,
      classification: table.classification,
      reason:
        table.classification === "guidance-or-validation"
          ? "Retained as source guidance or a validation statement; no runtime token value is inferred."
          : undefined,
      rows: validRows.map(({ cells, sourceRow }) => {
        const sourceToken = clean(cells[0] ?? "");
        const sourceRows = rows.filter(
          (row) =>
            row.source === table.source &&
            row.section === table.section &&
            row.sourceRow === sourceRow,
        );
        const canonicalTokens = sourceRows.flatMap((row) =>
          isFontFamilyCompositeRow(row)
            ? []
            : row.fields.map((field) => `${row.name}.${field.name}`),
        );
        const sourceComposites = dtcg.filter(
          (token) =>
            token.section === table.section &&
            token.source === table.source &&
            token.sourceToken?.toLowerCase() === sourceToken.toLowerCase(),
        );
        canonicalTokens.push(...sourceComposites.map((token) => token.name));
        return {
          row: sourceRow,
          sourceToken,
          migrated: table.classification === "normative-table" && canonicalTokens.length > 0,
          ...(canonicalTokens.length ? { canonicalTokens } : {}),
          ...(!canonicalTokens.length
            ? {
                reason:
                  table.classification === "guidance-or-validation"
                    ? "Guidance, example, validation note, or future component behavior remains in the original specification."
                    : "No canonical token mapping was produced; validation requires review.",
              }
            : {}),
        };
      }),
    });
  }
  coverage.push({
    source: "suna-color-tokens.md",
    section: "Primitive, brand, semantic, status, financial and chart color tables",
    classification: "typed-dtcg-tokens",
    rows: dtcg
      .filter((token) => token.source === "suna-color-tokens.md")
      .map((token) => ({
        sourceToken: token.sourceToken ?? token.name,
        canonicalToken: token.name,
        migrated: true,
      })),
  });

  const categoryCounts = Object.fromEntries(
    categories.map((category) => [
      category,
      tokenNames.filter((name) => values.get(name)?.category === category).length,
    ]),
  );
  const layerCounts = Object.fromEntries(
    ["primitive", "semantic", "component"].map((layer) => [
      layer,
      tokenNames.filter((name) => values.get(name)?.layer === layer).length,
    ]),
  );
  const dtcgResolved = Object.fromEntries(
    dtcg.map((token) => [token.name, resolver.resolve(token.name)]),
  );
  const accessibility = accessibilityReport({ dtcgResolved });
  const specificationAliases = resolveSpecificationAliases(aliases, rows, values);
  return {
    dtcg,
    legacyDtcg,
    rows,
    values,
    sources,
    aliases,
    specificationAliases,
    tokenNames,
    categoryValues,
    categoryCounts,
    layerCounts,
    resolved,
    dtcgResolved,
    accessibility,
    coverage,
    cssNames,
  };
}

function jsLiteral(value) {
  return JSON.stringify(value, null, 2);
}

function generatedTypeScript(model, legacyDocument) {
  const entries = Object.fromEntries(
    model.tokenNames.map((name) => [
      name,
      model.values.get(name).css ?? model.values.get(name).value,
    ]),
  );
  const legacy = {};
  for (const item of projectedRecords(legacyDocument))
    legacy[item.name.replace(/^legacy\./, "")] = legacyCssValue(item);
  return [
    `export const tokenValues = ${jsLiteral(entries)} as const;`,
    "export type TokenName = keyof typeof tokenValues;",
    "export type TokenValue = (typeof tokenValues)[TokenName];",
    `export const tokenNames = ${jsLiteral(model.tokenNames)} as const satisfies readonly TokenName[];`,
    `export const legacyTokens = ${jsLiteral(legacy)} as const;`,
    "export type LegacyToken = keyof typeof legacyTokens;",
    "export function tokenVariable(token: LegacyToken): `var(--suna-${LegacyToken})`;",
    "export function tokenVariable(token: TokenName | LegacyToken): `var(--suna-${string})`;",
    "export function tokenVariable(token: TokenName | LegacyToken): `var(--suna-${string})` {",
    "  const normalized = token.toLowerCase().replaceAll('/', '-').replaceAll('.', '-').replaceAll('_', '-').replace(/[^a-z0-9-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');",
    "  return `var(--suna-${normalized})`;",
    "}",
    "",
  ].join("\n");
}

function cssDeclaration(name, value) {
  // Source prose can contain semicolons. Preserve the text as one CSS string.
  const serialized =
    typeof value === "string" && value.includes(";")
      ? `"${value.replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"`
      : value;
  return `  ${name}: ${serialized};`;
}

function uniqueDeclarations(declarations) {
  // Keep the last occurrence so identical declarations cannot change cascade order.
  return Array.from(new Set(declarations.toReversed())).reverse();
}

function cssForModel(model, legacyDocument, mode = undefined) {
  const blocks = [];
  const base = [];
  const light = [];
  const dark = [];
  for (const token of model.dtcg) {
    const value = token.value;
    if (typeof value === "string" && /^\{[^{}]+\}$/.test(value)) {
      base.push(`  ${normalizeCssName(token.name)}: var(${normalizeCssName(value.slice(1, -1))});`);
      const themed = token.name.match(/^semantic\.color\.(light|dark)\.(.+)$/);
      if (themed) {
        const [, tokenMode, role] = themed;
        const destination = tokenMode === "light" ? light : dark;
        if (mode)
          destination.push(
            cssDeclaration(
              normalizeCssName(token.name),
              `var(${normalizeCssName(value.slice(1, -1))})`,
            ),
          );
        destination.push(
          cssDeclaration(
            normalizeCssName(`semantic.color.${role}`),
            `var(${normalizeCssName(value.slice(1, -1))})`,
          ),
        );
      }
      continue;
    }
    const cssValue = model.values.get(token.name)?.css ?? cssValueForToken(token, value);
    const modeToken = token.name.match(/^semantic\.(color|shadow|border)\.(light|dark)\.(.+)$/);
    if (modeToken) {
      const [, category, tokenMode, role] = modeToken;
      const destination = tokenMode === "light" ? light : dark;
      destination.push(cssDeclaration(normalizeCssName(token.name), cssValue));
      destination.push(cssDeclaration(normalizeCssName(`semantic.${category}.${role}`), cssValue));
      continue;
    }
    base.push(cssDeclaration(normalizeCssName(token.name), cssValue));
  }
  for (const row of model.rows) {
    for (const field of row.fields) {
      const name = normalizeCssName(`${row.name}.${field.name}`);
      const decl = cssDeclaration(name, field.css);
      const fieldMode = field.name.match(/(?:^|-)(light|dark)(?:-|$)/)?.[1];
      if (fieldMode) {
        if (!mode || fieldMode === mode) (fieldMode === "light" ? light : dark).push(decl);
      } else if (!mode) base.push(decl);
    }
  }
  const legacy = {};
  for (const item of model.legacyDtcg)
    legacy[item.name.replace(/^legacy\./, "")] = legacyCssValue(item);
  for (const [name, value] of Object.entries(legacy))
    base.push(`  ${normalizeCssName(name)}: ${value};`);
  if (!mode) {
    blocks.push(":root {", ...uniqueDeclarations(base), "}");
    if (light.length)
      blocks.push(':root, [data-suna-theme="light"] {', ...uniqueDeclarations(light), "}");
    if (dark.length) blocks.push('[data-suna-theme="dark"] {', ...uniqueDeclarations(dark), "}");
  } else {
    blocks.push(
      mode === "light" ? ':root, [data-suna-theme="light"] {' : '[data-suna-theme="dark"] {',
      ...uniqueDeclarations(mode === "light" ? light : dark),
      "}",
    );
  }
  return `${blocks.join("\n")}\n`;
}

function responsiveCss(model) {
  const lines = [":root {"];
  const blocks = { tablet: [], desktop: [], wide: [] };
  const responsiveRows = model.rows.filter(
    (item) =>
      item.category === "responsive" &&
      item.fields.some((field) => ["mobile", "tablet", "desktop"].includes(field.name)) &&
      !item.section.includes("Visibility"),
  );
  for (const row of responsiveRows) {
    const stableName = normalizeCssName(row.name);
    for (const field of row.fields) {
      if (field.name === "mobile") lines.push(`  ${stableName}: ${field.css};`);
      if (field.name === "tablet") blocks.tablet.push(`  ${stableName}: ${field.css};`);
      if (field.name === "desktop") {
        const tablet = row.fields.find((item) => item.name === "tablet");
        const delayedWide =
          row.sourceToken === "dashboard/sidebar-width" ||
          row.sourceToken === "dashboard/metric-columns";
        blocks.desktop.push(`  ${stableName}: ${delayedWide && tablet ? tablet.css : field.css};`);
        if (delayedWide) blocks.wide.push(`  ${stableName}: ${field.css};`);
      }
    }
  }
  const breakpointValue = (token) => {
    const row = model.rows.find(
      (item) => item.category === "responsive" && item.sourceToken === `breakpoint/${token}`,
    );
    const field = row?.fields.find((item) => item.name === "px");
    if (!field || typeof field.value !== "object")
      throw new Error(`Missing canonical responsive breakpoint/${token}`);
    return field.value.value;
  };
  lines.push("}");
  if (blocks.tablet.length)
    lines.push(
      `@media (min-width: ${breakpointValue("lg")}px) {\n  :root {`,
      ...blocks.tablet,
      "  }\n}",
    );
  if (blocks.desktop.length)
    lines.push(
      `@media (min-width: ${breakpointValue("xl")}px) {\n  :root {`,
      ...blocks.desktop,
      "  }\n}",
    );
  if (blocks.wide.length)
    lines.push(
      `@media (min-width: ${breakpointValue("2xl")}px) {\n  :root {`,
      ...blocks.wide,
      "  }\n}",
    );
  return `${lines.join("\n")}\n`;
}

function reducedMotionCss(model) {
  const lines = ["@media (prefers-reduced-motion: reduce) {", "  :root {"];
  for (const token of model.dtcg.filter(
    (item) =>
      item.type === "transition" &&
      item.name.startsWith("semantic.motion.") &&
      !item.name.endsWith(".continuous"),
  )) {
    lines.push(
      `    ${normalizeCssName(`${token.name}.duration`)}: 0ms;`,
      `    ${normalizeCssName(`${token.name}.delay`)}: 0ms;`,
      `    ${normalizeCssName(`${token.name}.timing-function`)}: linear;`,
    );
  }
  lines.push(
    "    --suna-motion-reduced-delay: 0ms;",
    "    --suna-motion-reduced-scale: 1;",
    "    --suna-motion-reduced-translate: 0px;",
    "    --suna-motion-reduced-rotate: 0deg;",
    "    --suna-motion-reduced-easing: linear;",
    "    --suna-motion-reduced-parallax: none;",
    "    --suna-motion-reduced-decorative-iterations: 0;",
    "  }",
    "}",
    "",
  );
  return `${lines.join("\n")}\n`;
}

function figmaJson(model) {
  const variables = model.tokenNames.map((name) => {
    const item = model.values.get(name);
    const token = model.dtcg.find((record) => record.name === name);
    const sourceAlias =
      token && typeof token.value === "string" && /^\{[^{}]+\}$/.test(token.value)
        ? token.value.slice(1, -1)
        : undefined;
    const value = token ? token.value : (item.css ?? item.value);
    const variable = {
      name,
      type: item.type,
      value,
      collection: item.layer ?? "component",
      source: item.source ?? null,
    };
    if (sourceAlias) variable.alias = sourceAlias;
    const specificationAlias = model.specificationAliases.find((alias) => alias.from === name);
    if (specificationAlias) {
      variable.alias = specificationAlias.sourceValue;
      variable.modeAliases = specificationAlias.targetByMode;
    }
    if (name.startsWith("semantic.color.light.")) variable.mode = "Light";
    if (name.startsWith("semantic.color.dark.")) variable.mode = "Dark";
    if (token?.modeValueShared && /^semantic\.color\.(?:light|dark)\.chart\./.test(name)) {
      variable.sharedAcrossModes = true;
      variable.sharedPrimitive = name.replace(/^semantic\.color\.(?:light|dark)\./, "");
    }
    return variable;
  });
  return `${JSON.stringify({ format: "DTCG 2025.10 mapping", collections: ["Primitives", "Semantic", "Components", "Legacy"], modeSharing: { chart: { modes: ["Light", "Dark"], strategy: "The primitive palette is shared. Approved Light mappings differ from Dark." }, brand: { modes: ["Light", "Dark"], strategy: "Primitive values are shared; semantic foreground and interaction values are mode-specific." } }, variables })}\n`;
}

function categoryTypeScript(model, category, exportName) {
  const entries = model.categoryValues[category];
  const standard = new Map(
    model.dtcg.filter((token) => token.canonicalName).map((token) => [token.name, token]),
  );
  const declarations = [];
  const members = [];
  const names = new Set();
  for (const [name, value] of Object.entries(entries)) {
    const type = standard.get(name)?.type;
    const granular =
      (category === "color" && type === "color") ||
      (category === "spacing" && type === "dimension") ||
      (category === "typography" && type === "typography");
    if (!granular) {
      members.push(`${JSON.stringify(name)}: ${jsLiteral(value)}`);
      continue;
    }
    const identifier = name.replace(/[.-]([a-z0-9])/g, (_, next) => next.toUpperCase());
    if (names.has(identifier)) throw new Error(`Duplicate token export: ${identifier}`);
    names.add(identifier);
    declarations.push(`export const ${identifier} = ${jsLiteral(value)} as const;`);
    members.push(`${JSON.stringify(name)}: ${identifier}`);
  }
  return [
    ...declarations,
    `export const ${exportName} = {\n${members.join(",\n")}\n} as const;`,
    `export type ${exportName.slice(0, -6)}TokenName = keyof typeof ${exportName};`,
    "",
  ].join("\n");
}

function render(model, document, legacyDocument) {
  const artifacts = new Map();
  const combined = JSON.parse(JSON.stringify(document));
  delete combined.$extensions.payhuz.specificationTables;
  combined.legacy = legacyDocument.legacy;
  combined.$extensions.payhuz.aliasResolutions = model.specificationAliases;
  combined.$extensions.payhuz.legacyCompatibilityRecords =
    legacyDocument.$extensions.payhuz.compatibilityRecords;
  artifacts.set("dist/tokens.dtcg.json", `${JSON.stringify(combined)}\n`);
  artifacts.set(
    "dist/tokens.resolved.json",
    `${JSON.stringify({ format: "payhuz-resolved-tokens-v1", values: model.resolved, aliases: model.specificationAliases, sources: Object.fromEntries(model.sources) })}\n`,
  );
  artifacts.set("dist/tokens.figma.json", figmaJson(model));
  artifacts.set(
    "dist/coverage.json",
    `${JSON.stringify({
      format: "payhuz-token-coverage-v1",
      sourceFiles: [...specificationFiles].sort(),
      tables: model.coverage.filter((table) => table.classification !== "typed-dtcg-tokens"),
      sourceRecords: model.specificationCoverage.rows,
      overrides: model.specificationCoverage.overrides,
      summary: {
        sourceSpecifications: specificationFiles.length,
        normativeRows: model.specificationCoverage.rows.length,
        migratedNormativeRows: model.specificationCoverage.rows.length,
        normativeCells: model.specificationCoverage.rows.reduce(
          (total, row) => total + row.cells.length,
          0,
        ),
        guidanceRowsRetained:
          model.specificationCoverage.parsedRows - model.specificationCoverage.rows.length,
        standardTokens: model.dtcg.filter((token) => token.canonicalName).length,
        extensionRecords: model.dtcg.filter((token) => !token.canonicalName).length,
        generatedLeaves: model.tokenNames.length,
      },
      tokenCount: model.tokenNames.length,
      layerCounts: model.layerCounts,
      categoryCounts: model.categoryCounts,
    })}\n`,
  );
  artifacts.set("dist/accessibility-report.json", `${JSON.stringify(model.accessibility)}\n`);
  artifacts.set("dist/tokens.css", cssForModel(model, legacyDocument));
  artifacts.set("dist/tokens.light.css", cssForModel(model, legacyDocument, "light"));
  artifacts.set("dist/tokens.dark.css", cssForModel(model, legacyDocument, "dark"));
  artifacts.set("dist/tokens.responsive.css", responsiveCss(model));
  artifacts.set("dist/tokens.reduced-motion.css", reducedMotionCss(model));
  artifacts.set("src/generated/index.ts", generatedTypeScript(model, legacyDocument));
  for (const category of categories) {
    const name = `${safeSegment(category).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())}Tokens`;
    artifacts.set(
      `src/generated/categories/${category}.ts`,
      categoryTypeScript(model, category, name),
    );
  }
  return artifacts;
}

export function verifyVisualBaseline(model, baseline) {
  const values = { ...model.resolved };
  for (const role of Object.keys(approvedAccessibility))
    delete values[`semantic.color.light.${role}`];
  for (const mode of ["light", "dark"]) delete values[`semantic.color.${mode}.border.interactive`];
  const hash = createHash("sha256").update(JSON.stringify(values)).digest("hex");
  if (hash !== baseline.unchangedResolvedValuesSha256)
    throw new Error("Unauthorized resolved value or public name change");
}

async function sourceModel() {
  const [document, legacyDocument, specifications, baseline] = await Promise.all([
    readFile(sourcePath, "utf8").then(JSON.parse),
    readFile(legacyPath, "utf8").then(JSON.parse),
    readSpecifications(new URL("../specifications/", import.meta.url), specificationFiles),
    readFile(new URL("../tokens/visual-baseline.json", import.meta.url), "utf8").then(JSON.parse),
  ]);
  const model = buildModel(document, legacyDocument);
  model.specificationCoverage = verifySpecifications(
    specifications,
    document.$extensions.payhuz,
    model,
  );
  verifyVisualBaseline(model, baseline);
  return { document, legacyDocument, model };
}

export async function generate() {
  const { document, legacyDocument, model } = await sourceModel();
  const artifacts = render(model, document, legacyDocument);
  for (const [relative, contents] of artifacts) {
    const destination = path.join(packageRoot, relative);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, contents);
  }
  return { tokenCount: model.tokenNames.length, artifacts: [...artifacts.keys()] };
}

export async function verify() {
  const { document, legacyDocument, model } = await sourceModel();
  const expected = render(model, document, legacyDocument);
  const mismatches = [];
  for (const [relative, contents] of expected) {
    let actual;
    try {
      actual = await readFile(path.join(packageRoot, relative), "utf8");
    } catch {
      mismatches.push(`${relative}: missing`);
      continue;
    }
    if (actual !== contents) mismatches.push(`${relative}: differs from canonical source`);
  }
  if (mismatches.length)
    throw new Error(`Generated token verification failed:\n${mismatches.join("\n")}`);
  return { tokenCount: model.tokenNames.length, artifactCount: expected.size };
}

export async function validate() {
  const { model, document } = await sourceModel();
  for (const alias of model.aliases.filter((item) => item.kind === "dtcg")) {
    if (!model.values.has(alias.from) || !model.values.has(alias.to))
      throw new Error(`Unresolved DTCG alias ${alias.from} -> ${alias.to}`);
  }
  const unresolvedSpecificationAliases = model.specificationAliases.filter(
    (alias) => alias.status !== "resolved",
  );
  if (unresolvedSpecificationAliases.length)
    throw new Error(
      `Unresolved specification aliases: ${unresolvedSpecificationAliases.map((alias) => `${alias.from} -> ${alias.sourceValue}`).join(", ")}`,
    );
  validateSpecificationValues(document, model);
  if (model.tokenNames.length === 0) throw new Error("Canonical token source is empty");
  return {
    tokenCount: model.tokenNames.length,
    specificationCount: specificationFiles.length,
    normativeRows: model.specificationCoverage.rows.length,
    tableCount: model.coverage.length,
    layerCounts: model.layerCounts,
    categoryCounts: model.categoryCounts,
    aliasCount: model.specificationAliases.length,
    accessibility: model.accessibility.summary,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const command = process.argv[2];
  try {
    const result =
      command === "generate"
        ? await generate()
        : command === "verify"
          ? await verify()
          : command === "validate"
            ? await validate()
            : null;
    if (!result) throw new Error("Usage: node scripts/tokens.mjs <validate|generate|verify>");
    process.stdout.write(`${JSON.stringify(result)}\n`);
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}
