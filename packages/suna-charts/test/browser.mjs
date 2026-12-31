import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { chromium, webkit, firefox } from "@playwright/test";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
const require = createRequire(import.meta.url);
const gallery = new URL("../../../artifacts/preview-0.3.0/", import.meta.url);
for (const engine of [chromium, webkit, firefox]) {
  test(
    engine.name() + " charts, themes, keyboard, accessibility and responsive layout",
    async (t) => {
      const browser = await engine.launch(
        engine === firefox && process.platform === "darwin"
          ? {
              env: {
                ...process.env,
                CFFIXED_USER_HOME: await mkdtemp(join(tmpdir(), "suna-charts-")),
              },
            }
          : {},
      );
      t.after(() => browser.close());
      const page = await browser.newPage({ reducedMotion: "reduce" });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.setDefaultTimeout(5000);
      await page.goto(new URL("index.html", gallery).href);
      await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
      const charts = page.getByRole("slider");
      await charts.first().waitFor();
      assert.equal(await charts.count(), 8);
      for (const width of [320, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForFunction(() =>
          Array.from(document.querySelectorAll("figure svg")).every(
            (svg) => Math.abs(svg.clientWidth - svg.viewBox.baseVal.width) < 2,
          ),
        );
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
        assert.equal(await page.locator("figure svg").count(), 8);
        assert.equal(
          await page
            .locator("figure svg *")
            .evaluateAll((nodes) => nodes.some((n) => /NaN|Infinity/.test(n.outerHTML))),
          false,
        );
        for (const dark of [false, true]) {
          const toggle = page.getByRole("button", { name: "Koyu tema" });
          if ((await toggle.getAttribute("aria-pressed")) !== String(dark)) await toggle.click();
          const violations = await page.evaluate(async () =>
            (
              await window.axe.run(document, {
                runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
              })
            ).violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]),
          );
          assert.deepEqual(violations, []);
          if (engine === chromium)
            await page.screenshot({
              path: join(gallery.pathname, (dark ? "dark" : "light") + "-" + width + ".png"),
              fullPage: true,
            });
        }
      }
      for (const chart of await charts.all()) {
        await chart.focus();
        await chart.press("End");
        assert.equal(
          await chart.getAttribute("aria-valuenow"),
          await chart.getAttribute("aria-valuemax"),
        );
        await chart.press("Home");
        await chart.press("ArrowRight");
        assert.equal(await chart.getAttribute("aria-valuenow"), "2");
        assert.equal(
          await chart.locator(".suna-chart-tip").innerText(),
          await chart.getAttribute("aria-valuetext"),
        );
        await chart.press("Escape");
        assert.equal(await chart.locator(".suna-chart-tip").count(), 0);
      }
      const bars = page.getByRole("slider", { name: "Sipariş sayısı" });
      const firstX = () =>
        bars
          .locator("rect[data-series]")
          .evaluateAll((rects) => rects.slice(0, 2).map((r) => r.getAttribute("x")));
      const stacked = await firstX();
      assert.equal(stacked[0], stacked[1]);
      await page.getByRole("button", { name: "Gruplu" }).click();
      const grouped = await firstX();
      assert.notEqual(grouped[0], grouped[1]);
      await bars.focus();
      await bars.press("Home");
      assert.match(await bars.getAttribute("aria-valuetext"), /Oca, Web 63, Mobil 39/);
      const matrix = page.getByRole("slider", { name: "Saatlik yoğunluk" });
      await matrix.focus();
      await matrix.press("Home");
      await matrix.press("ArrowDown");
      assert.equal(await matrix.getAttribute("aria-valuenow"), "9");
      await matrix.locator("rect").nth(10).hover();
      assert.equal(await matrix.getAttribute("aria-valuenow"), "11");
      await page.getByRole("button", { name: "6 ay" }).click();
      assert.equal(await charts.first().getAttribute("aria-valuemax"), "6");
      await page.getByRole("button", { name: "Toplam gelir tablosu" }).click();
      assert.equal(await page.locator("tbody tr").count(), 6);
      await page.getByRole("button", { name: "Saatlik yoğunluk tablosu" }).click();
      const table = page.getByRole("table", { name: "Saatlik yoğunluk" });
      assert.equal(await table.getByRole("columnheader").count(), 9);
      assert.equal(await table.getByRole("rowheader").count(), 7);
      assert.deepEqual(errors, []);
    },
  );
}
