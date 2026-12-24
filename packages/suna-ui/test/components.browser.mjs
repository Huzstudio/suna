import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile, writeFile } from "node:fs/promises";
import { createElement as h } from "react";
import { fileURLToPath } from "node:url";
import { interactiveCases } from "./interactive.browser.mjs";
import { readRegistry } from "../scripts/registry.mjs";

const expectedIds = [
  "accordion",
  "alert",
  "aspect-ratio",
  "avatar",
  "badge",
  "banner",
  "box",
  "button-group",
  "caption",
  "card",
  "checkbox",
  "code",
  "container",
  "description-list",
  "emphasis",
  "empty-state",
  "error-state",
  "fieldset",
  "file-input",
  "form-description",
  "form-message",
  "grid",
  "heading",
  "inline",
  "input",
  "input-group",
  "label",
  "link",
  "list",
  "progress",
  "radio",
  "result",
  "scroll-area",
  "select",
  "skeleton",
  "slider",
  "spacer",
  "spinner",
  "stack",
  "statistic",
  "stepper",
  "strong",
  "switch",
  "table",
  "tag",
  "textarea",
  "toggle",
];

const load = async (id) => import(`../dist/${id}.js`);
const modules = Object.fromEntries(
  await Promise.all(expectedIds.map(async (id) => [id, await load(id)])),
);
const requireThemes = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const playwright = requireThemes("@playwright/test");
const axePath = requireThemes.resolve("axe-core/axe.min.js");
const { renderToStaticMarkup } = requireThemes("react-dom/server");
const registry = readRegistry();
const implementedIds = registry.components
  .filter(({ implementation }) => implementation === "implemented")
  .map(({ id }) => id)
  .filter((id) => id !== "button" && id !== "icon-button" && id !== "separator" && id !== "text")
  .sort();
const requireIcons = createRequire(new URL("../../suna-icons/package.json", import.meta.url));
const { build } = requireIcons("esbuild");
const client = await build({
  stdin: {
    contents: `
 import {createElement as h} from "react";
 import {createRoot} from "react-dom/client";
 import {flushSync} from "react-dom";
 import {ThemeProvider} from "@huzstudio/suna-themes/react";
 import {Dialog} from "../dist/dialog.js";
 import {DropdownMenu} from "../dist/dropdown-menu.js";
 import {Drawer} from "../dist/drawer.js";
 import {interactiveCases} from "./interactive.browser.mjs";
 const mount=document.querySelector("main");
 const root=createRoot(mount);
 globalThis.showCase=(id)=>{
 flushSync(()=>root.render(h(ThemeProvider,{key:id,forcedTheme:document.documentElement.dataset.sunaTheme},interactiveCases[id])));
 };
 globalThis.showModalComposition=()=>{
 const menu=h(DropdownMenu,{label:"File actions",items:[{id:"edit",label:"Edit"}],onSelect:()=>{}});
 const drawer=h(Drawer,{title:"Nested drawer",defaultOpen:true},menu);
 flushSync(()=>root.render(h(ThemeProvider,{key:"modal-composition",forcedTheme:document.documentElement.dataset.sunaTheme},
 h(Dialog,{title:"Composition",defaultOpen:true},drawer))));
 };`,
    resolveDir: fileURLToPath(new URL(".", import.meta.url)),
  },
  alias: {
    "react-dom/client": requireThemes.resolve("react-dom/client"),
    "react-dom": requireThemes.resolve("react-dom"),
  },
  bundle: true,
  platform: "browser",
  write: false,
  define: { "process.env.NODE_ENV": '"production"' },
});
const clientIds = Object.keys(interactiveCases);
assert.deepEqual(implementedIds, [...expectedIds, ...clientIds].toSorted());
assert.equal(implementedIds.length, 86);

