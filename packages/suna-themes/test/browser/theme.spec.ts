import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createRequire } from "node:module";
import { expect, test } from "@playwright/test";
import { getThemeBootstrapScript } from "../../dist/server/index.js";
import { compileThemeCss } from "../../scripts/compile-theme.mjs";

const require = createRequire(import.meta.url);
const packageDirectory = resolve(new URL("../..", import.meta.url).pathname);
const tokensCss = await readFile(
  resolve(packageDirectory, "../suna-tokens/dist/tokens.css"),
  "utf8",
);
const adapterCss = await readFile(resolve(packageDirectory, "dist/styles/theme.css"), "utf8");
const bootstrapSource = getThemeBootstrapScript({ defaultTheme: "system" });
const compiledBrandCss = await compileThemeCss({
  id: "fixture-brand",
  name: "Synthetic browser fixture brand",
  overrides: {
    shared: {
      "typography.semantic.typography.body.md.fontWeight": 700,
      "typography.semantic.typography.body.md.fontSize": "18px",
      "typography.semantic.typography.body.md.letterSpacing": "-0.02em",
      "radius.primitive.radius.radius.md.px": "14px",
    },
  },
});

test.beforeEach(async ({ browser }) => {
  test.info().annotations.push({ type: "browser-version", description: browser.version() });
});

async function installCssOnlyFixture(page, content = "") {
  await page.setContent(
    `<!doctype html><html lang="en" data-theme-preference="system"><head><title>CSS only theme fixture</title><style>${tokensCss}</style><style>${adapterCss}</style><style>.probe { background-color: var(--suna-color-background-default); color: var(--suna-color-foreground-primary); }</style></head><body><script>document.documentElement.setAttribute("data-script-ran", "yes")</script><main><h1>CSS only theme fixture</h1><p class="probe" id="system-probe">System fallback</p>${content}</main></body></html>`,
  );
}

test("SSR cookie and HTML attributes resolve before hydration", async ({ page, context }) => {
  await context.addCookies([{ name: "suna-theme", value: "dark", domain: "127.0.0.1", path: "/" }]);
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme-preference", "dark");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveAttribute("data-suna-theme", "dark");
  await expect(page.locator("#state")).toContainText("resolved: dark");
});

test("controlled provider delegates preference and reset without writing storage", async ({
  page,
  context,
}) => {
  await context.addCookies([{ name: "suna-theme", value: "dark", domain: "127.0.0.1", path: "/" }]);
  await page.goto("/controlled");
  await expect(page.locator("#controlled-state")).toHaveText("light / light");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.locator("#controlled-dark").click();
  await expect(page.locator("#controlled-state")).toHaveText("dark / dark");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.locator("#controlled-reset").click();
  await expect(page.locator("#controlled-state")).toHaveText("light / light");
  await expect(page.locator("#controlled-reset-count")).toHaveText("1");
  expect(await page.evaluate(() => localStorage.getItem("suna-theme"))).toBeNull();
  expect((await context.cookies()).find((cookie) => cookie.name === "suna-theme")?.value).toBe(
    "dark",
  );
});

test("system preference follows OS changes after hydration without persisting resolved mode", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/static");
  await expect(page.locator("#state")).toContainText("resolved: light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("#state")).toContainText("resolved: dark");
  expect(await page.evaluate(() => localStorage.getItem("suna-theme"))).toBeNull();
  await expect(page.locator("html")).toHaveAttribute("data-theme-preference", "system");
});

test("same-origin tabs observe preference changes and reset without writeback", async ({
  context,
  page,
}) => {
  const peer = await context.newPage();
  await page.emulateMedia({ colorScheme: "light" });
  await peer.emulateMedia({ colorScheme: "light" });
  await Promise.all([page.goto("/"), peer.goto("/")]);
  await Promise.all([
    expect(page.locator("#portal-probe")).toBeVisible(),
    expect(peer.locator("#portal-probe")).toBeVisible(),
  ]);
  await page.locator("#switch-theme").click();
  await expect(peer.locator("#state")).toContainText("Preference: dark; resolved: dark");
  await peer.reload();
  await expect(peer.locator("#portal-probe")).toBeVisible();
  await expect(peer.locator("#state")).toContainText("Preference: dark; resolved: dark");
  await page.locator("#reset-theme").click();
  await expect(peer.locator("#state")).toContainText("Preference: system; resolved: light");
  expect(await peer.evaluate(() => localStorage.getItem("suna-theme"))).toBeNull();
  expect((await context.cookies()).some((cookie) => cookie.name === "suna-theme")).toBe(false);
});

