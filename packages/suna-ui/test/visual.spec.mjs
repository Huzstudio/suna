import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { form, table, styles, mountCities } from "./forms-fixture.mjs";
const { test, expect } = createRequire(new URL("../../suna-themes/package.json", import.meta.url))(
  "@playwright/test",
);
const font = await readFile(
  new URL(
    "../../suna-themes/dist/assets/fonts/google-sans-flex-latin-variable.woff2",
    import.meta.url,
  ),
  "base64",
);

for (const theme of ["light", "dark"]) {
  for (const width of [320, 900]) {
    test(theme + " form controls and table at " + width, async ({ page }) => {
      await page.setViewportSize({ width, height: 960 });
      await page.emulateMedia({ reducedMotion: "reduce", colorScheme: theme });
      await page.setContent(`<!doctype html><html lang="tr" data-theme="${theme}"><title>Suna</title>
        <style>${styles.join("\n")}
        @font-face{font-family:"Google Sans Flex";src:url(data:font/woff2;base64,${font});font-weight:1 1000}
        body{margin:0;color:var(--suna-color-foreground-primary);background:var(--suna-color-surface-default)}
        main{padding:12px;display:grid;gap:18px}form{display:grid;align-items:start;min-width:0;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))}
        </style><main>${form}${table}</main></html>`);
      await mountCities(page);
      await page.locator("summary").click();
      await page.locator("summary").blur();
      await page.mouse.move(1, 1);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator("main")).toHaveScreenshot(`forms-${theme}-${width}.png`, {
        animations: "disabled",
        maxDiffPixelRatio: 0.001,
      });
    });
  }
}