async function exercise(page, id) {
  await page.evaluate((key) => globalThis.showCase(key), id);
  const button = page.locator("main button").first();
  if (["tooltip", "hover-card"].includes(id)) await button.focus();
  if (["popover", "dropdown-menu"].includes(id)) await button.click();
  if (id === "context-menu") await button.press("Shift+F10");
  if (id === "combobox") await page.getByRole("combobox").press("ArrowDown");
  if (["date-picker", "date-range-picker"].includes(id))
    await page.getByRole("button", { name: "Calendar" }).click();
  if (["date-picker", "date-range-picker"].includes(id))
    await page.getByRole("grid").first().waitFor();
  if (["combobox", "command"].includes(id)) await page.getByRole("option").first().waitFor();
  if (id === "combobox") {
    assert.equal(
      await page.getByRole("listbox").evaluate((node) => window.getComputedStyle(node).zIndex),
      "40",
      "Combobox listbox uses the dropdown stacking token",
    );
  }
  const target = id === "balance-display" ? "statistic" : id;
  const element = page.locator(`[data-suna-component="${target}"]`).first();
  await element.waitFor({ state: "visible" });
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve())),
      ),
  );
  const row = await element.evaluate((node) => {
    const style = window.getComputedStyle(node);
    const bounds = node.getBoundingClientRect();
    return {
      display: style.display,
      visibility: style.visibility,
      width: bounds.width,
      height: bounds.height,
      overflowsViewport:
        bounds.right > document.documentElement.clientWidth + 1 || bounds.left < -1,
      documentWidth: document.documentElement.scrollWidth,
    };
  });
  assert(
    row.width > 0 && row.height > 0 && row.display !== "none" && row.visibility !== "hidden",
    id + " hidden",
  );
  assert(
    !row.overflowsViewport && row.documentWidth <= 320,
    id + " overflows 320 CSS px: " + JSON.stringify(row),
  );
  const issues = await page.evaluate(async () => {
    const audit = await window.axe.run("body", {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
    });
    return audit.violations.map(({ id, impact, nodes }) => ({
      id,
      impact,
      count: nodes.length,
      targets: nodes.map((node) => node.target),
    }));
  });
  if (
    [
      "dialog",
      "drawer",
      "alert-dialog",
      "context-menu",
      "dropdown-menu",
      "popover",
      "tooltip",
      "hover-card",
    ].includes(id)
  ) {
    await page.keyboard.press("Escape");
    await element.waitFor({ state: "hidden" });
  }
  return { row: { id, ...row }, issues };
}

async function mountedCases(browser, engine, theme) {
  const page = await browser.newPage({
    viewport: { width: 320, height: 900 },
    reducedMotion: "reduce",
  });
  const errors = [];
  const rows = [];
  page.setDefaultTimeout(5000);
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    await page.setContent(
      `<!doctype html><html lang="en" dir="rtl" data-theme="${theme}" data-suna-theme="${theme}"><head><title>Mounted component verification</title><style>html{font-size:400%}body{margin:0;background:var(--suna-color-surface-default);color:var(--suna-color-foreground-primary)}main{box-sizing:border-box;max-width:320px;padding:8px}</style><style>${css}</style></head><body><main></main></body></html>`,
    );
    await page.addScriptTag({ path: axePath });
    await page.addScriptTag({ content: client.outputFiles[0].text });
    for (const id of clientIds) {
      try {
        const result = await exercise(page, id);
        assert.deepEqual(errors, [], id + " browser errors");
        rows.push(result.row);
        violations.push(
          ...result.issues.map((issue) => ({ engine, theme, component: id, ...issue })),
        );
      } catch (error) {
        throw new Error([engine, theme, id, ...errors, error.message].join(" / "), {
          cause: error,
        });
      }
    }
    await page.evaluate(() => globalThis.showModalComposition());
    const outer = page.getByRole("dialog", { name: "Composition" });
    const inner = page.getByRole("dialog", { name: "Nested drawer" });
    await inner.getByRole("button", { name: "File actions" }).click();
    const edit = inner.getByRole("menuitem", { name: "Edit" });
    await edit.waitFor();
    await page.waitForFunction(() => document.activeElement?.getAttribute("role") === "menuitem");
    await edit.click();
    await edit.waitFor({ state: "hidden" });
    assert(
      await inner
        .getByRole("button", { name: "File actions" })
        .evaluate((node) => node === document.activeElement),
    );
    await page.keyboard.press("Escape");
    await inner.waitFor({ state: "hidden" });
    await outer.waitFor();
    await page.keyboard.press("Escape");
    await outer.waitFor({ state: "hidden" });
    assert.deepEqual(errors, [], "nested modal composition browser errors");
    return rows;
  } finally {
    await page.close();
  }
}

