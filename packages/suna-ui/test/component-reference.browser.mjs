import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const tokens = JSON.parse(
  readFileSync(new URL("../../suna-tokens/tokens/canonical.tokens.json", import.meta.url)),
);

const sizes = {
  xs: ["body", "xs"],
  sm: ["body", "sm"],
  md: ["body", "md"],
  lg: ["body", "lg"],
  "display-xl": ["display", "xl"],
  "display-lg": ["display", "lg"],
  "display-md": ["display", "md"],
  "display-sm": ["display", "sm"],
  "heading-h1": ["heading", "h1"],
  "heading-h2": ["heading", "h2"],
  "heading-h3": ["heading", "h3"],
  "heading-h4": ["heading", "h4"],
  "heading-h5": ["heading", "h5"],
  "heading-h6": ["heading", "h6"],
  "label-lg": ["label", "lg"],
  "label-md": ["label", "md"],
  "label-sm": ["label", "sm"],
  "label-xs": ["label", "xs"],
  "caption-lg": ["caption", "lg"],
  "caption-md": ["caption", "md"],
  "caption-sm": ["caption", "sm"],
  "code-lg": ["code", "lg"],
  "code-md": ["code", "md"],
  "code-sm": ["code", "sm"],
  "code-xs": ["code", "xs"],
};

const colors = {
  default: ["foreground", "primary"],
  secondary: ["foreground", "secondary"],
  muted: ["foreground", "tertiary"],
  inverse: ["foreground", "inverse"],
  brand: ["foreground", "link"],
  success: ["status", "success", "foreground"],
  warning: ["status", "warning", "foreground"],
  danger: ["status", "error", "foreground"],
  info: ["status", "info", "foreground"],
};

const weights = [
  "thin",
  "extralight",
  "light",
  "regular",
  "medium",
  "semibold",
  "bold",
  "extrabold",
  "black",
];
const families = ["sans", "mono"];
const alignments = ["start", "center", "end", "justify"];
const wrapping = ["wrap", "nowrap", "balance", "pretty"];
const orientations = ["horizontal", "vertical"];
const variants = ["subtle", "default", "strong"];
const themes = ["light", "dark"];

const token = (root, path) => path.reduce((current, part) => current[part], root);
const typographyReferences = Object.entries(sizes).map(([size, [group, key]]) => {
  const path = ["semantic", "typography", group, key];
  const composite = token(tokens, path);
  const value = composite.$value;
  const lineHeight = composite.$extensions.payhuz.absoluteLineHeight;
  return {
    size,
    tokenPath: path.join("."),
    compositeFamily: value.fontFamily.join(", "),
    fontSize: `${value.fontSize.value}${value.fontSize.unit}`,
    compositeWeight: value.fontWeight,
    lineHeight: `${lineHeight.value}${lineHeight.unit}`,
    letterSpacing: `${value.letterSpacing.value}${value.letterSpacing.unit}`,
  };
});

const colorReferences = Object.fromEntries(
  Object.entries(colors).map(([name, path]) => [
    name,
    Object.fromEntries(
      themes.map((theme) => {
        const fullPath = ["semantic", "color", theme, ...path];
        return [
          theme,
          {
            tokenPath: fullPath.join("."),
            value: token(tokens, fullPath).$extensions.payhuz.sourceValue,
          },
        ];
      }),
    ),
  ]),
);

const weightReferences = Object.fromEntries(
  weights.map((name) => [
    name,
    token(tokens, ["primitive", "typography", "font", "weight", name, "weight"]).$value,
  ]),
);
const familyReferences = Object.fromEntries(
  families.map((name) => [
    name,
    token(tokens, ["primitive", "typography", "font", "family", name]).$value.join(", "),
  ]),
);
const fontName = (family) => familyReferences[family].split(",", 1)[0].replaceAll('"', "").trim();
const relativeLuminance = (hex) => {
  const value = hex.replace("#", "");
  const channels = value.match(/.{2}/g).map((part) => Number.parseInt(part, 16) / 255);
  const [red, green, blue] = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};