test("React StrictMode keeps one system and reduced-motion subscription", async ({ page }) => {
  await page.addInitScript(() => {
    const nativeMatchMedia = window.matchMedia.bind(window);
    const active: Record<string, number> = {};
    (window as Window & { __themeMediaListeners?: Record<string, number> }).__themeMediaListeners =
      active;
    window.matchMedia = (query: string) => {
      const media = nativeMatchMedia(query);
      const listeners = new Set<EventListener>();
      return new Proxy(media, {
        get(target, property) {
          if (property === "addEventListener")
            return (type: string, listener: EventListener) => {
              target.addEventListener(type, listener);
              if (type !== "change" || listeners.has(listener)) return;
              listeners.add(listener);
              active[query] = (active[query] ?? 0) + 1;
              active["adds" + query] = (active["adds" + query] ?? 0) + 1;
            };
          if (property === "removeEventListener")
            return (type: string, listener: EventListener) => {
              target.removeEventListener(type, listener);
              if (type === "change" && listeners.delete(listener))
                active[query] = (active[query] ?? 0) - 1;
            };
          return Reflect.get(target, property, target);
        },
      });
    };
  });
  await page.goto("/");
  const dark = "(prefers-color-scheme: dark)";
  const motion = "(prefers-reduced-motion: reduce)";
  const counts = () =>
    page.evaluate(
      () =>
        (window as Window & { __themeMediaListeners: Record<string, number> })
          .__themeMediaListeners,
    );
  const check = async (mounted: boolean) => {
    await expect(page.locator("html")).toHaveAttribute("data-fixture-mounted", String(mounted));
    const current = await counts();
    expect([current[dark], current[motion]]).toEqual(mounted ? [1, 1] : [0, 0]);
  };
  await check(true);
  await page.evaluate((query) => {
    const media = window.matchMedia(query);
    const extra = () => undefined;
    media.addEventListener("change", extra);
    media.removeEventListener("change", () => undefined);
    Object.assign(window, { removeExtra: () => media.removeEventListener("change", extra) });
  }, dark);
  expect((await counts())[dark]).toBe(2);
  await page.evaluate(() => (window as Window & { removeExtra: () => void }).removeExtra());
  await check(true);
  for (let i = 0; i < 3; i++) {
    await page.locator("#switch-theme").click();
    await check(true);
    await page.evaluate(() => window.dispatchEvent(new Event("fixture-toggle")));
    await check(false);
    await page.evaluate(() => window.dispatchEvent(new Event("fixture-toggle")));
    await check(true);
  }
  // Development StrictMode replays effects when the provider subtree mounts.
  expect((await counts())["adds" + dark]).toBeGreaterThan(5);
});

test("reduced motion cancels an active root theme transition", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.locator("#switch-theme").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme-transition", "enabled");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("html")).not.toHaveAttribute("data-theme-transition", "enabled");
});

test("pre-paint bootstrap wins over a stale server snapshot and cookie beats localStorage", async ({
  page,
  context,
}) => {
  await context.addCookies([
    { name: "suna-theme", value: "light", domain: "127.0.0.1", path: "/" },
  ]);
  await page.addInitScript(() => {
    localStorage.setItem("suna-theme", "dark");
    (window as Window & { themeMutations?: string[] }).themeMutations = [];
    const root = document.documentElement;
    new MutationObserver(() => {
      (window as Window & { themeMutations?: string[] }).themeMutations?.push(
        root.getAttribute("data-theme") ?? "unset",
      );
    }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("#state")).toContainText("resolved: light");
  const state = await page.evaluate(() => ({
    root: document.documentElement.getAttribute("data-theme"),
    preference: document.documentElement.getAttribute("data-theme-preference"),
    local: localStorage.getItem("suna-theme"),
    mutations: (window as Window & { themeMutations?: string[] }).themeMutations,
  }));
  expect(state).toEqual({
    root: "light",
    preference: "light",
    local: "dark",
    mutations: expect.not.arrayContaining(["dark"]),
  });
});

test("React theme switch preserves identity, form state, focus, dialog, filters, scroll and synthetic transaction state", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("#state")).toContainText("resolved: dark");
  await page.locator("#memo").fill("keep this value");
  await page.locator("#filter").selectOption("pending");
  await expect(page.locator("html")).toHaveAttribute("data-fixture-mounted", "true");
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.getElementById("memo")!.focus({ preventScroll: true });
    await new Promise<void>((done) =>
      requestAnimationFrame(() => requestAnimationFrame(() => done())),
    );
  });
  await page.evaluate(() => {
    (window as Window & { originalMemo?: Element }).originalMemo =
      document.getElementById("memo") ?? undefined;
    window.scrollTo(0, 600);
    (window as Window & { originalScroll?: number }).originalScroll = window.scrollY;
    (document.getElementById("switch-theme") as HTMLButtonElement).click();
  });
  await expect(page.locator("#state")).toContainText("resolved: light");
  const state = await page.evaluate(() => ({
    value: (document.getElementById("memo") as HTMLInputElement).value,
    filter: (document.getElementById("filter") as HTMLSelectElement).value,
    focus: (document.activeElement as HTMLElement | null)?.id,
    sameNode:
      (window as Window & { originalMemo?: Element }).originalMemo ===
      document.getElementById("memo"),
    scroll: window.scrollY,
    originalScroll: (window as Window & { originalScroll?: number }).originalScroll,
    dialogOpen: (document.querySelector("dialog") as HTMLDialogElement).open,
    status: document.getElementById("synthetic-status")?.textContent,
  }));
  expect(state).toEqual({
    value: "keep this value",
    filter: "pending",
    focus: "memo",
    sameNode: true,
    scroll: state.originalScroll,
    originalScroll: expect.any(Number),
    dialogOpen: true,
    status: "Synthetic status: pending. No payment was submitted.",
  });
  await expect(page.locator("html")).toHaveAttribute("data-theme-preference", "light");
  await expect
    .poll(
      async () =>
        (await page.context().cookies()).find((cookie) => cookie.name === "suna-theme")?.value,
    )
    .toBe("light");
});