const implemented = new Map(
  registry.components
    .filter(({ implementation }) => implementation === "implemented")
    .map((component) => [component.id, component]),
);
const cssPaths = new Set(registry.sharedCssFiles);
const visited = new Set();
function addCss(id) {
  if (visited.has(id)) return;
  const component = implemented.get(id);
  assert(component, `Implemented CSS dependency is unavailable: ${id}`);
  for (const dependency of component.cssDependencies) addCss(dependency);
  visited.add(id);
  component.cssFiles.forEach((path) => cssPaths.add(path));
}
for (const id of implemented.keys()) addCss(id);

const packageCss = await Promise.all(
  [
    new URL("../../suna-tokens/dist/tokens.css", import.meta.url),
    new URL("../../suna-themes/dist/styles/theme.css", import.meta.url),
    new URL(import.meta.resolve("@huzstudio/suna-themes/css/layers")),
    ...[...cssPaths].map((path) => new URL(`../${path}`, import.meta.url)),
  ].map((url) => readFile(url, "utf8")),
);
const css = packageCss.join("\n");
const icon = h("svg", { viewBox: "0 0 24 24" }, h("circle", { cx: 12, cy: 12, r: 8 }));
const { Accordion, AccordionItem } = modules.accordion;
const { ButtonGroup, ButtonGroupItem } = modules["button-group"];
const { DescriptionList, DescriptionListItem } = modules["description-list"];
const { Fieldset } = modules.fieldset;
const { InputGroup } = modules["input-group"];
const { List, ListItem } = modules.list;
const { Table, TableCell, TableHeaderCell } = modules.table;