const contrastRatio = (first, second) => {
  const values = [relativeLuminance(first), relativeLuminance(second)].sort((a, b) => b - a);
  return Number(((values[0] + 0.05) / (values[1] + 0.05)).toFixed(2));
};
const normalizeLetterSpacing = (value) => (value === "normal" ? "0px" : value);
const borderReferences = Object.fromEntries(
  variants.map((variant) => [
    variant,
    Object.fromEntries(
      themes.map((theme) => {
        const widthPath = ["semantic", "border", "divider", variant, "width-px"];
        const colorPath = ["semantic", "color", theme, "border", variant];
        return [
          theme,
          {
            width: `${token(tokens, widthPath).$value.value}${token(tokens, widthPath).$value.unit}`,
            widthTokenPath: widthPath.join("."),
            color: token(tokens, colorPath).$extensions.payhuz.sourceValue,
            colorTokenPath: colorPath.join("."),
          },
        ];
      }),
    ),
  ]),
);
const essentialBorderReferences = Object.fromEntries(
  themes.map((theme) => {
    const path = ["semantic", "color", theme, "border", "interactive"];
    const alias = token(tokens, path).$value;
    const primitive = token(tokens, alias.slice(1, -1).split("."));
    return [theme, primitive.$value.hex];
  }),
);

function rgb(hex) {
  const value = hex.replace("#", "");
  const digits = value.length === 3 ? [...value].map((x) => x + x).join("") : value;
  const channels = digits.match(/.{2}/g).map((part) => Number.parseInt(part, 16));
  return `rgb(${channels.join(", ")})`;
}

export const referenceContract = {
  themes,
  sizes: typographyReferences,
  weights: weightReferences,
  colors: colorReferences,
  families: familyReferences,
  alignments,
  wrapping,
  separators: borderReferences,
  essentialSeparatorColors: essentialBorderReferences,
  contrast: Object.fromEntries(
    themes.map((theme) => {
      const surface = token(tokens, ["semantic", "color", theme, "surface", "default"]).$extensions
        .payhuz.sourceValue;
      const inverseSurface = token(tokens, ["semantic", "color", theme, "background", "inverse"])
        .$extensions.payhuz.sourceValue;
      return [
        theme,
        {
          textOnDefaultSurface: Object.fromEntries(
            Object.entries(colorReferences).map(([name, values]) => [
              name,
              contrastRatio(values[theme].value, surface),
            ]),
          ),
          inverseTextOnInverseSurface: contrastRatio(
            colorReferences.inverse[theme].value,
            inverseSurface,
          ),
          essentialSeparatorOnInverseSurface: contrastRatio(
            essentialBorderReferences[theme],
            inverseSurface,
          ),
        },
      ];
    }),
  ),
  semanticElements: [
    "span",
    "p",
    "div",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "strong",
    "em",
    "small",
  ],
};