test("nested light/dark/light scopes and portal bridge use actual computed styles", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("#state")).toContainText("resolved: dark");
  await page.addStyleTag({ content: compiledBrandCss });
  const customization = await page.locator("#customization-probe").evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      fontWeight: style.fontWeight,
      fontSize: style.fontSize,
      letterSpacing: style.letterSpacing,
      radius: style.borderRadius,
    };
  });
  expect(customization).toEqual({
    fontWeight: "700",
    fontSize: "18px",
    letterSpacing: "-0.36px",
    radius: "14px",
  });
  await expect(page.locator("#portal-probe")).toHaveCSS("border-radius", "14px");
  for (const id of ["brand-reset-probe", "scoped-brand-probe", "portal-brand-reset-probe"]) {
    await expect(page.locator("#" + id)).toHaveCSS("border-radius", "8px");
    await expect(page.locator("#" + id)).toHaveCSS("font-size", "16px");
  }
  const colorSchemes = await page.evaluate(() => ({
    root: getComputedStyle(document.documentElement).colorScheme,
    light: getComputedStyle(document.getElementById("light-probe")!).colorScheme,
    dark: getComputedStyle(document.getElementById("dark-probe")!).colorScheme,
  }));
  expect(colorSchemes).toEqual({ root: "dark", light: "light", dark: "dark" });
  const initial = await page.evaluate(() =>
    Object.fromEntries(
      [
        "root-probe",
        "light-probe",
        "dark-probe",
        "nested-light-probe",
        "brand-reset-probe",
        "scoped-brand-probe",
        "portal-probe",
      ].map((id) => {
        const element = document.getElementById(id)!;
        return [
          id,
          {
            color: getComputedStyle(element).backgroundColor,
            brand: element.closest("[data-theme]")?.getAttribute("data-brand") ?? null,
          },
        ];
      }),
    ),
  );
  expect(initial["root-probe"].color).toBe(initial["dark-probe"].color);
  expect(initial["light-probe"].color).toBe(initial["nested-light-probe"].color);
  expect(initial["light-probe"].color).not.toBe(initial["dark-probe"].color);
  expect(initial["portal-probe"].color).toBe(initial["dark-probe"].color);
  expect(initial["light-probe"].brand).toBe("fixture-brand");
  expect(initial["dark-probe"].brand).toBe("fixture-brand");
  expect(initial["portal-probe"].brand).toBe("fixture-brand");
  expect(initial["brand-reset-probe"].brand).toBeNull();
  expect(initial["scoped-brand-probe"].brand).toBe("scoped-brand");
  expect(initial["brand-reset-probe"].color).not.toBe(initial["light-probe"].color);
  expect(initial["scoped-brand-probe"].color).not.toBe(initial["dark-probe"].color);

  await page.locator("#switch-scope").click();
  await expect(page.locator(".light-scope")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator(".light-scope")).toHaveAttribute("data-theme-transition", "enabled");
  const transitionDuration = await page
    .locator("#light-probe")
    .evaluate((element) => getComputedStyle(element).transitionDuration);
  expect(
    transitionDuration.endsWith("ms")
      ? Number.parseFloat(transitionDuration)
      : Number.parseFloat(transitionDuration) * 1000,
  ).toBe(200);
  await expect(page.locator("#dark-probe")).toHaveCSS(
    "background-color",
    initial["dark-probe"].color,
  );
});

