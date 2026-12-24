import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { createElement as h } from "react";
import { Button, IconButton } from "@huzstudio/suna-ui";

const source = await readFile(process.argv[2]);
assert.equal(
  createHash("sha256").update(source).digest("hex"),
  "bc3b6d6b44eb452bd1be4ebd1db6e780b5ba6608e07c0d5eeeb16a33547a16f6",
);
const reference = JSON.parse(source);
const requireThemes = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemes("react-dom/server");
const { chromium } = requireThemes("@playwright/test");
const styles = await Promise.all(
  [
    "../../suna-tokens/dist/tokens.css",
    "../../suna-themes/dist/styles/theme.css",
    "../dist/styles.css",
  ].map((path) => readFile(new URL(path, import.meta.url), "utf8")),
);
const rgb = ({ hex, alpha }) => {
  assert.equal(alpha, 1);
  return `rgb(${hex
    .slice(1)
    .match(/../g)
    .map((value) => parseInt(value, 16))
    .join(", ")})`;
};

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const results = [];
  for (const [name, { variants }] of Object.entries(reference.components)) {
    const isButton = name === "Button";
    for (const row of variants) {
      const id = [name, row.theme, row.variant, row.size, row.state].join("/");
      const props = {
        variant: row.variant.toLowerCase(),
        size: row.size.toLowerCase(),
        loading: row.state === "Loading",
        disabled: row.state === "Disabled",
      };
      const component = isButton
        ? h(Button, props, row.label.text)
        : h(IconButton, { ...props, "aria-label": "Settings", icon: h("svg") });
      await page.mouse.move(0, 0);
      await page.setContent(
        `<style>${styles.join("\n")}</style><main data-theme="${row.theme.toLowerCase()}" style="padding:40px"><span tabindex="0" id="before"></span>${renderToStaticMarkup(component)}</main>`,
      );
      const button = page.locator("button");
      if (row.state === "Focus Visible") {
        await page.locator("#before").focus();
        await page.keyboard.press("Tab");
      }
      if (row.state === "Hover" || row.state === "Pressed") await button.hover();
      if (row.state === "Pressed") await page.mouse.down();
      const actual = await button.evaluate((el) => {
        const style = globalThis.getComputedStyle(el);
        const spinner = el.querySelector('[data-slot="spinner"]');
        const icon = el.querySelector('[data-slot="icon"]');
        return {
          spinnerWidth: spinner?.getBoundingClientRect().width ?? null,
          spinnerStroke: spinner
            ? parseFloat(globalThis.getComputedStyle(spinner.firstElementChild).strokeWidth)
            : null,
          iconWidth: icon?.getBoundingClientRect().width ?? null,
          background: style.backgroundColor,
          foreground: style.color,
          height: el.getBoundingClientRect().height,
          width: el.getBoundingClientRect().width,
          minWidth: parseFloat(style.minWidth),
          radius: parseFloat(style.borderRadius),
          gap: parseFloat(style.gap),
          paddingX: parseFloat(style.paddingInlineStart),
          paddingY: parseFloat(style.paddingBlockStart),
          fontSize: parseFloat(style.fontSize),
          fontWeight: Number(style.fontWeight),
          lineHeight: parseFloat(style.lineHeight),
          focusVisible: el.matches(":focus-visible"),
          outlineColor: style.outlineColor,
          outlineWidth: parseFloat(style.outlineWidth),
          outlineOffset: parseFloat(style.outlineOffset),
          shadow: style.boxShadow,
          border: parseFloat(style.getPropertyValue("--_action-border-width")),
        };
      });
      if (row.state === "Pressed") await page.mouse.up();
      assert.equal(actual.background, row.fill ? rgb(row.fill) : "rgba(0, 0, 0, 0)", id);
      assert.equal(actual.foreground, rgb((row.label ?? row.spinner ?? row.icon).color), id);
      assert.equal(actual.height, row.layout.height.value, id);
      assert.equal(actual.radius, row.layout.radius.value, id);
      assert.equal(actual.border, row.border?.width.value ?? 0, id);
      if (row.border) assert(actual.shadow.includes(rgb(row.border.color)), `${id}/border color`);
      if (row.spinner) {
        assert.equal(actual.spinnerWidth, row.spinner.size.value, id);
        assert.equal(actual.spinnerStroke, row.spinner.stroke.value, id);
      } else {
        assert.equal(actual.spinnerWidth, null, id);
        if (row.icon?.visible) assert.equal(actual.iconWidth, row.icon.size.value, id);
      }
      assert.equal(actual.focusVisible, Boolean(row.focusRing), id);
      if (row.focusRing) {
        assert.equal(actual.outlineWidth, row.focusRing.width.value, id);
        assert.equal(actual.outlineOffset, row.focusRing.offset.value, id);
        assert.equal(actual.outlineColor, rgb(row.focusRing.color), id);
      }
      if (isButton) {
        for (const property of ["minWidth", "gap", "paddingX", "paddingY", "fontSize"]) {
          assert.equal(actual[property], row.layout[property].value, `${id}/${property}`);
        }
        assert.equal(actual.fontWeight, row.label.weight, id);
        assert.equal(actual.lineHeight, row.label.lineHeight, id);
      } else {
        assert.equal(actual.width, row.layout.width.value, id);
      }
      if (row.effect) {
        for (const layer of row.effect.layers)
          assert(
            actual.shadow.includes(`${layer.color.a})`),
            `${id}: ${actual.shadow} expected alpha ${layer.color.a}`,
          );
      }
      results.push({ id, actual });
    }
  }
  console.log(JSON.stringify({ engine: browser.version(), count: results.length, results }));
} finally {
  await browser.close();
}