const cases = [
  [
    "accordion",
    h(Accordion, null, h(AccordionItem, { value: "one", label: "First step" }, "Details")),
  ],
  ["alert", h(modules.alert.Alert, { title: "Saved", leadingIcon: icon }, "Changes are saved")],
  ["aspect-ratio", h(modules["aspect-ratio"].AspectRatio, { ratio: 16 / 9 }, "Preview")],
  ["avatar", h(modules.avatar.Avatar, { alt: "Ada Lovelace", initials: "AL" })],
  ["badge", h(modules.badge.Badge, null, "Active")],
  ["banner", h(modules.banner.Banner, { leadingIcon: icon }, "Scheduled maintenance")],
  ["box", h(modules.box.Box, null, "Content")],
  [
    "button-group",
    h(
      ButtonGroup,
      { "aria-label": "Document actions" },
      h(ButtonGroupItem, null, "Save"),
      h(ButtonGroupItem, null, "Cancel"),
    ),
  ],
  ["caption", h(modules.caption.Caption, { as: "p" }, "Supporting copy")],
  ["card", h(modules.card.Card, { header: "Details" }, "Content")],
  ["checkbox", h(modules.checkbox.Checkbox, { label: "Agree to the terms" })],
  ["code", h(modules.code.Code, null, "const value = 1;")],
  ["container", h(modules.container.Container, { maxWidth: "md" }, "Page content")],
  [
    "description-list",
    h(DescriptionList, null, h(DescriptionListItem, { term: "Status" }, "Ready")),
  ],
  ["emphasis", h(modules.emphasis.Emphasis, null, "Important")],
  [
    "empty-state",
    h(modules["empty-state"].EmptyState, {
      title: "No records",
      description: "Create a record to begin.",
    }),
  ],
  [
    "error-state",
    h(modules["error-state"].ErrorState, {
      title: "Could not load",
      description: "Try again later.",
      icon,
    }),
  ],
  [
    "fieldset",
    h(Fieldset, { legend: "Contact" }, h("label", null, "Email", h("input", { type: "email" }))),
  ],
  ["file-input", h(modules["file-input"].FileInput, { "aria-label": "Upload document" })],
  [
    "form-description",
    h(modules["form-description"].FormDescription, null, "Use the legal business name."),
  ],
  [
    "form-message",
    h(modules["form-message"].FormMessage, { id: "message" }, "The value is valid."),
  ],
  ["grid", h(modules.grid.Grid, { columns: 2 }, h("span", null, "A"), h("span", null, "B"))],
  ["heading", h(modules.heading.Heading, { as: "h2" }, "Account details")],
  [
    "inline",
    h(modules.inline.Inline, null, h("span", null, "Primary"), h("span", null, "Secondary")),
  ],
  ["input", h(modules.input.Input, { "aria-label": "Search" })],
  [
    "input-group",
    h(InputGroup, { startAdornment: "$" }, h(modules.input.Input, { "aria-label": "Amount" })),
  ],
  [
    "label",
    h(modules.label.Label, { htmlFor: "named-input" }, "Name", h("input", { id: "named-input" })),
  ],
  ["link", h(modules.link.Link, { href: "#details" }, "View details")],
  ["list", h(List, null, h(ListItem, null, "First item"), h(ListItem, null, "Second item"))],
  ["progress", h(modules.progress.Progress, { label: "Uploading", value: 40 })],
  ["radio", h(modules.radio.Radio, { label: "Monthly plan", name: "billing", value: "monthly" })],
  [
    "result",
    h(modules.result.Result, { title: "Complete", summary: "The transfer is complete.", icon }),
  ],
  [
    "scroll-area",
    h(modules["scroll-area"].ScrollArea, { "aria-label": "Recent activity" }, "Recent activity"),
  ],
  [
    "select",
    h(modules.select.Select, {
      "aria-label": "Billing cycle",
      options: [{ value: "monthly", label: "Monthly" }],
    }),
  ],
  ["skeleton", h(modules.skeleton.Skeleton, { variant: "text" })],
  [
    "slider",
    h(modules.slider.Slider, { "aria-label": "Volume", min: 0, max: 10, defaultValue: 5 }),
  ],
  ["spacer", h(modules.spacer.Spacer, { axis: "inline" })],
  ["spinner", h(modules.spinner.Spinner, { decorative: true })],
  ["stack", h(modules.stack.Stack, null, h("span", null, "First"), h("span", null, "Second"))],
  ["statistic", h(modules.statistic.Statistic, { label: "Available balance", value: "$125.00" })],
  [
    "stepper",
    h(modules.stepper.Stepper, {
      steps: [
        { id: "review", title: "Review", completed: true },
        { id: "confirm", title: "Confirm" },
      ],
      currentStepId: "confirm",
      statusLabels: { completed: "Complete", current: "Current", upcoming: "Upcoming" },
    }),
  ],
  ["strong", h(modules.strong.Strong, null, "Required")],
  ["switch", h(modules.switch.Switch, { label: "Email notifications" })],
  [
    "table",
    h(
      Table,
      { scrollLabel: "Recent payments" },
      h("caption", null, "Recent payments"),
      h(
        "thead",
        null,
        h("tr", null, h(TableHeaderCell, null, "Reference"), h(TableHeaderCell, null, "Status")),
      ),
      h("tbody", null, h("tr", null, h(TableCell, null, "p-001"), h(TableCell, null, "Paid"))),
    ),
  ],
  ["tag", h(modules.tag.Tag, null, "Subscription")],
  ["textarea", h(modules.textarea.Textarea, { "aria-label": "Description", rows: 2 })],
  ["toggle", h(modules.toggle.Toggle, null, "Pin")],
];
assert.equal(cases.length, expectedIds.length);

