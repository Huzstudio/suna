import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Tabs } from "../dist/tabs.js";
import { mount } from "./client.mjs";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

const tabs = [
  { value: "overview", label: "סקירה", panel: "מידע ראשי" },
  { value: "activity", label: "פעילות", panel: "רשימת פעולות" },
  { value: "archived", label: "ארכיון", panel: "מידע בארכיון", disabled: true },
];

function renderTabs(props = {}) {
  return renderToStaticMarkup(createElement(Tabs, { label: "מידע על החשבון", tabs, ...props }));
}

function tags(html, role) {
  return html.match(new RegExp(`<[^>]+role="${role}"[^>]*>`, "g")) ?? [];
}

test("Tabs links tab triggers and panels with one selected, keyboard-reachable tab", () => {
  const html = renderTabs({ id: "account-tabs" });
  const tabTags = tags(html, "tab");
  const panelTags = tags(html, "tabpanel");

  assert.match(html, /role="tablist" aria-label="מידע על החשבון" aria-orientation="horizontal"/);
  assert.equal(tabTags.length, 3);
  assert.equal(panelTags.length, 3);
  assert.equal(tabTags.filter((tag) => /aria-selected="true"/.test(tag)).length, 1);
  assert.equal(tabTags.filter((tag) => /tabindex="0"/.test(tag)).length, 1);
  assert.match(tabTags[0], /id="account-tabs-tab-0"/);
  assert.match(tabTags[0], /aria-controls="account-tabs-panel-0"/);
  assert.match(
    panelTags[0],
    /id="account-tabs-panel-0" role="tabpanel" aria-labelledby="account-tabs-tab-0"/,
  );
  assert.doesNotMatch(panelTags[0], / hidden/);
  assert.match(panelTags[1], /hidden=""/);
  assert.match(tabTags[2], /disabled=""/);
  const root = html.match(/<div[^>]*data-suna-component="tabs"[^>]*>/)?.[0] ?? "";
  assert.match(root, /data-orientation="horizontal"/);
  assert.match(root, /data-size="md"/);
  assert.match(root, /id="account-tabs"/);
});

test("Tabs applies controlled and default values with vertical RTL orientation", () => {
  const controlled = renderTabs({
    value: "activity",
    dir: "rtl",
    orientation: "vertical",
    size: "lg",
  });
  const initial = renderTabs({ defaultValue: "activity" });
  const controlledTabs = tags(controlled, "tab");
  const initialPanels = tags(initial, "tabpanel");

  assert.match(controlled, /aria-orientation="vertical"/);
  assert.match(controlled, /dir="rtl"/);
  assert.match(controlled, /data-size="lg"/);
  assert.match(controlledTabs[1], /aria-selected="true"/);
  assert.match(controlledTabs[1], /tabindex="0"/);
  assert.match(initial, /id="[^"]+-panel-1"[^>]*>/);
  assert.doesNotMatch(initialPanels[1], / hidden/);
  assert.match(initialPanels[0], /hidden=""/);
});

test("Tabs renders independent IDs and supports an empty list without invalid tab stops", () => {
  const html = renderToStaticMarkup(
    createElement(
      "main",
      null,
      createElement(Tabs, { label: "First", tabs }),
      createElement(Tabs, { label: "Second", tabs }),
    ),
  );
  const tabIds = [...html.matchAll(/id="([^"]+-tab-\d+)"/g)].map((match) => match[1]);
  assert.equal(new Set(tabIds).size, tabIds.length);

  const empty = renderTabs({ tabs: [] });
  assert.match(empty, /role="tablist"[^>]*><\/div>/);
  assert.doesNotMatch(empty, /role="tab"|role="tabpanel"|tabindex="0"/);
});

test("Tabs rejects ambiguous values, empty labels and unnamed tab lists", () => {
  assert.throws(() => renderTabs({ label: " " }), /non-empty accessible label/);
  assert.throws(
    () => renderTabs({ tabs: [{ value: "", label: "Current", panel: "Body" }] }),
    /values must be non-empty/,
  );
  assert.throws(
    () =>
      renderTabs({
        tabs: [
          { value: "same", label: "First", panel: "A" },
          { value: "same", label: "Second", panel: "B" },
        ],
      }),
    /values must be unique/,
  );
  assert.throws(
    () => renderTabs({ tabs: [{ value: "current", label: " ", panel: "Body" }] }),
    /labels must be non-empty/,
  );
});

test("Tabs restores the selected tab as the tab stop after focus enters its panel", async (t) => {
  const app = await mount(
    createElement(Tabs, { label: "Account", tabs, defaultValue: "activity" }),
  );
  t.after(app.unmount);
  const [overview, activity] = app.all('[role="tab"]');
  const [, activePanel] = app.all('[role="tabpanel"]');
  await app.fire(activity, "focusin");
  await app.key(activity, "ArrowLeft");
  assert.ok(document.activeElement === overview, "Arrow navigation focuses the previous tab");
  assert.equal(overview.tabIndex, 0);
  assert.equal(activity.tabIndex, -1);

  await app.fire(overview, "focusout", { relatedTarget: activePanel });
  assert.equal(overview.tabIndex, -1);
  assert.equal(activity.tabIndex, 0);
});