export async function verifyComponentReferences(page, { engine, consumer }) {
  const measured = [];
  const originalRootTheme = await page.evaluate(() => ({
    theme: document.documentElement.getAttribute("data-theme"),
    colorScheme: document.documentElement.style.getPropertyValue("color-scheme"),
    colorSchemePriority: document.documentElement.style.getPropertyPriority("color-scheme"),
  }));
  try {
    for (const theme of themes) {
      const expectedColors = Object.fromEntries(
        Object.entries(colorReferences).map(([name, values]) => [name, rgb(values[theme].value)]),
      );
      const actual = await page.evaluate(
        async ({
          theme,
          sizes,
          weights,
          colors,
          families,
          alignments,
          wrapping,
          orientations,
          variants,
        }) => {
          document.documentElement.dataset.theme = theme;
          document.documentElement.style.colorScheme = theme;
          const host = document.createElement("div");
          host.style.cssText =
            "position:fixed;inset-block-start:0;inset-inline-start:-10000px;inline-size:320px;";
          const text = document.createElement("span");
          text.dataset.sunaComponent = "text";
          text.dataset.weight = "regular";
          text.dataset.family = "sans";
          text.dataset.color = "default";
          text.textContent = "Suna 0123456789";
          host.append(text);
          document.body.append(host);
          await Promise.all(
            Object.values(families).map((family) =>
              document.fonts.load(
                `400 16px "${family.split(",", 1)[0].replaceAll('"', "").trim()}"`,
              ),
            ),
          );
          const computed = () => window.getComputedStyle(text);
          const typography = sizes.map((reference) => {
            text.dataset.size = reference.size;
            const style = computed();
            return {
              size: reference.size,
              fontSize: style.fontSize,
              lineHeight: style.lineHeight,
              letterSpacing: style.letterSpacing,
              family: style.fontFamily,
              compositeFamily: reference.compositeFamily,
              compositeWeight: reference.compositeWeight,
              weight: style.fontWeight,
            };
          });
          const numericWeights = weights.map((name) => {
            text.dataset.weight = name;
            return { weight: name, actual: computed().fontWeight };
          });
          text.dataset.weight = "regular";
          const semanticColors = Object.entries(colors).map(([name, expected]) => {
            text.dataset.color = name;
            return { color: name, expected, actual: computed().color };
          });
          const fontFamilies = Object.entries(families).map(([name, expected]) => {
            text.dataset.family = name;
            return {
              family: name,
              expected,
              actual: computed().fontFamily,
              loaded: document.fonts.check(
                `400 16px "${expected.split(",", 1)[0].replaceAll('"', "").trim()}"`,
              ),
            };
          });
          const familyInteractions = [];
          for (const [family, expected] of Object.entries(families)) {
            text.dataset.family = family;
            for (const reference of sizes) {
              text.dataset.size = reference.size;
              const style = computed();
              familyInteractions.push({
                size: reference.size,
                family,
                expected,
                actual: style.fontFamily,
                fontSize: style.fontSize,
                lineHeight: style.lineHeight,
                letterSpacing: style.letterSpacing,
                loaded: document.fonts.check(
                  `400 16px "${expected.split(",", 1)[0].replaceAll('"', "").trim()}"`,
                ),
              });
            }
          }
          const logicalAlignment = [];
          for (const direction of ["ltr", "rtl"]) {
            text.dir = direction;
            for (const alignment of alignments) {
              text.dataset.align = alignment;
              logicalAlignment.push({
                direction,
                alignment,
                actual: computed().textAlign,
                actualDirection: computed().direction,
              });
            }
          }
          host.style.textAlign = "end";
          text.removeAttribute("data-align");
          const inheritedAlignment = computed().textAlign;
          host.style.removeProperty("text-align");
          const wrappingModes = wrapping.map((value) => {
            text.dataset.wrap = value;
            return {
              value,
              supported: window.CSS.supports("text-wrap", value),
              actual: computed().getPropertyValue("text-wrap").trim(),
            };
          });

          const semanticElements = [
            "span",
            "p",
            "div",
            "h1",
            "h2",
            "h3",
            "h4",
            "h5",
            "h6",
            "strong",
            "em",
            "small",
          ].map((tag) => {
            const element = document.createElement(tag);
            element.dataset.sunaComponent = "text";
            element.dataset.size = "md";
            element.dataset.weight = "regular";
            element.textContent = "Semantic text";
            host.append(element);
            const style = window.getComputedStyle(element);
            const value = {
              tag,
              size: style.fontSize,
              weight: style.fontWeight,
              role: element.getAttribute("role"),
            };
            element.remove();
            return value;
          });

          const truncation = ["#truncated-text", "#clamped-text"].map((selector) => {
            const element = document.querySelector(selector);
            const style = window.getComputedStyle(element);
            const rect = element.getBoundingClientRect();
            return {
              kind: selector === "#truncated-text" ? "truncate" : "lineClamp",
              text: element.textContent,
              title: element.getAttribute("title"),
              width: rect.width,
              height: rect.height,
              scrollWidth: element.scrollWidth,
              clientWidth: element.clientWidth,
              lineHeight: style.lineHeight,
              display: style.display,
              textOverflow: style.textOverflow,
              whiteSpace: style.whiteSpace,
              clamp: style.getPropertyValue("-webkit-line-clamp").trim(),
            };
          });
          const rtlTruncationElement = document.querySelector("#truncated-text");
          rtlTruncationElement.dir = "rtl";
          const rtlTruncationStyle = window.getComputedStyle(rtlTruncationElement);
          const rtlTruncation = {
            direction: rtlTruncationStyle.direction,
            text: rtlTruncationElement.textContent,
            title: rtlTruncationElement.getAttribute("title"),
            textOverflow: rtlTruncationStyle.textOverflow,
            scrollWidth: rtlTruncationElement.scrollWidth,
            clientWidth: rtlTruncationElement.clientWidth,
          };
          rtlTruncationElement.dir = "ltr";

          const rgbParts = (value) =>
            value
              .match(/[\d.]+/g)
              .slice(0, 3)
              .map(Number);
          const luminance = (value) => {
            const [red, green, blue] = rgbParts(value).map((channel) => {
              const normalized = channel / 255;
              return normalized <= 0.04045
                ? normalized / 12.92
                : ((normalized + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
          };
          const contrast = (first, second) => {
            const sorted = [luminance(first), luminance(second)].sort((a, b) => b - a);
            return Number(((sorted[0] + 0.05) / (sorted[1] + 0.05)).toFixed(2));
          };
          const surface = window.getComputedStyle(document.querySelector("main")).backgroundColor;
          const semanticTextContrast = Object.keys(colors)
            .filter((name) => name !== "inverse")
            .map((name) => {
              const element = document.querySelector(`#text-color-${name}`);
              const foreground = window.getComputedStyle(element).color;
              return {
                color: name,
                foreground,
                background: surface,
                ratio: contrast(foreground, surface),
              };
            });
          const inverseText = document.querySelector("#inverse-text");
          const inverseContext = document.querySelector("#inverse-context");
          const inverseTextContrast = {
            foreground: window.getComputedStyle(inverseText).color,
            background: window.getComputedStyle(inverseContext).backgroundColor,
          };
          inverseTextContrast.ratio = contrast(
            inverseTextContrast.foreground,
            inverseTextContrast.background,
          );
          const essentialSeparator = document.querySelector("#essential-divider");
          const separatorStyle = window.getComputedStyle(essentialSeparator);
          const separatorContrast = {
            foreground: separatorStyle.borderInlineStartColor,
            background: window.getComputedStyle(inverseContext).backgroundColor,
          };
          separatorContrast.ratio = contrast(
            separatorContrast.foreground,
            separatorContrast.background,
          );

          const measureDigitAdvances = (element) => {
            const probe = element.cloneNode(false);
            probe.removeAttribute("id");
            probe.setAttribute("aria-hidden", "true");
            probe.replaceChildren();
            probe.style.position = "fixed";
            probe.style.inset = "0 auto auto 0";
            probe.style.visibility = "hidden";
            probe.style.inlineSize = "max-content";
            probe.style.maxInlineSize = "none";
            probe.style.whiteSpace = "nowrap";
            for (const digit of new Set(
              [...element.textContent].filter((value) => /[0-9]/.test(value)),
            )) {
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
            return widths;
          };

          const numericElement = document.querySelector("#tabular-text");
          const numericWidths = measureDigitAdvances(numericElement);
          const numeric = {
            text: numericElement.textContent,
            feature: window.getComputedStyle(numericElement).fontVariantNumeric,
            loaded: document.fonts.check(
              `400 16px "${families.sans.split(",", 1)[0].replaceAll('"', "").trim()}"`,
            ),
            widths: numericWidths,
          };
          const monoNumericElement = document.querySelector("#tabular-mono-text");
          const monoNumericWidths = measureDigitAdvances(monoNumericElement);
          const monoNumeric = {
            text: monoNumericElement.textContent,
            feature: window.getComputedStyle(monoNumericElement).fontVariantNumeric,
            loaded: document.fonts.check(
              `400 16px "${families.mono.split(",", 1)[0].replaceAll('"', "").trim()}"`,
            ),
            widths: monoNumericWidths,
          };

          const separatorCases = [];
          for (const orientation of orientations) {
            for (const variant of variants) {
              for (const decorative of [true, false]) {
                const parent = document.createElement("div");
                parent.style.cssText = `display:${orientation === "vertical" ? "flex" : "block"};inline-size:200px;block-size:40px;`;
                const separator = document.createElement("div");
                separator.dataset.sunaComponent = "separator";
                separator.dataset.orientation = orientation;
                separator.dataset.variant = variant;
                if (decorative) separator.setAttribute("aria-hidden", "true");
                else {
                  separator.setAttribute("role", "separator");
                  separator.setAttribute("aria-orientation", orientation);
                }
                parent.append(separator);
                host.append(parent);
                const style = window.getComputedStyle(separator);
                const rect = separator.getBoundingClientRect();
                separatorCases.push({
                  orientation,
                  variant,
                  decorative,
                  width: rect.width,
                  height: rect.height,
                  activeBorderWidth:
                    orientation === "horizontal"
                      ? style.borderBlockStartWidth
                      : style.borderInlineStartWidth,
                  activeBorderColor:
                    orientation === "horizontal"
                      ? style.borderBlockStartColor
                      : style.borderInlineStartColor,
                  role: separator.getAttribute("role"),
                  ariaHidden: separator.getAttribute("aria-hidden"),
                  ariaOrientation: separator.getAttribute("aria-orientation"),
                  focusable: separator.hasAttribute("tabindex"),
                });
                parent.remove();
              }
            }
          }

          const layoutCases = [];
          for (const orientation of orientations) {
            for (const layout of ["flow", "flex", "grid"]) {
              const parent = document.createElement("div");
              parent.style.cssText = `display:${layout === "flow" ? "block" : layout};inline-size:200px;block-size:40px;`;
              if (layout === "flex")
                parent.style.flexDirection = orientation === "horizontal" ? "column" : "row";
              const separator = document.createElement("div");
              separator.dataset.sunaComponent = "separator";
              separator.dataset.orientation = orientation;
              separator.dataset.variant = "default";
              parent.append(separator);
              host.append(parent);
              const rect = separator.getBoundingClientRect();
              layoutCases.push({ orientation, layout, width: rect.width, height: rect.height });
              parent.remove();
            }
          }

          const rtlSeparatorParent = document.createElement("div");
          rtlSeparatorParent.dir = "rtl";
          rtlSeparatorParent.style.cssText = "display:flex;inline-size:200px;block-size:40px;";
          const rtlSeparator = document.createElement("div");
          rtlSeparator.dataset.sunaComponent = "separator";
          rtlSeparator.dataset.orientation = "vertical";
          rtlSeparator.dataset.variant = "default";
          rtlSeparatorParent.append(rtlSeparator);
          host.append(rtlSeparatorParent);
          const rtlSeparatorBounds = {
            left: rtlSeparator.getBoundingClientRect().left,
            right: rtlSeparator.getBoundingClientRect().right,
            parentRight: rtlSeparatorParent.getBoundingClientRect().right,
            direction: window.getComputedStyle(rtlSeparator).direction,
          };

          host.remove();
          return {
            theme,
            typography,
            weights: numericWeights,
            colors: semanticColors,
            families: fontFamilies,
            familyInteractions,
            alignments: logicalAlignment,
            inheritedAlignment,
            wrapping: wrappingModes,
            semanticElements,
            truncation,
            rtlTruncation,
            numeric,
            monoNumeric,
            semanticTextContrast,
            inverseTextContrast,
            separatorContrast,
            separators: separatorCases,
            layouts: layoutCases,
            rtlSeparator: rtlSeparatorBounds,
          };
        },
        {
          theme,
          sizes: typographyReferences,
          weights: Object.keys(weightReferences),
          colors: expectedColors,
          families: familyReferences,
          alignments,
          wrapping,
          orientations,
          variants,
        },
      );

      for (const [index, expected] of typographyReferences.entries()) {
        const value = actual.typography[index];
        assert.equal(
          value.fontSize,
          expected.fontSize,
          `${engine}/${consumer}/${theme}/${expected.size} font size`,
        );
        assert.equal(
          value.lineHeight,
          expected.lineHeight,
          `${engine}/${consumer}/${theme}/${expected.size} line height`,
        );
        assert.equal(
          normalizeLetterSpacing(value.letterSpacing),
          expected.letterSpacing,
          `${engine}/${consumer}/${theme}/${expected.size} letter spacing`,
        );
        assert.equal(
          Number(value.weight),
          weightReferences.regular,
          `${engine}/${consumer}/${theme}/${expected.size} default weight`,
        );
        assert.equal(value.compositeFamily, expected.compositeFamily);
        assert.equal(value.compositeWeight, expected.compositeWeight);
        assert(
          value.family.includes(fontName("sans")),
          `${engine}/${consumer}/${theme}/${expected.size} default family overrides its composite family`,
        );
      }
      for (const value of actual.weights) {
        assert.equal(
          Number(value.actual),
          weightReferences[value.weight],
          `${engine}/${consumer}/${theme}/${value.weight} weight`,
        );
      }
      for (const value of actual.colors) {
        assert.equal(
          value.actual,
          value.expected,
          `${engine}/${consumer}/${theme}/${value.color} color`,
        );
      }
      for (const value of actual.families) {
        assert(
          value.actual.includes(fontName(value.family)),
          `${engine}/${consumer}/${value.family} uses its canonical family token`,
        );
        assert.equal(value.loaded, true, `${engine}/${consumer}/${value.family} local font loaded`);
      }
      for (const value of actual.familyInteractions) {
        assert(value.actual.includes(fontName(value.family)));
        assert.equal(
          value.fontSize,
          typographyReferences.find(({ size }) => size === value.size).fontSize,
        );
        assert.equal(
          value.lineHeight,
          typographyReferences.find(({ size }) => size === value.size).lineHeight,
        );
        assert.equal(
          normalizeLetterSpacing(value.letterSpacing),
          typographyReferences.find(({ size }) => size === value.size).letterSpacing,
        );
        assert.equal(
          value.loaded,
          true,
          `${engine}/${consumer}/${value.family}/${value.size} font loaded`,
        );
      }
      for (const value of actual.alignments) {
        assert.equal(
          value.actual,
          value.alignment,
          `${engine}/${consumer}/${value.direction}/${value.alignment}`,
        );
        assert.equal(value.actualDirection, value.direction);
      }
      assert.equal(
        actual.inheritedAlignment,
        "end",
        `${engine}/${consumer}/${theme} preserves inherited alignment`,
      );
      for (const value of actual.wrapping) {
        if (value.supported) assert.equal(value.actual, value.value);
      }
      assert.equal(actual.semanticElements.length, 12);
      for (const value of actual.semanticElements) {
        assert.equal(value.size, "16px");
        assert.equal(Number(value.weight), weightReferences.regular);
        assert.equal(value.role, null);
      }
      const [truncate, lineClamp] = actual.truncation;
      assert.equal(truncate.kind, "truncate");
      assert(truncate.scrollWidth > truncate.clientWidth);
      assert.equal(truncate.textOverflow, "ellipsis");
      assert.equal(truncate.whiteSpace, "nowrap");
      assert.equal(truncate.title, null);
      assert.equal(lineClamp.kind, "lineClamp");
      assert.equal(lineClamp.clamp, "2");
      assert(lineClamp.height <= Number.parseFloat(lineClamp.lineHeight) * 2 + 1);
      assert.match(lineClamp.text, /complete accessible source text/);
      assert.equal(actual.rtlTruncation.direction, "rtl");
      assert(actual.rtlTruncation.scrollWidth > actual.rtlTruncation.clientWidth);
      assert.equal(actual.rtlTruncation.textOverflow, "ellipsis");
      assert.equal(actual.rtlTruncation.title, null);
      assert.equal(actual.numeric.loaded, true);
      assert.match(actual.numeric.feature, /tabular-nums/);
      assert.equal(
        new Set(actual.numeric.widths).size,
        1,
        `${engine}/${consumer}/${theme}: tabular digit advance ${actual.numeric.widths}`,
      );
      assert.equal(actual.monoNumeric.loaded, true);
      assert.match(actual.monoNumeric.feature, /tabular-nums/);
      assert.equal(
        new Set(actual.monoNumeric.widths).size,
        1,
        `${engine}/${consumer}/${theme}: monospaced digit cell ${actual.monoNumeric.widths}`,
      );
      for (const value of actual.semanticTextContrast) {
        assert.equal(
          value.ratio,
          referenceContract.contrast[theme].textOnDefaultSurface[value.color],
          `${engine}/${consumer}/${theme}/${value.color} token-derived contrast oracle`,
        );
        assert(
          value.ratio >= 4.5,
          `${engine}/${consumer}/${theme}/${value.color} contrast ${value.ratio}:1`,
        );
      }
      assert.equal(
        actual.inverseTextContrast.ratio,
        referenceContract.contrast[theme].inverseTextOnInverseSurface,
      );
      assert(
        actual.inverseTextContrast.ratio >= 4.5,
        `${engine}/${consumer}/${theme} inverse Text contrast`,
      );
      assert.equal(
        actual.separatorContrast.ratio,
        referenceContract.contrast[theme].essentialSeparatorOnInverseSurface,
      );
      assert(
        actual.separatorContrast.ratio >= 3,
        `${engine}/${consumer}/${theme} essential Separator contrast`,
      );
      for (const value of actual.separators) {
        const reference = borderReferences[value.variant][theme];
        assert.equal(value.activeBorderWidth, reference.width);
        assert.equal(
          value.activeBorderColor,
          rgb(value.decorative ? reference.color : essentialBorderReferences[theme]),
        );
        assert.equal(value.width, value.orientation === "vertical" ? 1 : 200);
        assert.equal(value.height, value.orientation === "horizontal" ? 1 : 40);
        assert.equal(value.focusable, false);
        assert.equal(value.role, value.decorative ? null : "separator");
        assert.equal(value.ariaHidden, value.decorative ? "true" : null);
        assert.equal(value.ariaOrientation, value.decorative ? null : value.orientation);
      }
      for (const value of actual.layouts) {
        assert.equal(value.width, value.orientation === "vertical" ? 1 : 200);
        assert.equal(value.height, value.orientation === "horizontal" ? 1 : 40);
      }
      assert.equal(actual.rtlSeparator.direction, "rtl");
      assert(Math.abs(actual.rtlSeparator.parentRight - actual.rtlSeparator.right) < 0.1);

      measured.push({
        engine,
        consumer,
        theme,
        typography: actual.typography,
        weights: actual.weights,
        colors: actual.colors,
        families: actual.families,
        familyInteractions: actual.familyInteractions,
        cssomNormalizations: actual.typography
          .filter(({ letterSpacing }) => letterSpacing === "normal")
          .map(({ size }) => ({
            property: "letter-spacing",
            size,
            computed: "normal",
            equivalent: "0px",
          })),
        alignments: actual.alignments,
        inheritedAlignment: actual.inheritedAlignment,
        wrapping: actual.wrapping,
        semanticElements: actual.semanticElements,
        truncation: actual.truncation,
        rtlTruncation: actual.rtlTruncation,
        numeric: actual.numeric,
        monoNumeric: actual.monoNumeric,
        contrast: {
          semanticText: actual.semanticTextContrast,
          inverseText: actual.inverseTextContrast,
          essentialSeparator: actual.separatorContrast,
        },
        separators: actual.separators,
        layouts: actual.layouts,
        rtlSeparator: actual.rtlSeparator,
      });
    }
  } finally {
    await page.evaluate((state) => {
      const root = document.documentElement;
      if (state.theme === null) root.removeAttribute("data-theme");
      else root.setAttribute("data-theme", state.theme);
      if (state.colorScheme) {
        root.style.setProperty("color-scheme", state.colorScheme, state.colorSchemePriority);
      } else {
        root.style.removeProperty("color-scheme");
      }
    }, originalRootTheme);
  }
  return measured;
}