test("CSS-only system fallback and nested scopes work with JavaScript disabled", async ({
  browser,
  browserName,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: "dark" });
  const page = await context.newPage();
  await installCssOnlyFixture(
    page,
    '<section data-theme="light"><p class="probe" id="nested-light">Light nested scope</p><div data-theme="dark"><p class="probe" id="nested-dark">Dark nested scope</p><div data-theme="light"><p class="probe" id="nested-light-again">Nested light again</p></div></div></section><p class="probe" id="invalid" data-theme="unknown">Safe invalid mode</p>',
  );
  const dark = await page
    .locator("#system-probe")
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  const light = await page
    .locator("#nested-light")
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  const nestedDark = await page
    .locator("#nested-dark")
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  const nestedLight = await page
    .locator("#nested-light-again")
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  const invalid = await page
    .locator("#invalid")
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(dark).toBe(nestedDark);
  expect(light).toBe(nestedLight);
  expect(light).toBe(invalid);
  expect(dark).not.toBe(light);
  expect(await page.locator("html").getAttribute("data-theme")).toBeNull();
  expect(await page.locator("html").getAttribute("data-script-ran")).toBeNull();
  await context.close();
  test.info().annotations.push({
    type: "browser",
    description: `${browserName}: computed CSS checked without JavaScript.`,
  });
});

test("first paint remains correct while hydration scripts are delayed", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.addInitScript(() => {
    (window as Window & { themesSeen?: string[] }).themesSeen = [];
    new MutationObserver(() =>
      (window as Window & { themesSeen?: string[] }).themesSeen?.push(
        document.documentElement.getAttribute("data-theme") ?? "unset",
      ),
    ).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  });
  await page.route(/\/_next\/static\/.*\.js(?:\?.*)?$/, async (route) => {
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 750));
    await route.continue();
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.unrouteAll({ behavior: "wait" });
  await expect(page.locator("#state")).toContainText("resolved: dark", { timeout: 20_000 });
  const themesSeen = await page.evaluate(
    () => (window as Window & { themesSeen?: string[] }).themesSeen ?? [],
  );
  expect(themesSeen).not.toContain("light");
});

test("CSP hash authorizes deterministic bootstrap without unsafe-inline or unsafe-eval", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  const hash = createHash("sha256").update(bootstrapSource).digest("base64");
  await page.setContent(
    `<!doctype html><html data-theme-preference="system"><head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'"><script>${bootstrapSource}</script></head><body><p>Readable content stays visible.</p></body></html>`,
  );
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(bootstrapSource).not.toMatch(/eval\(|document\.write|fetch\(|addEventListener/);
});

test("static HTML remains readable when the CSP blocks bootstrap", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.setContent(
    `<!doctype html><html lang="en" data-theme-preference="system"><head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'unsafe-inline'"><title>Readable fallback</title><style>${tokensCss}</style><style>${adapterCss}</style><style>.probe { background-color: var(--suna-color-background-default); color: var(--suna-color-foreground-primary); }</style><script>${bootstrapSource}</script></head><body><main><h1>Readable without bootstrap</h1><p class="probe" id="blocked-bootstrap">Content remains readable.</p></main></body></html>`,
  );
  await expect(page.locator("h1")).toBeVisible();
  expect(await page.locator("html").getAttribute("data-theme")).toBeNull();
  const dark = await page
    .locator("#blocked-bootstrap")
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(dark).not.toBe("rgba(0, 0, 0, 0)");
});

for (const route of [
  { path: "/static", selector: "h1", expected: "Suna Themes browser fixture" },
  { path: "/legacy", selector: "#pages-theme", expected: /light|dark/ },
  { path: "/edge", selector: "#edge-theme", expected: "dark" },
] as const) {
  test(`Next route ${route.path} renders a theme in an isolated context`, async ({ page }) => {
    await page.goto(route.path, { waitUntil: "domcontentloaded" });
    await expect(page.locator(route.selector)).toHaveText(route.expected);
  });
}

test("streaming SSR keeps the bootstrap and fallback readable through Suspense", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  // Capture short-lived fallback markup even when automation resumes after the stream completes.
  await page.addInitScript(() => {
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue;
          const fallback =
            node.id === "streaming-fallback" ? node : node.querySelector("#streaming-fallback");
          if (fallback) {
            document.documentElement.dataset.sunaStreamingFallback = fallback.textContent ?? "";
            observer.disconnect();
            return;
          }
        }
      }
    });
    observer.observe(document, { childList: true, subtree: true });
  });
  await page.goto("/streaming", { waitUntil: "commit" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveAttribute(
    "data-suna-streaming-fallback",
    "Streaming fallback stays readable.",
  );
  await expect(page.locator("#state")).toContainText("resolved: dark", { timeout: 10_000 });
  await expect(page.locator("#streaming-fallback")).toHaveCount(0);
});

