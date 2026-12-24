import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const requireThemes = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const requireIcons = createRequire(new URL("../../suna-icons/package.json", import.meta.url));
const { build } = requireIcons("esbuild");
const { chromium, firefox, webkit, expect } = requireThemes("@playwright/test");

const result = await build({
  stdin: {
    resolveDir: fileURLToPath(new URL(".", import.meta.url)),
    contents: `
      import { createElement as h, useState } from "react";
      import { createRoot } from "react-dom/client";
      import { OTPInput } from "../dist/otp-input.js";
      import { SearchInput } from "../dist/search-input.js";

      function Fixture() {
        const [otp, setOtp] = useState("34");
        const [search, setSearch] = useState("Owned query");
        const [defaultSearch, setDefaultSearch] = useState("");
        const [changes, setChanges] = useState(0);

        function recordChange(update) {
          return (value) => {
            setChanges((count) => count + 1);
            update?.(value);
          };
        }

        return h("main", null,
          h("h1", null, "Suna form reset fixture"),
          h("form", { id: "reset-fixture", onReset: (event) => {
            if (document.querySelector("#cancel").checked) {
              event.preventDefault();
            } else if (document.querySelector("#owner-reset").checked) {
              setOtp("34");
              setSearch("Owned query");
            }
          } },
            h(OTPInput, { length: 4, name: "otp", defaultValue: "12", "aria-label": "Passcode",
              ref: (input) => { if (input) input.dataset.forwarded = "true"; },
              onValueChange: recordChange() }),
            h(OTPInput, { length: 4, name: "controlled-otp", value: otp, "aria-label": "Owned passcode",
              onValueChange: recordChange(setOtp) }),
            h(SearchInput, { name: "controlled-search", value: search, "aria-label": "Owned search",
              searchIcon: h("svg"), clearLabel: "Clear owned search", onValueChange: recordChange(setSearch) }),
            h("button", { type: "reset" }, "Reset fields")
          ),
          h(SearchInput, { name: "search", form: "reset-fixture", defaultValue: defaultSearch,
            "aria-label": "Search query", searchIcon: h("svg"), clearLabel: "Clear query",
            ref: (input) => { if (input) input.dataset.forwarded = "true"; },
            onValueChange: recordChange() }),
          h("label", null, h("input", { id: "cancel", type: "checkbox" }), "Cancel native reset"),
          h("label", null, h("input", { id: "owner-reset", type: "checkbox" }), "Reset owner state"),
          h("button", { type: "button", onClick: () => setDefaultSearch("Suggested query") },
            "Set search default"),
          h("output", { id: "changes" }, changes)
        );
      }
      createRoot(document.querySelector("#fixture")).render(h(Fixture));
    `,
  },
  alias: {
    "react-dom/client": requireThemes.resolve("react-dom/client"),
  },
  bundle: true,
  platform: "browser",
  write: false,
  define: { "process.env.NODE_ENV": '"production"' },
});

const css = await Promise.all(
  [
    "../../suna-tokens/dist/tokens.css",
    "../../suna-themes/dist/styles/theme.css",
    "../dist/styles.css",
  ].map((path) => readFile(new URL(path, import.meta.url), "utf8")),
);
const markup = `<!doctype html><html lang="en" data-theme="light"><head><meta charset="utf-8">
  <title>Suna form reset fixture</title><style>${css.join("\n")}</style></head>
  <body><div id="fixture"></div></body></html>`;
const script = result.outputFiles[0].text;
if (process.env.SUNA_FORM_RESET_FIXTURE) {
  await writeFile(
    process.env.SUNA_FORM_RESET_FIXTURE,
    markup.replace(
      "</body>",
      () => `<script>${script.replaceAll("</script", "<\\/script")}</script></body>`,
    ),
  );
}

for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
  test(`${name}: controlled and uncontrolled native form reset`, async () => {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.setContent(markup);
      await page.addScriptTag({ content: script });
      const otp = page.getByRole("textbox", { name: "Passcode", exact: true });
      const search = page.getByRole("searchbox", { name: "Search query", exact: true });
      const ownedOtp = page.getByRole("textbox", { name: "Owned passcode" });
      const ownedSearch = page.getByRole("searchbox", { name: "Owned search" });
      const cells = (input) =>
        input
          .locator("xpath=ancestor::*[@data-suna-component='otp-input']")
          .locator('[data-suna-part="cells"]');
      const clear = page.getByRole("button", { name: "Clear query", exact: true });
      const reset = page.getByRole("button", { name: "Reset fields" });
      const changes = page.locator("#changes");

      await expect(otp).toHaveAttribute("data-forwarded", "true");
      await expect(search).toHaveAttribute("data-forwarded", "true");
      await otp.fill("9876");
      await search.fill("Edited query");
      await ownedOtp.fill("5678");
      await ownedSearch.fill("Edited owned query");
      await expect(cells(otp)).toHaveText("9876");
      await expect(clear).toBeVisible();
      await expect(changes).toHaveText("4");

      await page.getByLabel("Cancel native reset").check();
      await reset.click();
      await expect(otp).toHaveValue("9876");
      await expect(search).toHaveValue("Edited query");
      await expect(cells(otp)).toHaveText("9876");
      await expect(clear).toBeVisible();
      await page.getByLabel("Cancel native reset").uncheck();

      await reset.click();
      await expect(otp).toHaveValue("12");
      await expect(cells(otp)).toHaveText("12");
      await expect(search).toHaveValue("");
      await expect(clear).toHaveCount(0);
      await expect(ownedOtp).toHaveValue("5678");
      await expect(cells(ownedOtp)).toHaveText("5678");
      await expect(ownedSearch).toHaveValue("Edited owned query");
      await expect(changes).toHaveText("4");

      await page.getByRole("button", { name: "Set search default" }).click();
      await expect(search).toHaveValue("Suggested query");
      await expect(clear).toBeVisible();
      await search.fill("Other query");
      await clear.click();
      await expect(search).toHaveValue("");
      await expect(search).toBeFocused();
      await expect(clear).toHaveCount(0);
      await page.getByLabel("Reset owner state").check();
      await page.locator("form").evaluate((form) => {
        form.reset();
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
      });
      await expect(search).toHaveValue("Suggested query");
      await expect(clear).toBeVisible();
      await expect(ownedOtp).toHaveValue("34");
      await expect(cells(ownedOtp)).toHaveText("34");
      await expect(ownedSearch).toHaveValue("Owned query");
      await expect(changes).toHaveText("6");
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  });
}
