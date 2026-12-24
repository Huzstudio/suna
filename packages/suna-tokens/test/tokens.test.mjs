import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { build } from "esbuild";
import { colorTokens } from "@huzstudio/suna-tokens/color";
import { tokens, tokenVariable } from "@huzstudio/suna-tokens";
import {
  buildModel,
  generate,
  normalizeCssName,
  validate,
  verify,
  verifyVisualBaseline,
} from "../scripts/tokens.mjs";
import { readSpecifications, verifySpecifications } from "../scripts/specifications.mjs";

const packageRoot = new URL("../", import.meta.url);
const source = JSON.parse(
  await readFile(new URL("../tokens/canonical.tokens.json", import.meta.url), "utf8"),
);
const legacy = JSON.parse(
  await readFile(new URL("../tokens/legacy.tokens.json", import.meta.url), "utf8"),
);
const clone = (value) => JSON.parse(JSON.stringify(value));

test("validates all 11 specification sources and category coverage", async () => {
  const result = await validate();
  assert.equal(result.specificationCount, 11);
  const coverage = JSON.parse(
    await readFile(new URL("../dist/coverage.json", import.meta.url), "utf8"),
  );
  assert.equal(coverage.sourceFiles.length, 11);
  assert.equal(coverage.summary.normativeRows, coverage.summary.migratedNormativeRows);
  assert.ok(result.tokenCount > 3000);
  assert.equal(Object.keys(result.categoryCounts).length, 11);
  assert.ok(result.layerCounts.primitive > 0);
  assert.ok(result.layerCounts.semantic > 0);
  assert.ok(result.layerCounts.component > 0);
});

test("projects standard tokens and extension compatibility records as distinct classes", () => {
  const model = buildModel(clone(source), clone(legacy));
  assert.equal(model.dtcg.length, model.tokenNames.length);
  assert.ok(
    model.dtcg.filter((token) => token.canonicalName).every((token) => token.type !== "string"),
  );
  assert.equal(model.dtcg.filter((token) => !token.canonicalName).length, 843);
  assert.equal(
    source.$extensions.payhuz.compatibilityRecords["semantic.border.light.none"].kind,
    "border",
  );
  assert.deepEqual(model.dtcg.map((token) => token.name).sort(), model.tokenNames);
  assert.equal(
    model.dtcg.find((token) => token.name === "primitive.typography.font.family.sans").type,
    "fontFamily",
  );
  assert.ok(!model.tokenNames.includes("primitive.typography.font.family.sans.font-family"));
  assert.ok(!model.tokenNames.includes("primitive.typography.font.family.sans.fallback"));
});