test("concurrent SSR requests remain isolated by request cookies", async ({ browser, baseURL }) => {
  const requests = ["light", "dark"].map(async (theme) => {
    const context = await browser.newContext();
    await context.addCookies([
      { name: "suna-theme", value: theme, domain: "127.0.0.1", path: "/" },
    ]);
    const page = await context.newPage();
    await page.goto(baseURL!);
    const rendered = await page.locator("html").getAttribute("data-theme");
    await context.close();
    return rendered;
  });
  expect(await Promise.all(requests)).toEqual(["light", "dark"]);
});

test("font assets preserve required glyphs and render unsupported text with system fallback", async ({
  page,
  context,
  browserName,
}) => {
  const fontResponses: string[] = [];
  const externalRequests: string[] = [];
  const testOrigin = new URL(test.info().project.use.baseURL as string).origin;
  page.on("request", (request) => {
    const url = new URL(request.url());
    if ((url.protocol === "http:" || url.protocol === "https:") && url.origin !== testOrigin)
      externalRequests.push(url.origin);
  });
  page.on("response", (response) => {
    if (response.url().includes("google-sans-") && response.url().endsWith(".woff2"))
      fontResponses.push(response.url());
  });
  await page.goto("/static");
  await page.evaluate(() => {
    const content = document.createElement("section");
    content.innerHTML = `
      <p id="font-mixed" style='font-family:"Google Sans Flex",sans-serif'>English · Türkçe · Русский — İstanbul / Москва</p>
      <p id="font-try" style='font-family:"Google Sans Flex",sans-serif'>₺12.345,67</p>
      <p id="font-rub" style='font-family:"Google Sans Flex",sans-serif'>₽1 234,50</p>
      <p id="font-code-cyrillic" style='font-family:"Google Sans Code",monospace'>Москва · ₽1 234,50</p>
      <span id="font-tabular-one" style='display:inline-block;white-space:nowrap;font-family:"Google Sans Flex",sans-serif;font-variant-numeric:lining-nums tabular-nums'>111111</span>
      <span id="font-tabular-eight" style='display:inline-block;white-space:nowrap;font-family:"Google Sans Flex",sans-serif;font-variant-numeric:lining-nums tabular-nums'>888888</span>
      <table id="font-financial-table" style="width:100%;table-layout:fixed"><thead><tr><th>Language</th><th>Amount</th></tr></thead><tbody><tr><td>Türkçe</td><td class="font-amount">₺12.345,67</td></tr><tr><td>Русский</td><td class="font-amount">₽1 234,50</td></tr></tbody></table>`;
    for (const amount of content.querySelectorAll(".font-amount")) {
      (amount as HTMLElement).style.cssText =
        'text-align:right;font-family:"Google Sans Flex",sans-serif;font-variant-numeric:lining-nums tabular-nums';
    }
    document.body.append(content);
  });
  const checks = await page.evaluate(async () => {
    const latin = await Promise.all([
      document.fonts.load(
        '400 16px "Google Sans Flex"',
        "GET Turkish Türkçe e\u0301 ₺ $ € £ ¥ − + %",
      ),
      document.fonts.load(
        '400 16px "Google Sans Code"',
        "GET Turkish Türkçe e\u0301 ₺ $ € £ ¥ − + %",
      ),
    ]);
    await document.fonts.ready;
    const faces = [...document.fonts].filter((face) =>
      ["Google Sans Flex", "Google Sans Code"].includes(face.family),
    );
    const unicodeRangeIncludes = (face: FontFace | undefined, codepoint: number) =>
      (face?.unicodeRange ?? "").split(",").some((entry) => {
        const match = entry.trim().match(/^U\+([\da-f]+)(?:-([\da-f]+))?$/i);
        if (!match) return false;
        const start = Number.parseInt(match[1]!, 16);
        const end = Number.parseInt(match[2] ?? match[1]!, 16);
        return start <= codepoint && end >= codepoint;
      });
    const flexFace = faces.find((face) => face.family === "Google Sans Flex");
    const codeFace = faces.find((face) => face.family === "Google Sans Code");
    const canvas = document.createElement("canvas");
    const drawing = canvas.getContext("2d");
    if (!drawing) throw new Error("Canvas text metrics are unavailable.");
    drawing.font = '400 16px "Google Sans Flex", sans-serif';
    const fallbackMetrics = Object.fromEntries(
      ["А", "я", "Ё", "₺", "₽"].map((character) => {
        const metrics = drawing.measureText(character);
        return [character, { width: metrics.width, ascent: metrics.actualBoundingBoxAscent }];
      }),
    );
    const table = document.querySelector("#font-financial-table")!;
    const amounts = [...table.querySelectorAll(".font-amount")].map((element) => {
      const bounds = element.getBoundingClientRect();
      return { text: element.textContent, right: bounds.right, width: bounds.width };
    });
    const tabularOne = document.querySelector("#font-tabular-one")!.getBoundingClientRect().width;
    const tabularEight = document
      .querySelector("#font-tabular-eight")!
      .getBoundingClientRect().width;
    const visibleText = ["font-mixed", "font-try", "font-rub", "font-code-cyrillic"].map((id) => {
      const element = document.getElementById(id)!;
      return { id, text: element.textContent, width: element.getBoundingClientRect().width };
    });
    return {
      latin: latin.map((loadedFaces) => loadedFaces.length),
      fontFaceCount: document.fonts.size,
      fontFaces: faces.map((face) => ({
        family: face.family,
        status: face.status,
        weight: face.weight,
        unicodeRange: face.unicodeRange,
      })),
      cyrillicCoveredByCodeFace: unicodeRangeIncludes(codeFace, 0x0410),
      liraCoveredByFlexFace: unicodeRangeIncludes(flexFace, 0x20ba),
      rubleCoveredByFlexFace: unicodeRangeIncludes(flexFace, 0x20bd),
      fallbackMetrics,
      visibleText,
      amounts,
      tabularOne,
      tabularEight,
      numericStyle: getComputedStyle(document.querySelector("#font-tabular-one")!)
        .fontVariantNumeric,
      family: getComputedStyle(document.querySelector("code")!).fontFamily,
    };
  });
  expect(checks.latin, JSON.stringify({ checks, fontResponses }, null, 2)).toEqual([1, 1]);
  expect(
    checks.fontFaces.filter((face) => face.family === "Google Sans Flex")[0]?.unicodeRange,
  ).toContain("U+11E-11F");
  expect(
    checks.fontFaces.filter((face) => face.family === "Google Sans Code")[0]?.unicodeRange,
  ).toContain("U+11E-11F");
  expect(checks.cyrillicCoveredByCodeFace).toBe(false);
  expect(checks.liraCoveredByFlexFace).toBe(false);
  expect(checks.rubleCoveredByFlexFace).toBe(false);
  expect(checks.visibleText.every((item) => item.text && item.width > 0)).toBe(true);
  expect(
    Object.values(checks.fallbackMetrics).every((metric) => metric.width > 0 && metric.ascent > 0),
  ).toBe(true);
  expect(checks.amounts.every((amount) => amount.width > 0)).toBe(true);
  expect(checks.amounts[0]?.right).toBeCloseTo(checks.amounts[1]?.right ?? 0, 1);
  expect(checks.numericStyle).toContain("tabular-nums");
  expect(checks.numericStyle).toContain("lining-nums");
  expect(checks.tabularOne).toBeCloseTo(checks.tabularEight, 1);
  expect(await page.locator("#end-of-page").textContent()).toContain("Scroll preservation");
  await expect.poll(() => new Set(fontResponses).size).toBe(2);
  expect(fontResponses.every((url) => new URL(url).origin === new URL(page.url()).origin)).toBe(
    true,
  );
  expect(externalRequests).toEqual([]);
  expect(new Set(fontResponses).size).toBe(fontResponses.length);
  assert.equal(fontResponses.length, 2);

  if (browserName === "chromium") {
    const session = await context.newCDPSession(page);
    await session.send("DOM.enable");
    await session.send("CSS.enable");
    const { root } = await session.send("DOM.getDocument", { depth: -1 });
    const platformFonts = {} as Record<
      string,
      Array<{ familyName: string; isCustomFont: boolean }>
    >;
    for (const id of ["font-mixed", "font-try", "font-rub", "font-code-cyrillic"]) {
      const { nodeId } = await session.send("DOM.querySelector", {
        nodeId: root.nodeId,
        selector: `#${id}`,
      });
      const response = await session.send("CSS.getPlatformFontsForNode", { nodeId });
      platformFonts[id] = response.fonts.map(
        (font: { familyName: string; isCustomFont: boolean }) => ({
          familyName: font.familyName,
          isCustomFont: font.isCustomFont,
        }),
      );
    }
    expect(
      platformFonts["font-mixed"]?.some(
        (font) => font.familyName === "Google Sans Flex" && font.isCustomFont,
      ),
    ).toBe(true);
    for (const id of ["font-try", "font-rub", "font-code-cyrillic"]) {
      expect(platformFonts[id]?.length, JSON.stringify(platformFonts, null, 2)).toBeGreaterThan(0);
      expect(platformFonts[id]?.some((font) => !font.isCustomFont)).toBe(true);
    }
    await session.detach();
  } else {
    test.info().annotations.push({
      type: "font-fallback",
      description:
        "Unsupported Cyrillic and TRY/RUB glyphs rendered with nonzero browser text metrics; the loaded @font-face unicode ranges exclude those codepoints. Playwright exposes platform-font names only for Chromium.",
    });
  }
});

