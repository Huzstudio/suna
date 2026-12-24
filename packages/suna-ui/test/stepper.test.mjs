import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { Stepper } from "../dist/stepper.js";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

const statusLabels = { completed: "Tamamlandı", current: "Mevcut adım", upcoming: "Sıradaki" };
const steps = [
  { id: "details", title: "İşlem ayrıntıları", completed: true },
  {
    id: "review",
    title: "Ödeme bilgilerinizi gözden geçirin",
    description: "Alıcı bilgilerini ve ödeme tutarını doğrulayın.",
  },
  { id: "confirm", title: "Onay" },
];

function renderStepper(props = {}) {
  return renderToStaticMarkup(createElement(Stepper, { steps, statusLabels, ...props }));
}

test("Stepper exposes ordered informational steps, one current step and localized state text", () => {
  const html = renderStepper({ currentStepId: "review" });

  assert.match(
    html,
    /^<ol role="list" data-suna-component="stepper" data-orientation="horizontal">/,
  );
  assert.deepEqual(
    [...html.matchAll(/<li data-state="([^"]+)"/g)].map((match) => match[1]),
    ["completed", "current", "upcoming"],
  );
  assert.match(html, /<li data-state="current" aria-current="step">/);
  assert.equal([...html.matchAll(/aria-current=/g)].length, 1);
  assert.deepEqual(
    [...html.matchAll(/data-slot="marker" aria-hidden="true">(\d+)</g)].map((match) => match[1]),
    ["1", "2", "3"],
  );
  assert.match(html, /İşlem ayrıntıları<\/span>.*Tamamlandı/);
  assert.match(
    html,
    /Ödeme bilgilerinizi gözden geçirin<\/span>.*Alıcı bilgilerini ve ödeme tutarını doğrulayın\.<\/span>.*Mevcut adım/,
  );
  assert.match(html, /Onay<\/span>.*Sıradaki/);
  assert.doesNotMatch(html, /<a\b|<button\b|tabindex=/i);
});

test("Stepper describes real links with the step title, optional copy and status", () => {
  const html = renderStepper({
    currentStepId: "review",
    steps: [
      { ...steps[0], href: "/details" },
      { ...steps[1], href: " /review?mode=sandbox&step=2 " },
      { ...steps[2], href: "/confirm" },
    ],
  });
  const currentLink = html.match(
    /<a data-slot="step" href="\/review\?mode=sandbox&amp;step=2" aria-current="step" aria-labelledby="([^"]+)" aria-describedby="([^"]+) ([^"]+)">/,
  );
  assert.ok(currentLink);
  const [, titleId, descriptionId, statusId] = currentLink;
  assert.ok(html.includes(`id="${titleId}">Ödeme bilgilerinizi gözden geçirin</span>`));
  assert.ok(
    html.includes(`id="${descriptionId}">Alıcı bilgilerini ve ödeme tutarını doğrulayın.</span>`),
  );
  assert.ok(html.includes(`id="${statusId}">Mevcut adım</span>`));
  const detailsLink = html.match(
    /href="\/details" aria-labelledby="[^"]+" aria-describedby="([^"]+)"/,
  );
  assert.ok(detailsLink);
  assert.ok(html.includes(`id="${detailsLink[1]}">Tamamlandı</span>`));
  assert.match(html, /href="\/confirm"/);
  assert.equal([...html.matchAll(/aria-current=/g)].length, 1);
});

test("Stepper keeps placeholder destinations static and gives current status precedence", () => {
  const html = renderStepper({
    currentStepId: "details",
    steps: [
      { ...steps[0], href: "#" },
      { ...steps[1], href: " " },
      { ...steps[2], href: "" },
    ],
  });

  assert.match(html, /<li data-state="current" aria-current="step">/);
  assert.doesNotMatch(html, /<a\b|Tamamlandı/);
  assert.match(html, /Mevcut adım/);
});

test("Stepper supports vertical RTL lists without creating a default current step", () => {
  const html = renderStepper({
    orientation: "vertical",
    dir: "rtl",
    lang: "tr",
    "aria-label": "İşlem adımları",
    "aria-describedby": "workflow-help",
    id: "workflow-steps",
    currentStepId: "finished",
  });

  assert.match(html, /dir="rtl" lang="tr"/);
  assert.match(
    html,
    /aria-label="İşlem adımları" aria-describedby="workflow-help" id="workflow-steps"/,
  );
  assert.match(html, /data-orientation="vertical"/);
  assert.doesNotMatch(html, /aria-current|data-state="current"/);
  assert.doesNotMatch(renderStepper(), /aria-current/);
  assert.match(renderStepper({ steps: [] }), /<ol[^>]*><\/ol>$/);
});

test("Stepper isolates link text IDs across instances and escapes consumer text", () => {
  const props = {
    steps: [{ id: "details", title: "İşlem <ayrıntıları>", href: "#details" }],
    statusLabels,
  };
  const html = renderToStaticMarkup(
    createElement("div", null, createElement(Stepper, props), createElement(Stepper, props)),
  );
  const links = [...html.matchAll(/href="#details" aria-labelledby="([^"]+)"/g)];

  assert.equal(links.length, 2);
  assert.notEqual(links[0][1], links[1][1]);
  for (const [, titleId] of links) {
    assert.ok(html.includes(`id="${titleId}">İşlem &lt;ayrıntıları&gt;</span>`));
  }
});
