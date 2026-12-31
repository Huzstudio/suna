import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { Accordion, AccordionItem, Slider } from "@huzstudio/suna-ui";
import { mount } from "./client.mjs";

test("multiple accordion panels toggle independently", async (t) => {
  const values = [];
  const ui = await mount(
    h(
      Accordion,
      { multiple: true, defaultValue: ["a"], onValueChange: (v) => values.push(v) },
      ...["a", "b"].map((value) => h(AccordionItem, { key: value, value, label: value }, value)),
    ),
  );
  t.after(ui.unmount);
  const [a, b] = ui.all("button");
  await ui.click(b);
  await ui.click(a);
  assert.deepEqual(values, [["a", "b"], ["b"]]);
});
test("slider synchronizes fill and numeric callback on native changes", async (t) => {
  const values = [];
  const ui = await mount(h(Slider, { defaultValue: 4, onValueChange: (v) => values.push(v) }));
  t.after(ui.unmount);
  const input = ui.get("input");
  input.min = "0";
  input.max = "10";
  input.valueAsNumber = 7;
  await ui.input(input, "7");
  assert.equal(input.style.getPropertyValue("--_suna-slider-progress"), "0.7");
  assert.deepEqual(values, [7]);
  input.min = "5";
  input.max = "5";
  input.valueAsNumber = 5;
  await ui.render(h(Slider, { min: 5, max: 5, defaultValue: 5 }));
  assert.equal(input.style.getPropertyValue("--_suna-slider-progress"), "0");
});
