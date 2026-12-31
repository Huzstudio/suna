import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";
import { chromium, webkit, firefox } from "@playwright/test";
const require = createRequire(import.meta.url);
const preview = new URL("../../../artifacts/preview-0.4.0/index.html", import.meta.url);
for (const engine of [chromium, webkit, firefox]) {
  test(engine.name() + " gallery", async (t) => {
    const browser = await engine.launch(
      engine === firefox && process.platform === "darwin"
        ? {
            env: {
              ...process.env,
              CFFIXED_USER_HOME: await mkdtemp(join(tmpdir(), "suna-blocks-")),
            },
          }
        : {},
    );
    t.after(() => browser.close());
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(4000);
    const issues = [];
    page.on("pageerror", (error) => issues.push(error.message));
    page.on("request", (req) => {
      if (/^https?:/.test(req.url())) issues.push(req.url());
    });
    await page.goto(preview.href);
    const button = (name) => page.getByRole("button", { name, exact: true });
    const keys = await page
      .locator("aside a")
      .evaluateAll((links) => links.map((a) => a.hash.slice(1)));
    assert.equal(keys.length, 24);
    async function open(key) {
      await page.evaluate((key) => {
        location.hash = key;
      }, key);
      await page
        .locator('aside a[href="#' + key + '"][aria-current]')
        .waitFor({ state: "attached" });
      await page.locator(".sb").waitFor();
    }
    await button("3 months").click();
    await page.locator(".sb-metric button").nth(1).click();
    await page.getByText("Orders breakdown").waitFor();
    await page.getByText("Last 3 months").waitFor();
    await button("Full screen").click();
    await button("Exit full screen").waitFor();
    await page.keyboard.press("Escape");
    await button("Full screen").waitFor();
    await page.getByText("Orders breakdown").waitFor();
    await button("Mobile").click();
    assert.ok((await page.locator(".stage").boundingBox()).width <= 390);
    await button("Desktop").click();
    await button("React").click();
    assert.equal(
      await page.locator("code").textContent(),
      await readFile("blocks/dashboard.tsx", "utf8"),
    );
    await button("CSS").click();
    assert.equal(
      await page.locator("code").textContent(),
      await readFile("blocks/blocks.css", "utf8"),
    );
    await button("Preview").click();
    await open("analytics");
    await button("Grouped").click();
    assert.equal(await button("Grouped").getAttribute("aria-pressed"), "true");
    await open("register");
    await page.getByLabel("Full name").fill("Sample User");
    await page.locator("input[type=email]").fill("sample@example.com");
    await page.locator("input[type=password]").fill("sample-password");
    await page.getByText("I agree to the terms of use.").click();
    await button("Sign up").click();
    await page.getByText(/does not create an account/).waitFor();
    await open("recovery");
    await page.locator("input[type=email]").fill("sample@example.com");
    await button("Send reset link").click();
    await button("Try another address").click();
    await button("Send reset link").waitFor();
    await open("profile");
    await page.getByLabel("Full name").fill("Sample User");
    await button("Save").click();
    await page.getByRole("heading", { name: "Sample User" }).waitFor();
    assert.ok(await button("Save").isDisabled());
    await open("settings");
    await page.getByText("Weekly reports").click();
    await button("Undo").click();
    assert.ok(await button("Save").isDisabled());
    await page.getByText("Weekly reports").click();
    await button("Save").click();
    await page.getByText("Preferences up to date").waitFor();
    await open("pricing");
    await button("Annual").click();
    await page.getByText("$2,400", { exact: true }).waitFor();
    await button("Select plan").first().click();
    assert.equal(await page.locator("[data-picked=true] h3").textContent(), "Starter");
    await open("subscription");
    await button("Change plan").click();
    await button("Cancel").click();
    await button("Change plan").click();
    await button("Confirm").click();
    await page.getByText("32 / 250 GB").waitFor();
    await open("sidebar");
    await button("Library").click();
    await page.getByText("Colors", { exact: true }).waitFor();
    await open("landing");
    await button("View weekly summary").click();
    await page.getByText(/You received 420/).waitFor();
    await button("Hide summary").click();
    await open("invoice");
    await page.evaluate(() => {
      window.print = () => (document.body.dataset.printed = "yes");
    });
    await button("Print").click();
    assert.equal(await page.getAttribute("body", "data-printed"), "yes");
    await page.emulateMedia({ media: "print" });
    assert.ok(await button("Print").isHidden());
    await page.getByText("$5,000.00", { exact: true }).waitFor();
    await page.emulateMedia({ media: "screen" });
    await open("login");
    await page.locator("input[type=email]").fill("demo@example.com");
    await page.locator("input[type=password]").fill("demo-example");
    await button("Sign in").click();
    await page.getByText(/Form validated/).waitFor();
    await open("two-factor");
    const otp = page.getByLabel("Verification code");
    await otp.fill("111111");
    await button("Verify code").click();
    await page.getByText(/That code does not match/).waitFor();
    await otp.fill("246810");
    await button("Verify code").click();
    await page.getByText(/Demo code verified/).waitFor();
    await open("reset-password");
    const passwords = page.locator("input[type=password]");
    await passwords.first().fill("sample-text");
    await passwords.last().fill("different-text");
    assert.ok(await button("Reset password").isDisabled());
    await passwords.last().fill("sample-text");
    await button("Reset password").click();
    await page.getByText(/No password was saved/).waitFor();
    await open("account-security");
    await button("Sign out").click();
    await button("Confirm sign out").click();
    await button("Restore").click();
    await button("Sign out").waitFor();
    await open("billing-details");
    const company = page.getByLabel("Company name");
    await company.fill("Sample Co.");
    await button("Cancel").click();
    assert.equal(await company.inputValue(), "Coast Studio");
    await company.fill("New Studio");
    await button("Save changes").click();
    await page.getByText("Billing details up to date").waitFor();
    await open("team-management");
    const search = page.getByLabel("Search members");
    await search.fill("jamie");
    const role = page.getByLabel("Role for Jamie Lee");
    await role.selectOption("Viewer");
    await search.fill("");
    assert.equal(await role.inputValue(), "Viewer");
    await open("invite-members");
    const address = page.locator("input[type=email]");
    await address.fill("test@example.com");
    await button("Add invitation").click();
    await address.fill("TEST@example.com");
    assert.ok(await button("Add invitation").isDisabled());
    await button("Remove test@example.com").click();
    await page.getByText("Pending invitations (0)").waitFor();
    await open("contact");
    await page.getByLabel("Full name").fill("Sample User");
    await page.locator("input[type=email]").fill("sample@example.com");
    await page.locator("textarea").fill("Sample message");
    await button("Send message").click();
    await button("Write another message").click();
    assert.equal(await page.locator("textarea").inputValue(), "");
    await open("error-pages");
    await button("Go home").click();
    await page.getByText("Welcome home").waitFor();
    await button("500").click();
    await button("Try again").click();
    await page.getByText("Page restored").waitFor();
    await open("checkout");
    await button("Decrease").click();
    assert.ok(await button("Decrease").isDisabled());
    await button("Increase").click();
    await button("Increase").click();
    await page.getByText("$1,350").waitFor();
    await button("Simulate payment").click();
    await page.getByText(/No payment was taken/).waitFor();
    await open("transactions");
    await page.getByLabel("Search transactions").fill("OFFICE");
    await page.getByText("1 transaction").waitFor();
    await open("shell");
    await page.getByLabel("New task").fill("Run tests");
    await button("Add").click();
    await page.getByText("Run tests").waitFor();
    await open("onboarding");
    await button("Continue").click();
    await button("Continue").click();
    await page.getByText("You’re all set").waitFor();
    for (const key of keys) {
      await open(key);
      await button("Setup").click();
      const setup = await page.locator("code").textContent();
      const source = await readFile("blocks/" + key + ".tsx", "utf8");
      for (const pkg of ["icons", "charts", "ui"]) {
        assert.equal(
          setup.includes("@huzstudio/suna-" + pkg),
          source.includes("@huzstudio/suna-" + pkg),
          key + " " + pkg,
        );
      }
      await button("React").click();
      assert.equal(await page.locator("code").textContent(), source);
      await button("Preview").click();
    }
    if (engine === chromium)
      await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
    for (const theme of ["light", "dark"]) {
      if (theme === "dark") await button("Dark theme").click();
      await page.locator('html[data-theme="' + theme + '"]').waitFor();
      for (const width of [1280, 320]) {
        await page.setViewportSize({ width, height: 820 });
        for (const key of keys) {
          await open(key);
          if (key === "invite-members") {
            await page.mouse.move(0, 0);
            const borders = await page
              .locator(".sb input, .sb select")
              .evaluateAll((fields) =>
                fields.map((field) => window.getComputedStyle(field).borderTopColor),
              );
            const expected = theme === "light" ? "rgb(148, 148, 148)" : "rgb(101, 101, 101)";
            assert.deepEqual(borders, [expected, expected]);
          }
          if (key === "two-factor") {
            const rows = await page
              .locator('.sb [data-suna-part="cell"]')
              .evaluateAll((cells) => cells.map((cell) => cell.getBoundingClientRect().top));
            const metrics = await page.locator(".sb").evaluate((root) => {
              const cells = Array.from(root.querySelectorAll('[data-suna-part="cell"]'));
              const button = root.querySelector("button").getBoundingClientRect();
              return {
                size: parseFloat(window.getComputedStyle(cells[0]).fontSize),
                square: cells.every((cell) => Math.abs(cell.clientWidth - cell.clientHeight) <= 1),
                left: cells[0].getBoundingClientRect().left - button.left,
                right: cells.at(-1).getBoundingClientRect().right - button.right,
              };
            });
            assert.ok(metrics.size >= 18 && metrics.square);
            assert.ok(Math.abs(metrics.left) < 1 && Math.abs(metrics.right) < 1);
            assert.equal(rows.length, 6);
            assert.equal(new Set(rows).size, 1);
          }
          const overflow = await page.evaluate(() =>
            [document.documentElement, ...document.querySelectorAll(".tools,.stage,.sb,.sb-panel")]
              .filter((el) => el.scrollWidth > el.clientWidth + 1)
              .map((el) => el.className + " " + el.scrollWidth + "/" + el.clientWidth),
          );
          if (overflow.length) issues.push([theme, width, key, overflow]);
          if (engine === chromium) {
            const failures = await page.evaluate(async () =>
              (
                await window.axe.run(document, {
                  runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
                })
              ).violations.map((v) => [v.id, v.nodes[0].target]),
            );
            if (failures.length) issues.push([theme, width, key, failures]);
          }
        }
      }
    }
    assert.deepEqual(issues, []);
  });
}
