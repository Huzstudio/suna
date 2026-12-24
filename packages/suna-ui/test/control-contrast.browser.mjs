import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement as h } from "react";
import { Separator } from "../dist/separator.js";
import { Slider } from "../dist/slider.js";
import { SegmentedControl } from "../dist/segmented-control.js";

const requireThemes = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemes("react-dom/server");
const { chromium, firefox, webkit } = requireThemes("@playwright/test");
const css = (
  await Promise.all(
    [
      "../../suna-tokens/dist/tokens.css",
      "../../suna-themes/dist/styles/theme.css",
      "../dist/styles.css",
    ].map((path) => readFile(new URL(path, import.meta.url), "utf8")),
  )
).join("\n");

const content = renderToStaticMarkup(
  h(
    "main",
    { style: { background: "var(--suna-color-background-default)" } },
    h(Slider, { "aria-label": "Level", defaultValue: 50, style: { width: 200 } }),
    h(SegmentedControl, {
      legend: "View",
      name: "view",
      defaultValue: "list",
      options: [
        { label: "List", value: "list" },
        { label: "Grid", value: "grid" },
      ],
    }),
    ...["default", "canvas", "inverse"].map((surface) =>
      h(
        "section",
        {
          key: surface,
          "data-test-surface": surface,
          style: { background: `var(--suna-color-background-${surface})` },
        },
        ...["subtle", "default", "strong"].map((variant) =>
          h(Separator, { key: variant, variant, decorative: false }),
        ),
      ),
    ),
    h(Separator, { "data-test-decorative": "", variant: "subtle" }),
  ),
);

function rgb(text) {
  return text
    .match(/[\d.]+/g)
    .slice(0, 3)
    .map(Number);
}
function ratio(first, second) {
  const luminance = (values) =>
    values
      .map((value) => {
        const channel = value / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      })
      .reduce((total, value, index) => total + value * [0.2126, 0.7152, 0.0722][index], 0);
  const firstLum = luminance(first);
  const secondLum = luminance(second);
  return (Math.max(firstLum, secondLum) + 0.05) / (Math.min(firstLum, secondLum) + 0.05);
}

for (const [engineName, engine] of Object.entries({ chromium, firefox, webkit })) {
  test(`${engineName}: essential separators, slider range and selected segments contrast`, async () => {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({ deviceScaleFactor: 1 });
      for (const mode of ["light", "dark"]) {
        await page.setContent(`<html data-theme="${mode}"><style>${css}</style>${content}</html>`);
        const separators = await page.getByRole("separator").evaluateAll((nodes) =>
          nodes.map((element) => ({
            color: window.getComputedStyle(element).borderBlockStartColor,
            surface: window.getComputedStyle(element.parentElement).backgroundColor,
          })),
        );
        assert.equal(separators.length, 9);
        for (const { color, surface } of separators) {
          assert.ok(
            ratio(rgb(color), rgb(surface)) >= 3,
            `${mode} essential separator ${color} on ${surface}`,
          );
        }
        const decorative = await page
          .locator("[data-test-decorative]")
          .evaluate((el) => window.getComputedStyle(el).borderBlockStartColor);
        assert.notEqual(decorative, separators[0].color);

        const segment = await page
          .locator('[data-suna-component="radio"]')
          .first()
          .evaluate((el) => ({
            indicator: window.getComputedStyle(el, "::after").borderTopColor,
            width: window.getComputedStyle(el, "::after").borderTopWidth,
            outside: window.getComputedStyle(el.parentElement).backgroundColor,
            inside: window.getComputedStyle(el).backgroundColor,
          }));
        assert.ok(Number.parseFloat(segment.width) > 0);
        assert.ok(
          ratio(rgb(segment.indicator), rgb(segment.outside)) >= 3,
          `${mode} segment outside`,
        );
        assert.ok(
          ratio(rgb(segment.indicator), rgb(segment.inside)) >= 3,
          `${mode} segment inside`,
        );

        const slider = page.getByRole("slider");
        const capture = await slider.screenshot();
        const colors = await slider.evaluate(async (input, encoded) => {
          const blob = await (await fetch("data:image/png;base64," + encoded)).blob();
          const image = await window.createImageBitmap(blob);
          const canvas = document.createElement("canvas");
          canvas.width = image.width;
          canvas.height = image.height;
          const context = canvas.getContext("2d");
          context.drawImage(image, 0, 0);
          const pixel = Array.from(
            context.getImageData(Math.floor(image.width / 4), Math.floor(image.height / 2), 1, 1)
              .data,
          ).slice(0, 3);
          return { pixel, surface: window.getComputedStyle(input.parentElement).backgroundColor };
        }, capture.toString("base64"));
        assert.ok(
          ratio(colors.pixel, rgb(colors.surface)) >= 3,
          `${mode} slider track: ${JSON.stringify(colors)}`,
        );
      }
    } finally {
      await browser.close();
    }
  });
}
