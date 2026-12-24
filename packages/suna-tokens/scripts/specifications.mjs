import { readFile } from "node:fs/promises";
import { approvedAccessibility, interactiveBorder } from "./approved-accessibility.mjs";

const normalize = (text) =>
  text
    .replaceAll("\\|", "|")
    .replaceAll("\\#", "#")
    .replaceAll("`", "")
    .replace(/\s+/g, " ")
    .trim();
const rowText = (cells) => normalize(cells.join(" ")).replace(/\s*\|\s*/g, " ");
const sourceCells = ({ id, values }) =>
  values.slice(1).map((value, index) => ({ id: `${id}:C${index + 2}`, value }));

export async function readSpecifications(directory, filenames) {
  return Object.fromEntries(
    await Promise.all(
      filenames.map(async (name) => [name, await readFile(new URL(name, directory), "utf8")]),
    ),
  );
}

export function parseSpecification(source, text) {
  const lines = text.split(/\r?\n/);
  const tables = [];
  let section = "";
  let subheading = "";
  let fence = "";
  const separator = /^\s+-+(?: +-+)+\s*$/;
  const pipeSeparator = /^\s*\|(?:\s*:?-+:?\s*\|)+\s*$/;
  const cells = (line) =>
    line
      .trim()
      .slice(1, -1)
      .split(/(?<!\\)\|/)
      .map(normalize);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const boundary = line.match(/^\s*(`{3,}|~{3,})/);
    if (boundary) {
      if (!fence) fence = boundary[1][0];
      else if (fence === boundary[1][0]) fence = "";
      continue;
    }
    if (fence) continue;
    if (line.startsWith("## ")) {
      section = line.slice(3).trim();
      subheading = "";
    } else if (line.startsWith("### ")) subheading = line.slice(4).trim();
    if (line.startsWith("| ") && line.includes("\\|") && line.trimEnd().endsWith("\\|")) {
      const values = line.slice(1).trimEnd().slice(0, -2).split("\\|").map(normalize);
      if (values.every((value) => /^-+$/.test(value))) continue;
      const last = tables.at(-1);
      if (last?.escaped && last.section === section) {
        last.rows.push({ id: `${source}:${i + 1}`, values, text: rowText(values) });
      } else {
        tables.push({ source, section, subheading, headerLine: i + 1, escaped: true, rows: [] });
      }
      continue;
    }
    if (!separator.test(line) && !pipeSeparator.test(line)) continue;
    const pipe = pipeSeparator.test(line);
    const table = {
      source,
      section,
      subheading,
      headerLine: i,
      rows: [],
    };
    for (let j = i + 1; j < lines.length; j += 1) {
      const raw = lines[j];
      if (!raw.trim() && !pipe) continue;
      if (pipe ? !raw.trim().startsWith("|") : !/^ {2}\S/.test(raw)) break;
      if (!pipe && (/^\s*-+\s*$/.test(raw) || separator.test(lines[j + 1] ?? ""))) break;
      const values = pipe ? cells(raw) : raw.trim().split(/ {2,}/).map(normalize);
      table.rows.push({ id: `${source}:${j + 1}`, values, text: rowText(values) });
    }
    if (table.rows.length) tables.push(table);
  }
  return tables;
}

function verifyAccessibilityOverrides(extension, sourceRows, model) {
  const overrides = extension.accessibilityOverrides ?? [];
  const roles = new Set();
  for (const override of overrides) {
    const { role, theme, original, replacement, target, reason, source, section, sourceToken } =
      override;
    const approval = approvedAccessibility[role];
    const chart = role.startsWith("chart.");
    const expectedSection = chart ? "6. Data Visualization Colors" : "5. Financial Colors";
    if (
      !Object.hasOwn(approvedAccessibility, role) ||
      roles.has(role) ||
      theme !== "light" ||
      source !== "suna-color-tokens.md" ||
      section !== expectedSection ||
      sourceToken !== role.replace(".", "/") ||
      !reason ||
      original !== approval[0] ||
      replacement !== approval[1] ||
      target !== `primitive.color.${approval[2]}`
    )
      throw new Error(`Unauthorized accessibility override: ${role}`);
    const row = sourceRows.find(
      (item) => item.section === section && item.values[0] === sourceToken,
    );
    const name = `semantic.color.light.${role}`;
    if (
      row?.values[1] !== original ||
      model.dtcg.find((token) => token.name === name)?.value !== `{${target}}` ||
      model.dtcgResolved[name]?.hex.toUpperCase() !== replacement
    ) {
      throw new Error(`Stale or incorrect accessibility override: ${role}`);
    }
    roles.add(role);
  }
  if (roles.size !== Object.keys(approvedAccessibility).length)
    throw new Error("Missing approved accessibility override");
  for (const mode of ["light", "dark"]) {
    const name = `semantic.color.${mode}.border.interactive`;
    if (
      model.dtcg.find((token) => token.name === name)?.value !==
        `{primitive.color.${interactiveBorder[1]}}` ||
      model.dtcgResolved[name]?.hex.toUpperCase() !== interactiveBorder[0]
    ) {
      throw new Error(`Invalid approved interactive border: ${mode}`);
    }
  }
  return overrides;
}

export function verifySpecifications(sources, extension, model) {
  const parsed = Object.fromEntries(
    Object.entries(sources).map(([source, text]) => [source, parseSpecification(source, text)]),
  );
  const colorFile = "suna-color-tokens.md";
  const colorRows = parsed[colorFile]
    .flatMap((table) => table.rows.map((row) => ({ ...row, section: table.section })))
    .filter((row) => /^#[\dA-F]{6,8}$/i.test(row.values[1] ?? ""));
  const overrides = verifyAccessibilityOverrides(extension, colorRows, model);
  const colorLabels = new Set(colorRows.map((row) => row.values[0]));
  if (colorLabels.size !== colorRows.length)
    throw new Error("Duplicated normative color source row");
  for (const token of model.dtcg) {
    if (
      token.source?.startsWith(colorFile) &&
      token.extensions?.sourceValue &&
      !token.name.startsWith("primitive.color.extended.") &&
      !colorLabels.has(token.sourceToken)
    ) {
      throw new Error(`Missing normative color source row: ${token.sourceToken}`);
    }
  }
  const rows = [];
  for (const row of colorRows) {
    const [label, light, dark] = row.values;
    const role = label.replaceAll("/", ".");
    const primitive = row.section.startsWith("1.");
    const brand = row.section.startsWith("2.");
    const chart = row.section.startsWith("6.");
    const expected = primitive
      ? [[`primitive.color.${role}`, light]]
      : brand
        ? [[`semantic.color.${role}`, light]]
        : [
            [`semantic.color.light.${role}`, light],
            [`semantic.color.dark.${role}`, dark ?? light],
          ];
    const targets = expected.map(([name, original], index) => {
      const override = index === 0 && overrides.find((item) => item.role === role);
      const value = model.dtcgResolved[name];
      const actual =
        value?.hex.toUpperCase() +
        (value?.alpha < 1
          ? Math.round(value.alpha * 255)
              .toString(16)
              .padStart(2, "0")
              .toUpperCase()
          : "");
      if (actual !== (override ? override.replacement : original)) {
        throw new Error(`Specification value mismatch at ${row.id}: ${name} (${actual})`);
      }
      return {
        target: name,
        original,
        mode: primitive || brand ? "shared" : index ? "dark" : "light",
        explicitCell: index === 0 || !chart,
      };
    });
    rows.push({
      id: row.id,
      classification: "normative",
      cells: sourceCells(row),
      targets,
    });
  }
  const mapped = new Set();
  for (const [tableIndex, table] of extension.specificationTables.entries()) {
    const candidates = parsed[table.source].filter(
      (item) => item.section === table.section || item.subheading === table.section,
    );
    const sectionRows = candidates.flatMap((item) => item.rows);
    const report = model.coverage[tableIndex];
    for (const [index, cells] of table.rows.entries()) {
      const covered = report?.rows.find((item) => item.row === index + 1);
      if (!covered) continue;
      const sourceRow = sectionRows.find(
        (row) =>
          !mapped.has(row.id) &&
          row.text === rowText(cells) &&
          (row.values.length !== cells.length ||
            row.values.every((value, i) => value === normalize(cells[i]))),
      );
      if (!sourceRow) {
        if (table.classification !== "normative-table") continue;
        throw new Error(
          `Missing or mismatched specification row ${table.source} § ${table.section}: ${cells[0]}`,
        );
      }
      mapped.add(sourceRow.id);
      if (table.classification === "normative-table") {
        if (!covered.migrated) throw new Error(`Unmapped specification row: ${sourceRow.id}`);
        rows.push({
          id: sourceRow.id,
          classification: "normative",
          cells: sourceCells(sourceRow),
          targets: [...new Set(covered.canonicalTokens)],
        });
      }
    }
  }
  const knownGuidance = new Set([
    "6. Data Visualization Colors",
    "7. Component Colors",
    "8. Figma Variables",
    ...extension.specificationTables
      .filter((table) => table.classification === "guidance-or-validation")
      .map((table) => table.section),
  ]);
  const colorIds = new Set(colorRows.map((row) => row.id));
  const unmapped = Object.values(parsed)
    .flat()
    .flatMap((table) =>
      table.rows
        .filter((row) => !mapped.has(row.id) && !colorIds.has(row.id))
        .filter(() => !knownGuidance.has(table.section) && !knownGuidance.has(table.subheading)),
    );
  if (unmapped.length)
    throw new Error(
      `Unmapped specification source rows: ${unmapped.map((row) => row.id).join(", ")}`,
    );
  return {
    rows,
    parsedRows: Object.values(parsed)
      .flat(2)
      .reduce((sum, table) => sum + table.rows.length, 0),
    overrides,
  };
}