const markup = renderToStaticMarkup(
  h(
    "main",
    { "aria-label": "Wave 01 components" },
    ...cases.map(([id, component]) =>
      h("div", { key: id, id: `fixture-${id}`, "data-batch-fixture": id }, component),
    ),
  ),
);
const results = [];
const violations = [];
for (const engine of process.argv.slice(2, -1)) {
  const browser = await playwright[engine].launch();
  try {
    for (const theme of ["light", "dark"]) {
      const page = await browser.newPage({
        viewport: { width: 320, height: 900 },
        reducedMotion: "reduce",
      });
      await page.setContent(
        `<html data-theme="${theme}" data-suna-theme="${theme}"><head><title>Wave 01 component verification</title></head><body><style>html{font-size:400%}body{margin:0;background:var(--suna-color-surface-default);color:var(--suna-color-foreground-primary)}[data-batch-fixture]{box-sizing:border-box;min-width:0;max-width:320px;width:100%;padding:8px;border-bottom:1px solid transparent}</style><style>${css}</style><div dir="rtl">${markup}</div></body></html>`,
      );
      await page.addScriptTag({ path: axePath });
      const rows = await page.locator("[data-batch-fixture]").evaluateAll((fixtures) =>
        fixtures.map((fixture) => {
          const component = fixture.querySelector("[data-suna-component]");
          if (!component)
            return { id: fixture.dataset.batchFixture, error: "component root missing" };
          const style = component.ownerDocument.defaultView.getComputedStyle(component);
          const bounds = component.getBoundingClientRect();
          return {
            id: fixture.dataset.batchFixture,
            display: style.display,
            visibility: style.visibility,
            width: Math.round(bounds.width * 100) / 100,
            height: Math.round(bounds.height * 100) / 100,
            overflowsViewport: bounds.right > document.documentElement.clientWidth + 1,
          };
        }),
      );
      assert.equal(rows.length, expectedIds.length, `${engine}/${theme} fixture count`);
      assert(
        rows.every((row) => !row.error && row.display !== "none" && row.visibility !== "hidden"),
        `${engine}/${theme} hidden or missing component`,
      );
      assert(
        rows.every((row) => !row.overflowsViewport),
        `${engine}/${theme} component overflow`,
      );
      const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      assert(
        documentWidth <= 320,
        `${engine}/${theme} page overflows at 320 CSS px: ${documentWidth}`,
      );
      const axe = await page.evaluate(async () =>
        window.axe.run("main", {
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
          },
        }),
      );
      violations.push(
        ...axe.violations.map(({ id, impact, nodes }) => ({
          engine,
          theme,
          id,
          impact,
          count: nodes.length,
        })),
      );
      rows.push(...(await mountedCases(browser, engine, theme)));
      assert.deepEqual(rows.map((row) => row.id).toSorted(), implementedIds);
      results.push({
        engine,
        version: browser.version(),
        theme,
        viewport: 320,
        textScale: "400%",
        count: rows.length,
        documentWidth,
        rows,
      });
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

const report = { candidateCount: implementedIds.length, runs: results, axeViolations: violations };
const output = process.argv.at(-1);
if (output && output.endsWith(".json"))
  await writeFile(output, JSON.stringify(report, null, 2) + "\n");
console.log(
  JSON.stringify({
    candidateCount: implementedIds.length,
    runs: results.length,
    axeViolations: violations,
  }),
);
assert.deepEqual(violations, [], "Suna browser accessibility violations");