test("font load failures keep mixed-language and financial tables readable", async ({ page }) => {
  const failedRequests: string[] = [];
  await page.route(/google-sans-.*\.woff2$/, async (route) => {
    failedRequests.push(route.request().url());
    await route.abort("failed");
  });
  await page.goto("/static");
  const result = await page.evaluate(async () => {
    const samples = [
      document.fonts.load('400 16px "Google Sans Flex"', "Türkçe Москва ₺12.345,67 ₽1 234,50"),
      document.fonts.load('400 16px "Google Sans Code"', "GET Türkçe Москва ₽1 234,50"),
    ];
    await Promise.allSettled(samples);
    await document.fonts.ready;
    const text = document.createElement("p");
    text.style.fontFamily = '"Google Sans Flex", sans-serif';
    text.textContent = "İstanbul / Москва — ₺12.345,67 · ₽1 234,50";
    const table = document.createElement("table");
    table.innerHTML =
      "<tbody><tr><td>Türkçe</td><td>₺12.345,67</td></tr><tr><td>Русский</td><td>₽1 234,50</td></tr></tbody>";
    document.body.append(text, table);
    return {
      faces: [...document.fonts]
        .filter((face) => ["Google Sans Flex", "Google Sans Code"].includes(face.family))
        .map((face) => ({ family: face.family, status: face.status })),
      text: text.textContent,
      textWidth: text.getBoundingClientRect().width,
      tableWidth: table.getBoundingClientRect().width,
      tableText: table.textContent,
    };
  });
  expect(failedRequests.length).toBeGreaterThan(0);
  expect(result.faces.some((face) => face.status === "error")).toBe(true);
  expect(result.text).toContain("Москва");
  expect(result.text).toContain("₺12.345,67");
  expect(result.text).toContain("₽1 234,50");
  expect(result.textWidth).toBeGreaterThan(0);
  expect(result.tableWidth).toBeGreaterThan(0);
  expect(result.tableText).toContain("Русский");
});

