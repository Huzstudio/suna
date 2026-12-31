import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { referenceContract, verifyComponentReferences } from "./component-reference.browser.mjs";

const requireThemes = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { chromium, firefox, webkit } = requireThemes("@playwright/test");
const axe = requireThemes.resolve("axe-core/axe.min.js");
const next = process.env.SUNA_UI_NEXT_URL;
const vite = process.env.SUNA_UI_VITE_URL;
const workspace = process.env.SUNA_UI_WORKSPACE_URL;
const componentRuns = [];
const accessibilityRuns = [];
const visualSnapshots = [];

if (!next || !vite) {
  throw new Error("Set SUNA_UI_NEXT_URL and SUNA_UI_VITE_URL.");
}

for (const [name, browserType] of Object.entries({ chromium, firefox, webkit })) {
  test(`${name}: packed router and Vite behavior, scopes, a11y, and rendered parity`, async (context) => {
    const launchOptions = {};
    if (name === "firefox" && process.platform === "darwin") {
      // Keep the bundled Firefox's application data separate from the user's Firefox.
      const home = await mkdtemp(join(tmpdir(), "suna-firefox-"));
      context.after(async () => {
        try {
          await rm(home, { recursive: true, force: true, maxRetries: 5 });
        } catch (error) {
          if (error.code !== "EACCES" && error.code !== "EPERM") throw error;
          context.diagnostic(`macOS blocked removal of the temporary Firefox home: ${home}`);
        }
      });
      launchOptions.env = { ...process.env, CFFIXED_USER_HOME: home };
    }
    const browser = await browserType.launch(launchOptions);
    try {
      const page = await browser.newPage({
        viewport: { width: 900, height: 600 },
        colorScheme: "light",
        hasTouch: true,
      });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error" || message.type() === "warning") errors.push(message.text());
      });
      const allowed = new Set([next, vite, workspace].filter(Boolean).map((url) => new URL(url).origin));
      page.on("request", (request) => {
        if (!allowed.has(new URL(request.url()).origin)) errors.push("External request");
      });
      const snapshots = [];
      for (const [kind, url] of [
        ["app", new URL("/", next).href],
        ["pages", new URL("/pages-check", next).href],
        ["vite", new URL("/", vite).href],
      ]) {
        const response = await page.goto(url);
        assert.equal(response.status(), 200);
        if (kind !== "vite") assert.match(await response.text(), /<button[^>]*type="button"/);
        if (kind === "app") {
          assert.match(await response.text(), /RSC static/);
          await page.getByRole("button", { name: "RSC static" }).waitFor();
          assert.match(await response.text(), /RSC typography/);
          await page.getByRole("separator", { name: "RSC boundary" }).waitFor();
        }
        const text = page.locator("#granular-text");
        await text.waitFor();
        assert.equal(await text.textContent(), "Granular Text");
        assert.equal(await text.evaluate((el) => window.getComputedStyle(el).fontSize), "14px");
        assert.equal(await text.evaluate((el) => window.getComputedStyle(el).lineHeight), "20px");
        const semanticHeading = page.getByRole("heading", { level: 2, name: "Semantic heading" });
        await semanticHeading.waitFor();
        assert.equal(await semanticHeading.evaluate((el) => el.tagName), "H2");
        assert.equal(
          await semanticHeading.evaluate((el) => window.getComputedStyle(el).fontSize),
          "14px",
        );
        const clientDivider = page.getByRole("separator", { name: "Client divider" });
        await clientDivider.waitFor();
        assert.equal(await clientDivider.getAttribute("aria-orientation"), "vertical");
        assert.equal(
          await clientDivider.evaluate((el) => Math.round(el.getBoundingClientRect().width)),
          1,
        );
        await page.getByRole("separator", { name: "Essential section separator" }).waitFor();
        assert.equal(await page.locator("#decorative-divider").getAttribute("aria-hidden"), "true");
        assert.equal(await page.locator("#decorative-divider").getAttribute("role"), null);
        assert.equal(await page.getByRole("separator", { name: "Decorative" }).count(), 0);
        const measuredComponents = await verifyComponentReferences(page, {
          engine: name,
          consumer: kind,
        });
        componentRuns.push(...measuredComponents);
        const truncatedText = page.locator("#truncated-text");
        const truncatedValue = "UnbrokenIdentifierThatMustRemainAccessibleAfterClipping";
        await truncatedText.waitFor();
        assert.equal(await truncatedText.textContent(), truncatedValue);
        assert.equal(await truncatedText.getAttribute("title"), null);
        assert.equal(
          await truncatedText.evaluate((el) => window.getComputedStyle(el).textOverflow),
          "ellipsis",
        );
        assert(
          await truncatedText.evaluate((el) => el.scrollWidth > el.clientWidth),
          "Unbroken strings stay clipped inside the flex item",
        );
        const clampedText = page.locator("#clamped-text");
        await clampedText.waitFor();
        assert.match(
          await clampedText.getAttribute("style"),
          /(?:-webkit-line-clamp|line-clamp):\s*2/,
        );
        const clampDisplay = await clampedText.evaluate(
          (el) => window.getComputedStyle(el).display,
        );
        assert(
          clampDisplay === "flow-root" || clampDisplay === "-webkit-box",
          `Line clamp serializes to a supported display value: ${clampDisplay}`,
        );
        assert(
          await clampedText.evaluate((el) => {
            const style = window.getComputedStyle(el);
            return el.getBoundingClientRect().height <= Number.parseFloat(style.lineHeight) * 2 + 1;
          }),
          "The grid item is limited to two rendered lines",
        );
        assert.match(await clampedText.textContent(), /complete accessible source text/);
        const tabularText = page.locator("#tabular-text");
        await tabularText.waitFor();
        const numeric = await tabularText.evaluate(async (el) => {
          await document.fonts.ready;
          const loaded = document.fonts.check('400 16px "Google Sans Flex"');
          const probe = el.cloneNode(false);
          probe.removeAttribute("id");
          probe.setAttribute("aria-hidden", "true");
          probe.replaceChildren();
          probe.style.position = "fixed";
          probe.style.inset = "0 auto auto 0";
          probe.style.visibility = "hidden";
          probe.style.inlineSize = "max-content";
          probe.style.maxInlineSize = "none";
          probe.style.whiteSpace = "nowrap";
          for (const digit of new Set([...el.textContent].filter((value) => /[0-9]/.test(value)))) {
            const glyph = document.createElement("span");
            glyph.textContent = digit;
            glyph.style.position = "absolute";
            glyph.style.insetInlineStart = "0";
            glyph.style.insetBlockStart = "0";
            glyph.style.display = "inline-block";
            glyph.style.whiteSpace = "pre";
            probe.append(glyph);
          }
          document.body.append(probe);
          const widths = [...probe.children].map((glyph) => glyph.getBoundingClientRect().width);
          probe.remove();
          return { loaded, widths, feature: window.getComputedStyle(el).fontVariantNumeric };
        });
        assert.equal(numeric.loaded, true, "The local canonical Flex font is loaded");
        assert.match(numeric.feature, /tabular-nums/);
        assert.equal(new Set(numeric.widths).size, 1, `Tabular digit widths: ${numeric.widths}`);
        assert.equal(await tabularText.textContent(), "−$1,234,567,890.00 / +90.00");
        await page.locator('[data-theme="dark"] svg[data-probe]').waitFor();
        const button = page.getByRole("button", { name: "Default", exact: true });
        const unscoped = page.locator('[data-surface="light"]');
        const scoped = page.locator('[data-surface="dark"]');
        const style = (el) => window.getComputedStyle(el).backgroundColor;
        await unscoped.evaluate((el) => el.setAttribute("data-theme", "light"));
        try {
          assert.notEqual(await unscoped.evaluate(style), await scoped.evaluate(style));
        } finally {
          await unscoped.evaluate((el) => el.removeAttribute("data-theme"));
        }
        const originalButtonStyle = await button.getAttribute("style");
        // Normalize page coordinates so the outer shadow does not vary with subpixel placement.
        await button.evaluate((el) => {
          el.style.position = "fixed";
          el.style.top = "80px";
          el.style.left = "80px";
        });
        try {
          const screenshot = await button.screenshot({ animations: "disabled" });
          snapshots.push({
            consumer: kind,
            sha256: createHash("sha256").update(screenshot).digest("hex"),
            styles: await button.evaluate((el) => {
              const style = window.getComputedStyle(el);
              const rect = el.getBoundingClientRect();
              return {
                rootTheme: document.documentElement.dataset.theme,
                rootColorScheme: window.getComputedStyle(document.documentElement).colorScheme,
                background: style.backgroundColor,
                foreground: style.color,
                border: style.borderColor,
                boxShadow: style.boxShadow,
                parentBackground: window.getComputedStyle(el.parentElement).backgroundColor,
                mainBackground: window.getComputedStyle(el.closest("main")).backgroundColor,
                font: style.font,
                bounds: [rect.x, rect.y, rect.width, rect.height],
                devicePixelRatio: window.devicePixelRatio,
              };
            }),
          });
        } finally {
          await button.evaluate((el, style) => {
            if (style === null) el.removeAttribute("style");
            else el.setAttribute("style", style);
          }, originalButtonStyle);
        }
        await page.keyboard.press(
          name === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab",
        );
        assert(
          await button.evaluate(
            (el) => el === document.activeElement && el.matches(":focus-visible"),
          ),
        );
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () => document.querySelector("output")?.textContent === "native ref",
        );
        await page.getByRole("button", { name: "Submit" }).click();
        await page.waitForFunction(
          () => document.querySelector("output")?.textContent === "confirmed",
        );
        assert(await page.getByRole("button", { name: "Disabled" }).isDisabled());
        const loadable = page.getByRole("button", { name: "Loadable", exact: true });
        const add = page.getByRole("button", { name: "Add item", exact: true });
        const toggle = page.getByRole("button", { name: "Toggle fixture loading" });
        const reset = page.getByRole("button", { name: "Reset probe form" });
        const input = page.getByRole("textbox", { name: "Reset probe" });
        await input.fill("changed");
        await loadable.focus();
        const original = await loadable.boundingBox();
        await toggle.evaluate((el) => el.click());
        await loadable.locator('[data-slot="spinner"]').waitFor();
        assert.equal(await loadable.getAttribute("aria-busy"), "true");
        assert.deepEqual(await loadable.boundingBox(), original);
        assert(await loadable.evaluate((el) => el === document.activeElement));
        await page.keyboard.press("Enter");
        await page.keyboard.press("Space");
        await loadable.tap({ force: true });
        await loadable.evaluate((el) => el.click());
        await add.evaluate((el) => el.click());
        await reset.evaluate((el) => el.click());
        assert.equal(await input.inputValue(), "changed");
        assert.equal(await page.locator("output").textContent(), "confirmed");
        await toggle.evaluate((el) => el.click());
        await loadable.locator('[data-slot="spinner"]').waitFor({ state: "detached" });
        assert.deepEqual(await loadable.boundingBox(), original);
        await reset.evaluate((el) => el.click());
        assert.equal(await input.inputValue(), "original");
        await loadable.evaluate((el) => el.click());
        await page.waitForFunction(
          () => document.querySelector("output")?.textContent === "unexpected",
        );
        await page.addScriptTag({ path: axe });
        const violations = await page.evaluate(async () => {
          const result = await window.axe.run("main", {
            runOnly: [
              "button-name",
              "color-contrast",
              "aria-hidden-focus",
              "aria-valid-attr-value",
            ],
          });
          return result.violations.map(({ id }) => id);
        });
        assert.deepEqual(violations, [], `Button fixture axe findings on ${kind}`);
        const chart = page.getByRole("slider", { name: "Chart fixture" });
        await chart.focus();
        await chart.press("End");
        assert.equal(await chart.getAttribute("aria-valuetext"), "Feb, Sales 6, Refunds -3");
        assert.equal(await chart.locator("rect[data-series]").count(), 4);
        assert.equal(await chart.evaluate((el) => window.getComputedStyle(el).position), "relative");
        await chart.press("Escape");
        for (const preference of ["dark", "system", "light"]) {
          await page.getByLabel("Fixture theme").selectOption(preference);
          await page.locator('html[data-theme-preference="' + preference + '"]').waitFor();
          await page.locator('[data-theme="dark"] svg[data-probe]').waitFor();
        }
        await page.evaluate(() => {
          document.documentElement.dir = "rtl";
        });
        assert.equal(await button.evaluate((el) => window.getComputedStyle(el).direction), "rtl");
        assert.equal(await page.locator("svg[data-probe]").getAttribute("aria-hidden"), "true");

        await page.setViewportSize({ width: 1280, height: 900 });
        const standardViewport = await page.evaluate(() => ({
          width: window.innerWidth,
          pageWidth: document.documentElement.scrollWidth,
        }));
        await page.setViewportSize({ width: 320, height: 800 });
        const narrowViewport = await page.evaluate(() => ({
          width: window.innerWidth,
          pageWidth: document.documentElement.scrollWidth,
          mainWidth: document.querySelector("main").scrollWidth,
        }));
        assert.equal(narrowViewport.width, 320);
        assert(
          narrowViewport.pageWidth <= 320,
          `320 CSS px page reflow: ${JSON.stringify(narrowViewport)}`,
        );
        assert(
          narrowViewport.mainWidth <= 320,
          `320 CSS px main reflow: ${JSON.stringify(narrowViewport)}`,
        );
        const enlargedText = await page.evaluate(() => {
          const values = [...document.querySelectorAll('[data-suna-component="text"]')].map(
            (element) => {
              const style = window.getComputedStyle(element);
              const beforeFontSize = Number.parseFloat(style.fontSize);
              const beforeLineHeight = Number.parseFloat(style.lineHeight);
              element.style.setProperty("font-size", `${beforeFontSize * 2}px`, "important");
              element.style.setProperty("line-height", `${beforeLineHeight * 2}px`, "important");
              const rect = element.getBoundingClientRect();
              return {
                id: element.id,
                text: element.textContent,
                beforeFontSize,
                afterFontSize: Number.parseFloat(window.getComputedStyle(element).fontSize),
                left: rect.left,
                right: rect.right,
                width: rect.width,
                clientWidth: element.clientWidth,
                scrollWidth: element.scrollWidth,
              };
            },
          );
          return {
            values,
            viewport: window.innerWidth,
            pageWidth: document.documentElement.scrollWidth,
            mainWidth: document.querySelector("main").scrollWidth,
          };
        });
        assert(
          enlargedText.values.every(
            ({ beforeFontSize, afterFontSize }) => afterFontSize === beforeFontSize * 2,
          ),
        );
        assert(
          enlargedText.pageWidth <= enlargedText.viewport,
          `200% Text enlargement reflows without page overflow: ${JSON.stringify(enlargedText)}`,
        );
        assert(
          enlargedText.mainWidth <= enlargedText.viewport,
          `200% Text enlargement reflows without main overflow: ${JSON.stringify(enlargedText)}`,
        );

        const forcedColors = { requested: "active", supported: false };
        let forcedColorsActivated = false;
        try {
          await page.emulateMedia({ forcedColors: "active" });
          forcedColorsActivated = true;
          forcedColors.supported = await page.evaluate(
            () => window.matchMedia("(forced-colors: active)").matches,
          );
        } catch (error) {
          forcedColors.error = error.message;
        }
        if (forcedColors.supported) {
          forcedColors.textAndSeparator = await page.evaluate(() => {
            const luminance = (color) => {
              const [red, green, blue] = color
                .match(/[\d.]+/g)
                .slice(0, 3)
                .map(Number)
                .map((channel) => {
                  const value = channel / 255;
                  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
                });
              return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
            };
            const ratio = (first, second) => {
              const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
              return Number(((values[0] + 0.05) / (values[1] + 0.05)).toFixed(2));
            };
            const text = document.querySelector("#granular-text");
            const divider = document.querySelector("#essential-divider");
            const textForeground = window.getComputedStyle(text).color;
            const textBackground = window.getComputedStyle(text.parentElement).backgroundColor;
            const dividerStyle = window.getComputedStyle(divider);
            const dividerForeground = dividerStyle.borderInlineStartColor;
            const dividerBackground = window.getComputedStyle(
              divider.parentElement,
            ).backgroundColor;
            return {
              text: {
                foreground: textForeground,
                background: textBackground,
                ratio: ratio(textForeground, textBackground),
              },
              separator: {
                foreground: dividerForeground,
                background: dividerBackground,
                ratio: ratio(dividerForeground, dividerBackground),
                width: dividerStyle.borderInlineStartWidth,
              },
            };
          });
          assert(forcedColors.textAndSeparator.text.ratio >= 4.5);
          assert(forcedColors.textAndSeparator.separator.ratio >= 3);
          assert.equal(forcedColors.textAndSeparator.separator.width, "1px");
        }
        if (forcedColorsActivated) await page.emulateMedia({ forcedColors: "none" });
        accessibilityRuns.push({
          engine: name,
          consumer: kind,
          semanticHeading: {
            tag: "h2",
            computedFontSize: "14px",
            levelIndependentOfVisualSize: true,
          },
          decorativeSeparator: { ariaHidden: "true", role: null, focusable: false },
          textContrastRuns: measuredComponents.map(({ theme, contrast }) => ({
            theme,
            text: contrast.semanticText,
            inverseText: contrast.inverseText,
            essentialSeparator: contrast.essentialSeparator,
          })),
          viewport320: narrowViewport,
          textEnlargement200Percent: enlargedText,
          reflow400PercentEquivalent: {
            baselineViewport: standardViewport.width,
            targetViewport: narrowViewport.width,
            overflow: narrowViewport.pageWidth > narrowViewport.width,
          },
          forcedColors,
          axeRules: ["button-name", "color-contrast", "aria-hidden-focus", "aria-valid-attr-value"],
          axeViolations: violations,
        });
        if (kind === "app") {
          const search = page.getByRole("searchbox", { name: "RSC search" });
          const clear = page.getByRole("button", { name: "Clear RSC search" });
          await search.waitFor();
          assert.equal(await search.inputValue(), "Example query");
          await clear.click();
          await clear.waitFor({ state: "detached" });
          assert.equal(await search.inputValue(), "");
          assert.ok(await search.evaluate((input) => input === input.ownerDocument.activeElement));
        }
      }
      assert.equal(
        new Set(snapshots.map(({ sha256 }) => sha256)).size,
        1,
        `Visual parity across consumers: ${JSON.stringify(snapshots)}`,
      );
      visualSnapshots.push({ engine: name, consumers: snapshots });
      if (workspace) {
        await page.goto(workspace);
        const workspaceButton = page.getByRole("button", { name: /Example button/ });
        assert.equal(await workspaceButton.getAttribute("type"), "button");
        assert.equal(await workspaceButton.getAttribute("data-variant"), "primary");
        await workspaceButton.click();
        assert.equal(new URL(page.url()).hash, "");
      }
      assert.deepEqual(errors, []);
      console.log(`${name} screenshot SHA-256: ${snapshots[0].sha256}`);
    } finally {
      await browser.close();
    }
  });
}