test("resolves canonical aliases, units and typed DTCG composites", async () => {
  const model = buildModel(clone(source), clone(legacy));
  assert.ok(model.dtcgResolved["semantic.color.light.foreground.primary"]);
  assert.ok(model.specificationAliases.every((alias) => alias.status === "resolved"));
  const generatedDtcg = JSON.parse(
    await readFile(new URL("../dist/tokens.dtcg.json", import.meta.url), "utf8"),
  );
  const hairlineRem = generatedDtcg.primitive.border.border.width.hairline.rem;
  assert.equal(hairlineRem.$type, "dimension");
  assert.deepEqual(hairlineRem.$value, { value: 0.03125, unit: "rem" });
  const stateLayerColor = generatedDtcg.semantic.opacity["state-layer"].neutral.light;
  assert.equal(stateLayerColor.$type, "color");
  assert.equal(stateLayerColor.$value.colorSpace, "srgb");
  assert.deepEqual(stateLayerColor.$value.components, [23 / 255, 23 / 255, 23 / 255]);
  assert.equal(stateLayerColor.$value.hex, "#171717");
  assert.equal(
    generatedDtcg.semantic.color.light.payment.succeeded.$value,
    "{primitive.color.green.700}",
  );
  const css = await readFile(new URL("../dist/tokens.css", import.meta.url), "utf8");
  assert.match(css, /--suna-primitive-border-border-width-hairline-rem: 0\.03125rem/);
  assert.equal(
    css.match(/--suna-primitive-border-border-width-hairline-rem: 0\.03125rem;/g)?.length,
    1,
  );
  assert.ok(
    css.includes(
      '--suna-primitive-border-border-style-solid-kullan-m: "Varsayılan; kart, input, buton";',
    ),
  );
  assert.equal(
    model.dtcg.find((token) => token.name === "semantic.color.light.state-layer.brand").value,
    "{semantic.color.light.foreground.link}",
  );
  assert.equal(
    model.dtcg.find((token) => token.name === "semantic.color.dark.state-layer.brand").value,
    "{semantic.color.dark.foreground.link}",
  );
  assert.ok(model.dtcg.some((token) => token.type === "typography"));
  assert.ok(
    model.dtcg.some(
      (token) => token.type === "fontFamily" && token.value[0] === "Google Sans Flex",
    ),
  );
  assert.ok(
    model.dtcg.some((token) => token.type === "shadow" && token.name === "semantic.shadow.dark.xl"),
  );
  const innerShadow = model.dtcg.find((token) => token.name === "semantic.shadow.light.inner.xs");
  assert.equal(innerShadow.value[0].inset, true);
  assert.equal(innerShadow.value[0].offsetY.value, 1);
  assert.equal(innerShadow.value[0].color.alpha, 0.04);
  assert.ok(model.dtcg.some((token) => token.type === "border"));
  assert.ok(model.dtcg.some((token) => token.type === "transition"));
  assert.equal(
    model.specificationAliases.find((alias) => alias.sourceValue === "shadow/2xs")?.targetByMode
      .light.token,
    "semantic.shadow.light.2xs",
  );
  const buttonMapping = model.rows.find(
    (row) =>
      row.source === "suna-z-index-tokens.md" &&
      row.section === "9. Shadow & Elevation Mapping" &&
      row.sourceLabel === "Button",
  );
  assert.equal(buttonMapping.fields[0].sourceValue, "Local 0 | 1 | xs");
  assert.equal(buttonMapping.fields[0].effectiveSourceValue, "Local 0 | 1 | 2xs");
});

test("emits usable CSS values for existing canonical container width tokens", async () => {
  const model = buildModel(clone(source), clone(legacy));
  const containerWidths = [
    ["2xs", "320 px Küçük formlar", "320px"],
    ["xs", "400 px Login", "400px"],
    ["sm", "480 px Register", "480px"],
    ["md", "640 px Settings form", "640px"],
    ["lg", "768 px Settings page", "768px"],
    ["xl", "1024 px Content page", "1024px"],
    ["2xl", "1280 px Standard layout", "1280px"],
    ["3xl", "1440 px Dashboard", "1440px"],
    ["4xl", "1536 px Large dashboard", "1536px"],
    ["5xl", "1920 px Wide dashboard", "1920px"],
    ["full", "100% Fluid layout", "100%"],
  ];
  const css = await readFile(new URL("../dist/tokens.css", import.meta.url), "utf8");

  assert.equal(
    model.rows.filter((row) => row.section === "4. Containers").length,
    containerWidths.length,
  );
  for (const [size, sourceValue, cssValue] of containerWidths) {
    const token = `primitive.responsive.container.${size}.max-width-kullan-m`;
    const row = model.rows.find(
      (item) => item.section === "4. Containers" && item.sourceToken === `container/${size}`,
    );
    assert.ok(row, `missing source row for ${token}`);
    assert.equal(row.fields[0].sourceValue, sourceValue);
    assert.equal(row.fields[0].css, cssValue);
    assert.ok(css.includes(`--suna-${token.replaceAll(".", "-")}: ${cssValue};`));
  }
});

test("rejects missing references and circular DTCG aliases", () => {
  const missing = clone(source);
  missing.semantic.color.light.foreground.primary.$value = "{semantic.color.missing}";
  assert.throws(
    () => buildModel(missing, clone(legacy)),
    /Missing DTCG reference: semantic\.color\.missing/,
  );

  const circular = clone(source);
  circular.semantic.color.light.foreground.primary.$value =
    "{semantic.color.light.foreground.secondary}";
  circular.semantic.color.light.foreground.secondary.$value =
    "{semantic.color.light.foreground.primary}";
  assert.throws(() => buildModel(circular, clone(legacy)), /Circular DTCG reference/);
});

