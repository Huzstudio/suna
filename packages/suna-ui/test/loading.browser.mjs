import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { createElement as h } from "react";
import { Button, IconButton } from "@huzstudio/suna-ui";

const requireThemes = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemes("react-dom/server");
const playwright = requireThemes("@playwright/test");
const css = (
  await Promise.all(
    [
      new URL("../../suna-tokens/dist/tokens.css", import.meta.url),
      new URL("../../suna-themes/dist/styles/theme.css", import.meta.url),
      new URL("../dist/styles.css", import.meta.url),
    ].map((path) => readFile(path, "utf8")),
  )
).join("\n");
const variants = ["primary", "secondary", "outline", "ghost", "destructive"];
const sizes = ["sm", "md", "lg", "xl"];
const icon = h("svg", { viewBox: "0 0 24 24" }, h("circle", { cx: 12, cy: 12, r: 8 }));
const makeCases = () =>
  variants.flatMap((variant) =>
    sizes.flatMap((size) => [
      [IconButton, { variant, size, icon, "aria-label": "Settings" }, "Settings"],
      ...[false, true].flatMap((fullWidth) =>
        [
          [false, false],
          [true, false],
          [false, true],
          [true, true],
        ].map(([leading, trailing]) => [
          Button,
          {
            variant,
            size,
            fullWidth,
            leadingIcon: leading ? icon : null,
            trailingIcon: trailing ? icon : null,
            children: "Create payment",
          },
          "Create payment",
        ]),
      ),
    ]),
  );

for (const engine of process.argv.slice(2)) {
  const browser = await playwright[engine].launch();
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    const cases = makeCases();
    for (const theme of ["light", "dark"]) {
      const markup = cases
        .map(
          ([Component, props], index) =>
            `<div style="width:320px"><div id="case-${index}">${renderToStaticMarkup(h(Component, props))}<span data-adjacent>Adjacent</span></div></div>`,
        )
        .join("");
      await page.setContent(
        `<style>${css}</style><main data-suna-theme="${theme}">${markup}</main>`,
      );
      for (const [index, [Component, props, name]] of cases.entries()) {
        const container = page.locator(`#case-${index}`);
        const button = container.getByRole("button", { name, exact: true });
        const adjacent = container.locator("[data-adjacent]");
        const nameBefore = await button.getAttribute("aria-label");
        await button.focus();
        const bounds = await button.boundingBox();
        const adjacentBounds = await adjacent.boundingBox();
        const busy = renderToStaticMarkup(h(Component, { ...props, loading: true }));
        await button.evaluate((element, html) => {
          const template = document.createElement("template");
          template.innerHTML = html;
          const expected = template.content.firstElementChild;
          for (const attribute of expected.attributes)
            element.setAttribute(attribute.name, attribute.value);
          element.append(expected.querySelector('[data-slot="spinner"]'));
        }, busy);
        assert.equal(await button.count(), 1);
        assert.equal(await button.getAttribute("aria-label"), nameBefore);
        assert.equal(await button.evaluate((element) => element === document.activeElement), true);
        assert.deepEqual(await button.boundingBox(), bounds);
        assert.deepEqual(await adjacent.boundingBox(), adjacentBounds);
        const spinner = button.locator('[data-slot="spinner"]');
        const spinnerBounds = await spinner.boundingBox();
        assert(
          Math.abs(spinnerBounds.x + spinnerBounds.width / 2 - (bounds.x + bounds.width / 2)) <=
            0.5,
        );
        assert(
          Math.abs(spinnerBounds.y + spinnerBounds.height / 2 - (bounds.y + bounds.height / 2)) <=
            0.5,
        );
        assert.equal(
          await spinner.evaluate((element) => globalThis.getComputedStyle(element).animationName),
          "none",
        );
        assert(
          await button.evaluate((element) =>
            [...element.children].every(
              (slot) =>
                slot.dataset.slot === "spinner" ||
                globalThis.getComputedStyle(slot).opacity === "0",
            ),
          ),
        );
        await button.evaluate((element) => {
          for (const name of ["data-loading", "aria-disabled", "aria-busy"])
            element.removeAttribute(name);
          element.querySelector('[data-slot="spinner"]').remove();
        });
        assert.deepEqual(await button.boundingBox(), bounds);
        assert.deepEqual(await adjacent.boundingBox(), adjacentBounds);
        assert(
          await button.evaluate((element) =>
            [...element.children].every(
              (slot) => globalThis.getComputedStyle(slot).opacity === "1",
            ),
          ),
        );
      }
      console.log(engine, theme, cases.length, "loading geometry cases passed");
    }
    await page.setViewportSize({ width: 320, height: 600 });
    const longLabel = "Yeni ödeme oluştur ve işlem ayrıntılarını doğrula";
    const sample = renderToStaticMarkup(
      h(Button, { fullWidth: true, leadingIcon: icon, trailingIcon: icon, size: "xl" }, longLabel),
    );
    await page.setContent(
      `<style>${css} [data-slot="label"] { font-size: 200%; line-height: 1.5; }</style><main data-theme="light" dir="rtl">${sample}</main>`,
    );
    const resized = page.getByRole("button", { name: longLabel });
    const resizedBox = await resized.boundingBox();
    const labelBox = await resized.locator('[data-slot="label"]').boundingBox();
    assert(resizedBox.height > 56, "The control grows as the enlarged label wraps");
    assert(
      labelBox.x >= resizedBox.x && labelBox.x + labelBox.width <= resizedBox.x + resizedBox.width,
    );
    assert(
      labelBox.y >= resizedBox.y &&
        labelBox.y + labelBox.height <= resizedBox.y + resizedBox.height,
    );
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth === document.documentElement.clientWidth,
      ),
    );
    await page.emulateMedia({ forcedColors: "active" });
    if (await page.evaluate(() => globalThis.matchMedia("(forced-colors: active)").matches)) {
      await page.keyboard.press(
        engine === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab",
      );
      assert(
        await resized.evaluate((element) => {
          const style = globalThis.getComputedStyle(element);
          return element.matches(":focus-visible") && parseFloat(style.outlineWidth) >= 2;
        }),
      );
    }
    console.log(engine, "320px RTL reflow and 200% label text passed");
  } finally {
    await browser.close();
  }
}