test("record the canonical token-derived Text and Separator browser matrix", async () => {
  assert.equal(
    componentRuns.length,
    18,
    "three browser engines × three packed consumers × two themes",
  );
  assert.equal(accessibilityRuns.length, 9, "three browser engines × three packed consumers");
  const tokenPath = new URL("../../suna-tokens/tokens/canonical.tokens.json", import.meta.url);
  const evidence = {
    schemaVersion: 1,
    oracle: {
      path: "packages/suna-tokens/tokens/canonical.tokens.json",
      sha256: createHash("sha256").update(readFileSync(tokenPath)).digest("hex"),
      contract: referenceContract,
    },
    coverage: {
      packedConsumerBrowserCombinations: componentRuns.length / 2,
      themeRuns: componentRuns.length,
      perConsumerBrowserCombination: {
        measuredMappings: 308,
        textSizeMappings: 50,
        fontWeightMappings: 18,
        semanticColorMappings: 18,
        fontFamilyMappings: 4,
        typographyFamilyInteractions: 100,
        logicalAlignmentMappings: 16,
        inheritedAlignmentChecks: 2,
        wrappingModes: 8,
        semanticElements: 24,
        truncationModes: 4,
        numericFeatureChecks: 4,
        contrastContexts: 20,
        rtlTruncationModes: 2,
        separatorBaseCases: 24,
        separatorLayouts: 12,
        rtlSeparatorChecks: 2,
      },
      uniqueIdentifiers: {
        textSizes: 25,
        fontWeights: 9,
        semanticColors: 9,
        fontFamilies: 2,
        sizeFamilyPairs: 50,
        alignments: 4,
        wrappingModes: 4,
        semanticElements: 12,
        truncationModes: 2,
        numericFeatures: 1,
        contrastContexts: 10,
        separatorOrientations: 2,
        separatorVariants: 3,
        separatorDecorativeStates: 2,
        separatorBaseMatrix: 24,
      },
      rationale:
        "The 308 mappings per packed-consumer/browser pair exhaust independent token dimensions and the meaningful size × family interaction. Effective family and weight are checked separately from their recorded source composite values because the public family/weight defaults override those composite fields. Alignments include LTR/RTL plus inherited alignment, wrapping includes native support detection, numeric behavior covers sans and mono fonts, and contrast is measured in canonical default/inverse contexts. Separator covers the full theme × orientation × variant × decorative product.",
    },
    runs: componentRuns,
    accessibilityRuns,
    buttonVisualSnapshots: visualSnapshots,
    cssomNormalizations: [
      {
        property: "letter-spacing",
        canonicalValue: "0px",
        computedValue: "normal",
        equivalentValue: "0px",
        browsers: [
          ...new Set(
            componentRuns
              .filter(({ cssomNormalizations }) => cssomNormalizations.length)
              .map(({ engine }) => engine),
          ),
        ],
      },
    ],
    totals: {
      packedConsumerBrowserCombinations: 9,
      measuredMappings: 2772,
      separatorBaseMatrixPerConsumerBrowserCombination: 24,
      separatorBaseMatrixAcrossNineCombinations: 216,
    },
    unsupportedWrappingCapabilities: componentRuns.flatMap(
      ({ engine, consumer, theme, wrapping }) =>
        wrapping
          .filter(({ supported }) => !supported)
          .map(({ value }) => ({ engine, consumer, theme, value })),
    ),
    discrepancies: [],
    limitations: [
      "Playwright Chromium, Firefox and WebKit are automated browser evidence; WebKit is not genuine Safari.",
      "The fixture uses locally packaged fonts and has no screen-reader or native assistive-technology evidence.",
      "200% text enlargement is simulated by doubling computed Text font size and line height; 400% zoom is represented by a 1280-to-320 CSS-pixel reflow viewport.",
      "Contrast is measured for canonical Text colors on the default surface, inverse Text and strong Separator on the inverse surface. These results do not establish universal contrast across consumer backgrounds.",
      "Where a canonical zero letter-spacing token is computed as CSSOM `normal`, the oracle normalizes that equivalent zero value to 0px for comparison while preserving the raw computed value in each run.",
    ],
  };
  const output = process.env.SUNA_UI_VISUAL_MATRIX_PATH;
  if (output) await writeFile(output, JSON.stringify(evidence, null, 2) + "\n");
});
