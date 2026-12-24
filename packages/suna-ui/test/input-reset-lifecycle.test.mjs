import assert from "node:assert/strict";
import { setTimeout } from "node:timers/promises";
import { test } from "node:test";
import { act, createElement as h, createRef } from "react";
import { OTPInput } from "../dist/otp-input.js";
import { SearchInput } from "../dist/search-input.js";
import { useResettableInput } from "../dist/internal/use-resettable-input.js";
import { mount } from "./client.mjs";

test("a reset subscription tolerates a missing native input", async () => {
  function NoInput() {
    useResettableInput(undefined, assert.fail);
    return null;
  }
  const fixture = await mount(h(NoInput));
  await fixture.unmount();
});

test("reset refreshes native display after dispatch and detaches timers and forwarded refs", async () => {
  const otpRef = createRef();
  let detached = 0;
  const changes = [];
  const fixture = await mount(
    h(
      "section",
      null,
      h("form", { id: "owner" }, h(OTPInput, { length: 4, defaultValue: "12", ref: otpRef })),
      h("form", { id: "other" }),
      h(SearchInput, {
        id: "query",
        form: "owner",
        searchIcon: h("svg"),
        defaultValue: "Suggested",
        clearLabel: "Clear",
        ref: () => () => {
          detached += 1;
        },
        onValueChange: (value) => changes.push(value),
      }),
    ),
  );
  const owner = fixture.get("#owner");
  const query = fixture.get("#query");
  otpRef.current.form = owner;
  query.form = owner;
  await fixture.input(otpRef.current, "9876");
  await fixture.input(query, "Edited");
  await fixture.fire(fixture.get("#other"), "reset");
  assert.equal(fixture.get('[data-suna-part="cells"]').textContent, "9876");
  assert.ok(fixture.get('[data-slot="clear"]'));
  await fixture.click(fixture.get('[data-slot="clear"]'));
  assert.equal(query.value, "");
  await act(async () => {
    owner.emit("reset");
    otpRef.current.value = otpRef.current.defaultValue;
    query.value = query.defaultValue;
    await setTimeout(0);
  });
  assert.equal(fixture.get('[data-suna-part="cells"]').textContent, "12");
  assert.equal(
    fixture.get('[data-suna-part="cell"][data-active]').getAttribute("data-filled"),
    null,
  );
  assert.ok(fixture.get('[data-slot="clear"]'));
  assert.deepEqual(changes, ["Edited", ""]);
  owner.emit("reset");
  await fixture.unmount();
  assert.equal(otpRef.current, null);
  assert.equal(detached, 1);
  await setTimeout(0);
});