test("font swap stays within CLS budget and theme changes cause no layout shift", async ({
  page,
  browserName,
}) => {
  await page.addInitScript(() => {
    const target = window as Window & {
      __shiftMode?: "font" | "theme";
      __fontShift?: number;
      __themeShift?: number;
    };
    target.__shiftMode = "font";
    target.__fontShift = 0;
    target.__themeShift = 0;
    if (PerformanceObserver.supportedEntryTypes?.includes("layout-shift")) {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
        })[]) {
          if (entry.hadRecentInput) continue;
          if (target.__shiftMode === "font")
            target.__fontShift = (target.__fontShift ?? 0) + entry.value;
          else target.__themeShift = (target.__themeShift ?? 0) + entry.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    }
  });
  let releaseFonts!: () => void;
  const fontRelease = new Promise<void>((resolve) => {
    releaseFonts = resolve;
  });
  await page.route("**/*.woff2", async (route) => {
    await fontRelease;
    await route.continue();
  });
  try {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#memo")).toBeVisible();
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    expect(await page.evaluate(() => document.fonts.status)).toBe("loading");
  } finally {
    releaseFonts();
  }
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
  });
  await expect(page.locator("#portal-probe")).toBeVisible();
  const fontShift = await page.evaluate(
    () => (window as Window & { __fontShift?: number }).__fontShift ?? 0,
  );
  const expectedTheme = await page.evaluate(() => {
    (window as Window & { __shiftMode?: string }).__shiftMode = "theme";
    const previous = document.documentElement.dataset.theme;
    document.querySelector<HTMLButtonElement>("#switch-theme")!.click();
    return previous === "dark" ? "light" : "dark";
  });
  // A trusted click would exclude layout shifts in the recent-input window.
  await expect(page.locator("html")).toHaveAttribute("data-theme", expectedTheme);
  await page.waitForTimeout(350);
  const themeShift = await page.evaluate(
    () => (window as Window & { __themeShift?: number }).__themeShift ?? 0,
  );
  console.info(
    `Browser layout measurements (${browserName}): font-related CLS=${fontShift.toFixed(6)}; theme-related layout shift=${themeShift.toFixed(6)}.`,
  );
  if (browserName === "chromium") {
    expect(fontShift).toBeLessThanOrEqual(0.01);
    expect(themeShift).toBe(0);
  } else {
    test.info().annotations.push({
      type: "layout-shift",
      description:
        "The browser does not expose Chromium's layout-shift performance entry consistently; computed-style and state-preservation checks run separately.",
    });
  }
});

