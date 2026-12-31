import { test } from "node:test";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { form, table, styles, mountCities } from "./forms-fixture.mjs";
const requireThemes = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { chromium, firefox, webkit } = requireThemes("@playwright/test");
for (const engine of [chromium, firefox, webkit]) {
  test(engine.name() + " native form submission, validity and reset", async (context) => {
    const launchOptions = {};
    if (engine === firefox && process.platform === "darwin") {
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
    const browser = await engine.launch(launchOptions);
    try {
      const page = await browser.newPage({ viewport: { width: 320, height: 680 } });
      await page.setContent(
        `<!doctype html><html lang="tr" data-theme="light"><title>Suna form controls</title><style>${styles.join("\n")}body{background:var(--suna-color-surface-default);color:var(--suna-color-foreground-primary)}</style><body><main>${form}${table}</main></body></html>`,
      );
      await page.addScriptTag({ path: requireThemes.resolve("axe-core/axe.min.js") });
      await page.keyboard.press("Tab");
      assert.equal(await page.evaluate(() => document.activeElement.name), "phone");
      await page.getByLabel("Telefon").fill("+90 555");
      const start = page.getByLabel("Saat");
      await start.fill("09:01");
      assert.equal(await start.evaluate((el) => el.validity.stepMismatch), true);
      await start.fill("09:15");
      await page.getByLabel("Şehirler").selectOption(["34", "32"]);
      await page
        .getByLabel("Dosya seçin")
        .setInputFiles({ name: "test.txt", mimeType: "text/plain", buffer: Buffer.from("ok") });
      const state = await page.locator("form").evaluate((el) => {
        const data = new globalThis.FormData(el);
        const valid = el.checkValidity();
        el.reset();
        return [
          valid,
          data.get("phone"),
          data.get("start"),
          data.getAll("cities"),
          data.get("files").name,
          new globalThis.FormData(el).getAll("cities"),
          el.checkValidity(),
        ];
      });
      assert.deepEqual(state, [true, "+90 555", "09:15", ["34", "32"], "test.txt", ["32"], false]);
      await mountCities(page);
      const cities = page.getByLabel("Şehirler");
      const layout = await page.locator(".suna-select__rows").evaluate((list) => {
        const rows = Array.from(list.children, (row) => row.getBoundingClientRect());
        return {
          gaps: rows.slice(1).map((row, index) => row.top - rows[index].bottom),
          overflow: list.scrollHeight - list.clientHeight,
        };
      });
      assert.deepEqual(layout, { gaps: [2, 2, 2], overflow: 0 });
      const chosen = page.locator(".suna-select__row[data-selected]");
      await page.locator(".suna-select__row").last().click();
      assert.deepEqual(await chosen.allTextContents(), ["Isparta", "İzmir"]);
      assert.equal(await page.locator("[data-values]").getAttribute("data-values"), "32,35");
      assert.deepEqual(
        await cities.evaluate((el) => new globalThis.FormData(el.form).getAll("cities")),
        ["32", "35"],
      );
      await page.locator(".suna-select__row").nth(1).click();
      assert.deepEqual(await chosen.allTextContents(), ["İzmir"]);
      await cities.evaluate((el) => el.form.reset());
      await page.waitForFunction(
        () => document.querySelector(".suna-select__row[data-selected]")?.textContent === "Isparta",
      );
      await page.locator("summary").click();
      for (const theme of ["light", "dark"]) {
        await page.locator("html").evaluate((el, value) => (el.dataset.theme = value), theme);
        // Inspect settled theme colors after transitions rather than an intermediate frame.
        await page.evaluate(async () => {
          await new Promise((resolve) => window.requestAnimationFrame(resolve));
          await Promise.allSettled(document.getAnimations().map((animation) => animation.finished));
        });
        const contrast = await page.locator("select").evaluate((el) => {
          const style = window.getComputedStyle(el);
          const luminance = (color) => {
            const channels = color
              .match(/[0-9.]+/g)
              .slice(0, 3)
              .map((x) => Number(x) / 255)
              .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
            return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
          };
          const [dark, light] = [style.borderTopColor, style.backgroundColor]
            .map(luminance)
            .sort((a, b) => a - b);
          return (light + 0.05) / (dark + 0.05);
        });
        context.diagnostic(theme + " select boundary contrast " + contrast.toFixed(2));
        assert.ok(contrast >= 3);
        const violations = await page.evaluate(async () => {
          const result = await window.axe.run("main", {
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
            },
          });
          return result.violations.map((v) => [
            v.id,
            v.nodes.map((n) => [n.target, n.failureSummary]),
          ]);
        });
        assert.deepEqual(violations, [], theme + " form accessibility");
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
        const scroll = page.getByRole("region");
        const pinned = page.locator("td[data-pinned]");
        await scroll.evaluate((el) => (el.scrollLeft = 0));
        const before = await pinned.boundingBox();
        await scroll.evaluate((el) => (el.scrollLeft = 200));
        assert.equal(await scroll.evaluate((el) => el.scrollLeft), 200);
        assert.ok(Math.abs((await pinned.boundingBox()).x - before.x) < 1);
        assert.equal(
          await page
            .locator('[data-suna-component="amount"]')
            .evaluate((el) => globalThis.getComputedStyle(el).whiteSpace),
          "nowrap",
        );
      }
    } finally {
      await browser.close();
    }
  });
}