test("validates DTCG value schemas and rejects conflicting duplicate source tokens", () => {
  const invalidDimension = clone(source);
  invalidDimension.primitive.validation = {
    dimension: { $type: "dimension", $value: { value: 1, unit: "em" } },
  };
  assert.throws(
    () => buildModel(invalidDimension, clone(legacy)),
    /Invalid DTCG dimension for primitive\.validation\.dimension/,
  );

  const invalidColor = clone(source);
  invalidColor.primitive.validation = {
    color: { $type: "color", $value: "#16A34A" },
  };
  assert.throws(
    () => buildModel(invalidColor, clone(legacy)),
    /Invalid sRGB color value for primitive\.validation\.color/,
  );

  const typeMismatch = clone(source);
  typeMismatch.semantic.color.light.foreground.primary.$type = "dimension";
  assert.throws(
    () => buildModel(typeMismatch, clone(legacy)),
    /DTCG alias type mismatch semantic\.color\.light\.foreground\.primary/,
  );

  const alphaColor = clone(source);
  alphaColor.primitive.opacity.rgba = {
    test: {
      hex: {
        $type: "color",
        $value: {
          colorSpace: "srgb",
          components: [17 / 255, 34 / 255, 51 / 255],
          alpha: 128 / 255,
          hex: "#112233",
        },
      },
    },
  };
  alphaColor.$extensions.payhuz.specificationTables.push({
    source: "suna-opacity-tokens.md",
    section: "Synthetic alpha validation",
    classification: "normative-table",
    headers: ["Token", "HEX"],
    rows: [["rgba/test", "#11223380"]],
  });
  const alphaToken = buildModel(alphaColor, clone(legacy)).rows.find(
    (row) => row.sourceToken === "rgba/test",
  ).fields[0];
  assert.deepEqual(alphaToken.value, {
    colorSpace: "srgb",
    components: [17 / 255, 34 / 255, 51 / 255],
    alpha: 128 / 255,
    hex: "#112233",
  });
  assert.equal(alphaToken.css, "#11223380");

  const duplicate = clone(source);
  duplicate.primitive.border = {
    border: { width: { none: { px: { $type: "number", $value: 99 } } } },
  };
  assert.throws(
    () => buildModel(duplicate, clone(legacy)),
    /Conflicting duplicate token primitive\.border\.border\.width\.none\.px/,
  );
});

test("normalizes CSS names and rejects collisions", () => {
  assert.equal(
    normalizeCssName("semantic.color.light.chart.0.5"),
    "--suna-semantic-color-light-chart-0-5",
  );
  const collision = clone(source);
  collision.primitive.collision = {
    first: { $type: "number", $value: 1 },
    "first-test": { $type: "number", $value: 2 },
  };
  collision.primitive.collision.first = { $type: "number", $value: 1 };
  collision.primitive["collision-first"] = { $type: "number", $value: 3 };
  assert.throws(() => buildModel(collision, clone(legacy)), /CSS name collision/);
});

test("preserves Dark chart aliases and applies only approved Light chart mappings", async () => {
  const model = buildModel(clone(source), clone(legacy));
  const approved = { "02": "teal.600", "04": "amber.600", "06": "cyan.600", "07": "orange.600" };
  for (let index = 1; index <= 8; index += 1) {
    const suffix = String(index).padStart(2, "0");
    const chart = `chart.${suffix}`;
    assert.equal(
      model.dtcg.find((token) => token.name === `semantic.color.light.${chart}`).value,
      `{primitive.color.${approved[suffix] ?? chart}}`,
    );
    assert.equal(
      model.dtcg.find((token) => token.name === `semantic.color.dark.${chart}`).value,
      `{primitive.color.${chart}}`,
    );
  }
  const responsive = await readFile(
    new URL("../dist/tokens.responsive.css", import.meta.url),
    "utf8",
  );
  assert.match(responsive, /@media \(min-width: 1024px\)/);
  assert.match(responsive, /--suna-semantic-responsive-layout-page-padding: 16px/);
  assert.match(responsive, /--suna-semantic-responsive-layout-page-padding: 24px/);
  assert.match(responsive, /--suna-component-responsive-modal-width-sm: 400px/);
  assert.doesNotMatch(responsive, /@media \([^)]*var\(/);
});

test("generates reduced motion variables without a global animation reset", async () => {
  const css = await readFile(new URL("../dist/tokens.reduced-motion.css", import.meta.url), "utf8");
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /--suna-semantic-motion-enter-duration: 0ms/);
  assert.match(css, /--suna-semantic-motion-enter-delay: 0ms/);
  assert.match(css, /--suna-motion-reduced-scale: 1/);
  assert.match(css, /--suna-motion-reduced-translate: 0px/);
  assert.match(css, /--suna-motion-reduced-rotate: 0deg/);
  assert.doesNotMatch(css, /semantic-motion-continuous-duration/);
  assert.doesNotMatch(css, /\banimation\s*:/);
  assert.doesNotMatch(css, /\btransition\s*:/);
});