test("accessibility fixture has no automated WCAG 2.2 AA violations [accessibility]", async ({
  page,
}) => {
  await page.goto("/");
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  const results = await page.evaluate(async () => {
    const axe = (
      window as Window & {
        axe: {
          run: (
            document: Document,
            options: object,
          ) => Promise<{
            violations: Array<{ id: string; impact: string | null; description: string }>;
          }>;
        };
      }
    ).axe;
    return axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
    });
  });
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);

  const rendered = await page.evaluate(() => {
    const channels = (value: string) => {
      const values = value.match(/[\d.]+/g)?.map(Number);
      if (!values || values.length < 3) throw new Error(`Unsupported computed color: ${value}`);
      return [values[0]!, values[1]!, values[2]!, values[3] ?? 1] as const;
    };
    const composite = (
      foreground: readonly [number, number, number, number],
      background: readonly [number, number, number, number],
    ) => {
      const alpha = foreground[3];
      return [
        foreground[0] * alpha + background[0] * (1 - alpha),
        foreground[1] * alpha + background[1] * (1 - alpha),
        foreground[2] * alpha + background[2] * (1 - alpha),
        1,
      ] as const;
    };
    const luminance = (color: readonly [number, number, number, number]) => {
      const linear = color.slice(0, 3).map((channel) => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * linear[0]! + 0.7152 * linear[1]! + 0.0722 * linear[2]!;
    };
    const contrast = (foreground: string, background: string) => {
      const backdrop = channels(background);
      const backgroundColor = composite(backdrop, [255, 255, 255, 1]);
      const foregroundColor = composite(channels(foreground), backgroundColor);
      const values = [luminance(foregroundColor), luminance(backgroundColor)].sort(
        (left, right) => right - left,
      );
      return (values[0]! + 0.05) / (values[1]! + 0.05);
    };
    const pairs = [
      "root-probe",
      "light-probe",
      "dark-probe",
      "nested-light-probe",
      "brand-reset-probe",
      "scoped-brand-probe",
      "portal-probe",
    ].map((id) => {
      const style = getComputedStyle(document.getElementById(id)!);
      return {
        id,
        text: contrast(style.color, style.backgroundColor),
        border: contrast(style.borderTopColor, style.backgroundColor),
        foreground: style.color,
        background: style.backgroundColor,
        borderColor: style.borderTopColor,
      };
    });
    return { pairs };
  });
  expect(rendered.pairs.length).toBe(7);
  expect(
    Math.min(...rendered.pairs.map((pair) => pair.text)),
    JSON.stringify(rendered.pairs),
  ).toBeGreaterThanOrEqual(4.5);
  expect(
    Math.min(...rendered.pairs.map((pair) => pair.border)),
    JSON.stringify(rendered.pairs),
  ).toBeGreaterThanOrEqual(3);

  await page.keyboard.press("Tab");
  const focus = await page.evaluate(() => {
    const style = getComputedStyle(document.activeElement as HTMLElement);
    return { id: (document.activeElement as HTMLElement).id, outlineStyle: style.outlineStyle };
  });
  expect(focus.id).toBe("memo");
  expect(focus.outlineStyle).not.toBe("none");
});

test("320 CSS pixel reflow preserves content with enlarged and spaced text", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 650 });
  await page.goto("/static");
  await expect(page.locator("#portal-probe")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({
    content: `
      body { font-size: 200%; }
      * { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; }
      p { margin-block-end: 2em !important; }
    `,
  });
  expect(
    await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    })),
  ).toEqual({ viewport: 320, content: 320 });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByLabel("Memo retained during theme changes")).toBeEditable();
  await expect(page.getByLabel("Synthetic table filter")).toBeEnabled();
});

test("forced colors retain native control adjustment", async ({ page }) => {
  await page
    .context()
    .addCookies([{ name: "suna-theme", value: "dark", domain: "127.0.0.1", path: "/" }]);
  await page.emulateMedia({ colorScheme: "dark", forcedColors: "active" });
  await page.goto("/");
  await expect(page.locator("#state")).toContainText("resolved: dark");
  const result = await page.evaluate(() => ({
    active: matchMedia("(forced-colors: active)").matches,
    adjustmentSupported: CSS.supports("forced-color-adjust", "auto"),
    adjustment: getComputedStyle(document.documentElement).forcedColorAdjust,
    selectAdjustment: getComputedStyle(document.querySelector("select")!).forcedColorAdjust,
    selectAppearance: getComputedStyle(document.querySelector("select")!).appearance,
  }));
  expect(result.active).toBe(true);
  test.skip(
    !result.adjustmentSupported,
    "This browser engine does not implement forced-color-adjust.",
  );
  expect(result.adjustment).toBe("auto");
  expect(result.selectAdjustment).toBe("auto");
  expect(result.selectAppearance).toBe("auto");
});