test("reports contrast failures and exempts disabled appearance from normal text checks", async () => {
  const report = JSON.parse(
    await readFile(new URL("../dist/accessibility-report.json", import.meta.url), "utf8"),
  );
  assert.equal(report.standard, "WCAG 2.2 AA");
  assert.equal(report.summary.checked, 132);
  assert.equal(report.summary.passed, 114);
  assert.equal(report.summary.belowThreshold, 18);
  assert.ok(
    report.checks.some(
      (check) => check.label.includes("control boundary") && check.status === "below-threshold",
    ),
  );
  assert.ok(
    report.checks
      .filter(({ foreground }) => foreground.endsWith(".border.interactive"))
      .every(({ ratio }) => ratio >= 3),
  );
  assert.match(report.note, /Disabled states are excluded/);
});

test("keeps the existing public token API and ESM tree-shaking metadata", async () => {
  assert.equal(tokens["color-white"], "#ffffff");
  assert.equal(tokens["color-gray-950"], "#141414");
  assert.equal(tokens["font-sans"], "system-ui, sans-serif");
  assert.equal(tokens["space-2"], "0.5rem");
  assert.equal(tokens["elevation-low"], "0 1px 2px #0003");
  assert.equal(tokenVariable("color-gray-950"), "var(--suna-color-gray-950)");
  assert.equal(colorTokens["semantic.color.light.foreground.primary"].hex, "#171717");
  const css = await readFile(new URL("../dist/tokens.css", import.meta.url), "utf8");
  for (const [name, value] of Object.entries(tokens)) {
    assert.ok(
      css.includes(`--suna-${name}: ${value};`),
      `legacy CSS token ${name} retains its exact value`,
    );
  }
});

test("package exports resolve to generated artifacts", async () => {
  const manifest = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(manifest.type, "module");
  assert.deepEqual(manifest.sideEffects, ["**/*.css"]);
  for (const [entry, target] of Object.entries(manifest.exports)) {
    const path = typeof target === "string" ? target : target.default;
    assert.ok(path, `${entry} has a runtime export`);
    await readFile(new URL(path, packageRoot));
    if (typeof target === "object") await readFile(new URL(target.types, packageRoot));
  }
});

test("tree-shakes unreferenced category modules from the ESM entry", async () => {
  const entry = fileURLToPath(new URL("../dist/index.js", import.meta.url));
  const bundle = await build({
    stdin: {
      contents: `import { tokenVariable } from ${JSON.stringify(entry)};\nconsole.log(tokenVariable("color-gray-950"));`,
      resolveDir: fileURLToPath(packageRoot),
      sourcefile: "tree-shaking-entry.mjs",
    },
    bundle: true,
    minify: true,
    format: "esm",
    write: false,
    metafile: true,
  });
  const includedPaths = Object.values(bundle.metafile.outputs).flatMap((output) =>
    Object.keys(output.inputs),
  );
  assert.ok(bundle.outputFiles[0].contents.byteLength < 512);
  assert.ok(includedPaths.some((path) => path.endsWith("generated/index.js")));
  assert.ok(!includedPaths.some((path) => path.includes("generated/categories/")));
});

test("generation is deterministic and output verification is clean", async () => {
  const files = [
    "dist/tokens.dtcg.json",
    "dist/tokens.resolved.json",
    "dist/tokens.figma.json",
    "dist/tokens.css",
    "dist/coverage.json",
    "dist/accessibility-report.json",
  ];
  const hash = async (file) =>
    createHash("sha256")
      .update(await readFile(new URL(`../${file}`, import.meta.url)))
      .digest("hex");
  const before = await Promise.all(files.map(hash));
  await generate();
  await generate();
  const after = await Promise.all(files.map(hash));
  assert.deepEqual(after, before);
  assert.deepEqual(await verify(), { tokenCount: 3014, artifactCount: 22 });
});

test("rejects changed, removed and incorrectly mapped immutable specification rows", async () => {
  const names = [
    ...new Set(source.$extensions.payhuz.specificationTables.map((table) => table.source)),
  ];
  const originals = await readSpecifications(new URL("../specifications/", import.meta.url), [
    ...names,
    "suna-color-tokens.md",
  ]);
  const model = buildModel(source, legacy);
  const extension = source.$extensions.payhuz;
  assert.equal(verifySpecifications(originals, extension, model).rows.length, 1509);
  const file = "suna-border-tokens.md";
  for (const changed of [
    originals[file].replace("0.03125", "0.03126"),
    originals[file].replace(/^.*hairline.*0\.03125.*\n/m, ""),
  ]) {
    assert.notEqual(changed, originals[file]);
    assert.throws(
      () => verifySpecifications({ ...originals, [file]: changed }, extension, model),
      /Missing or mismatched specification row/,
    );
  }
  const withoutColor = {
    ...originals,
    "suna-color-tokens.md": originals["suna-color-tokens.md"].replace(/^.*`chart\/03`.*\n/m, ""),
  };
  assert.throws(
    () => verifySpecifications(withoutColor, extension, model),
    /Missing normative color source row/,
  );
  const mapped = clone(extension);
  mapped.specificationTables[0].rows[1][2] = "0.03126";
  assert.throws(
    () => verifySpecifications(originals, mapped, model),
    /Missing or mismatched specification row/,
  );
  for (const [key, value] of [
    ["theme", "dark"],
    ["original", "#111111"],
    ["target", "primitive.color.red.700"],
  ]) {
    const invalid = clone(extension);
    invalid.accessibilityOverrides[0][key] = value;
    assert.throws(
      () => verifySpecifications(originals, invalid, model),
      /Unauthorized accessibility override/,
    );
  }
  const incorrectlyResolved = clone(source);
  incorrectlyResolved.semantic.color.light.payment.succeeded.$value = "{primitive.color.green.600}";
  assert.throws(
    () => verifySpecifications(originals, extension, buildModel(incorrectlyResolved, legacy)),
    /Stale or incorrect accessibility override/,
  );
  const noLongerOriginal = {
    ...originals,
    "suna-color-tokens.md": originals["suna-color-tokens.md"].replace(
      /(payment\/succeeded`\s+`)#16A34A/,
      "$1#15803D",
    ),
  };
  assert.throws(
    () => verifySpecifications(noLongerOriginal, extension, model),
    /Stale or incorrect accessibility override/,
  );
  const baseline = JSON.parse(
    await readFile(new URL("../tokens/visual-baseline.json", import.meta.url), "utf8"),
  );
  assert.doesNotThrow(() => verifyVisualBaseline(model, baseline));
  model.resolved["semantic.color.dark.payment.succeeded"] = "#123456";
  assert.throws(() => verifyVisualBaseline(model, baseline), /Unauthorized resolved value/);
});

test("granular imports retain only the requested public value", async () => {
  for (const [category, name] of [
    ["color", "primitiveColorBlue500"],
    ["color", "semanticColorLightPaymentSucceeded"],
    ["spacing", "primitiveSpacingSpacing4Rem"],
    ["typography", "semanticTypographyBodyMd"],
  ]) {
    const result = await build({
      stdin: {
        contents: `import { ${name} } from "@huzstudio/suna-tokens/${category}"; console.log(${name});`,
        resolveDir: fileURLToPath(packageRoot),
      },
      bundle: true,
      minify: true,
      format: "esm",
      write: false,
    });
    assert.ok(result.outputFiles[0].contents.byteLength < 512, name);
  }
});
