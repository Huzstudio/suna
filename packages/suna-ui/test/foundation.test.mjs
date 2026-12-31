import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { cp, mkdtemp, readFile, rename, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { createElement } from "react";
import { Button, IconButton, Separator, Text } from "@huzstudio/suna-ui";
import { Button as GranularButton } from "@huzstudio/suna-ui/button";
import { Separator as GranularSeparator } from "@huzstudio/suna-ui/separator";
import { Text as GranularText } from "@huzstudio/suna-ui/text";
import { distribute, validateExports } from "../scripts/distribution.mjs";
import { readRegistry, validateRegistry } from "../scripts/registry.mjs";

const requireThemesTool = createRequire(new URL("../../suna-themes/package.json", import.meta.url));
const { renderToStaticMarkup } = requireThemesTool("react-dom/server");

test("root, granular and native Button expose the canonical API in a server environment", async () => {
  assert.equal(globalThis.window, undefined);
  assert.equal(globalThis.document, undefined);
  assert.equal(Button, GranularButton);
  const root = await import("@huzstudio/suna-ui");
  assert.equal(typeof root.SunaLocaleProvider, "function");
  const names = new Set(["SunaLocaleProvider"]);
  for (const { id, name } of validateRegistry(readRegistry())) {
    const granular = await import(`@huzstudio/suna-ui/${id}`);
    assert.equal(typeof granular[name], "function", id);
    for (const key of Object.keys(granular).filter((key) => /^[A-Z]/u.test(key))) {
      names.add(key);
      assert.equal(root[key], granular[key], key);
    }
  }
  assert.deepEqual(Object.keys(root).sort(), [...names].sort());
  await assert.rejects(import("@huzstudio/suna-ui/dist/button.js"), {
    code: "ERR_PACKAGE_PATH_NOT_EXPORTED",
  });
  await assert.rejects(import("@huzstudio/suna-ui/internal/interaction.js"), {
    code: "ERR_PACKAGE_PATH_NOT_EXPORTED",
  });
  assert.equal(IconButton, (await import("@huzstudio/suna-ui/icon-button")).IconButton);
  assert.equal(Text, GranularText);
  assert.equal(Separator, GranularSeparator);
  await assert.rejects(import("@huzstudio/suna-ui/action"), {
    code: "ERR_PACKAGE_PATH_NOT_EXPORTED",
  });

  const baseline = renderToStaticMarkup(createElement(Button, null, "Continue"));
  assert.match(baseline, /type="button"/);
  assert.match(baseline, /data-variant="primary"/);
  assert.match(baseline, /data-size="md"/);
  assert.match(baseline, /<span data-slot="label">Continue<\/span>/);
  assert.doesNotMatch(baseline, /style=/);

  const native = renderToStaticMarkup(
    createElement(Button, {
      type: "submit",
      name: "submitter",
      value: "confirm",
      form: "external",
      disabled: true,
      className: "checkout",
      "aria-label": "Confirm",
      style: { padding: 0, color: "red" },
    }),
  );
  assert.match(native, /type="submit"/);
  assert.match(native, /name="submitter"/);
  assert.match(native, /value="confirm"/);
  assert.match(native, /form="external"/);
  assert.match(native, /disabled=""/);
  assert.match(native, /class="checkout"/);
  assert.match(native, /aria-label="Confirm"/);
  assert.match(native, /padding:0/);
  assert.match(native, /color:red/);
  assert.match(renderToStaticMarkup(createElement(Button, { type: "reset" })), /type="reset"/);
});

test("Text preserves native semantics, ref props, children and explicit typography choices", () => {
  const body = renderToStaticMarkup(createElement(Text, null, "Readable body"));
  assert.match(body, /^<span data-suna-component="text" data-size="md"/);
  assert.match(body, /data-weight="regular"/);
  assert.match(body, /data-color="default"/);
  assert.match(body, /data-family="sans"/);
  assert.match(body, />Readable body<\/span>$/);
  assert.doesNotMatch(body, /role=|style=/);

  const heading = renderToStaticMarkup(
    createElement(
      Text,
      {
        as: "h1",
        size: "sm",
        weight: "semibold",
        color: "brand",
        family: "mono",
        align: "end",
        tabularNums: true,
        wrap: "balance",
        id: "heading",
        "aria-label": "Heading",
        className: "copy",
        title: "Native attributes",
      },
      "Heading text",
    ),
  );
  assert.match(heading, /^<h1 /);
  assert.match(heading, /data-size="sm"/);
  assert.match(heading, /data-weight="semibold"/);
  assert.match(heading, /data-color="brand"/);
  assert.match(heading, /data-family="mono"/);
  assert.match(heading, /data-align="end"/);
  assert.match(heading, /data-tabular-nums=""/);
  assert.match(heading, /data-wrap="balance"/);
  assert.match(heading, /id="heading"/);
  assert.match(heading, /aria-label="Heading"/);
  assert.match(heading, /class="copy"/);
  assert.match(heading, /title="Native attributes"/);
  assert.match(heading, />Heading text<\/h1>$/);

  const allElements = [
    "span",
    "p",
    "div",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "strong",
    "em",
    "small",
  ];
  for (const as of allElements) {
    assert.match(
      renderToStaticMarkup(createElement(Text, { as }, "Semantic text")),
      new RegExp(`<${as} `),
    );
  }
});

test("Text enforces deterministic truncation combinations and preserves the full string", () => {
  const truncated = renderToStaticMarkup(
    createElement(Text, { truncate: true, wrap: "nowrap" }, "Full accessible source text"),
  );
  assert.match(truncated, /data-truncate=""/);
  assert.match(truncated, /data-wrap="nowrap"/);
  assert.match(truncated, />Full accessible source text<\/span>$/);

  const clamped = renderToStaticMarkup(
    createElement(Text, { lineClamp: 3, style: { opacity: 0.75 } }, "Full clamped source text"),
  );
  assert.match(clamped, /data-line-clamp="3"/);
  assert.match(clamped, /style="opacity:0.75;-webkit-line-clamp:3"/);
  assert.match(clamped, />Full clamped source text<\/span>$/);

  assert.throws(() => Text({ lineClamp: 0 }), RangeError);
  assert.throws(() => Text({ lineClamp: Number.NaN }), RangeError);
  assert.throws(() => Text({ truncate: true, lineClamp: 2 }), TypeError);
  assert.throws(() => Text({ lineClamp: 2, wrap: "nowrap" }), TypeError);
  assert.throws(() => Text({ truncate: true, wrap: "balance" }), TypeError);
});

test("Separator applies native separator semantics and protects its accessibility contract", () => {
  const decorative = renderToStaticMarkup(createElement(Separator));
  assert.match(decorative, /^<div /);
  assert.match(decorative, /data-suna-component="separator"/);
  assert.match(decorative, /data-orientation="horizontal"/);
  assert.match(decorative, /data-variant="default"/);
  assert.match(decorative, /aria-hidden="true"/);
  assert.doesNotMatch(decorative, /role=|tabindex=/);

  const semantic = renderToStaticMarkup(
    createElement(Separator, {
      orientation: "vertical",
      variant: "strong",
      decorative: false,
      id: "section-split",
      "aria-label": "Section boundary",
      className: "divider",
    }),
  );
  assert.match(semantic, /data-orientation="vertical"/);
  assert.match(semantic, /data-variant="strong"/);
  assert.match(semantic, /role="separator"/);
  assert.match(semantic, /aria-orientation="vertical"/);
  assert.doesNotMatch(semantic, /aria-hidden=|tabindex=/);
  assert.match(semantic, /id="section-split"/);
  assert.match(semantic, /aria-label="Section boundary"/);
  assert.match(semantic, /class="divider"/);

  const hostile = renderToStaticMarkup(
    Separator({
      role: "button",
      tabIndex: 0,
      "aria-hidden": false,
      "aria-orientation": "vertical",
      decorative: false,
    }),
  );
  assert.match(hostile, /role="separator"/);
  assert.match(hostile, /aria-orientation="horizontal"/);
  assert.doesNotMatch(hostile, /tabindex=|aria-hidden=/);
});

test("approved registry contains accepted components and preserves the distribution contract", async () => {
  const supported = validateRegistry(readRegistry());
  assert.equal(supported.length, 90);
  const manifest = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  const paths = validateExports(manifest.exports, supported);
  assert.equal(paths.length, 273);
  assert.equal(manifest.private, false);
  assert.equal(manifest.peerDependencies.react, "^19.3.1");
  assert.deepEqual(manifest.sideEffects, ["**/*.css"]);
  assert.throws(
    () => validateExports({ ...manifest.exports, "./action": "./dist/action.js" }, supported),
    /Unauthorized/,
  );

  for (const mode of ["styles.css", "button.css", "icon-button.css", "text.css", "separator.css"]) {
    const css = await readFile(new URL(import.meta.resolve(`@huzstudio/suna-ui/${mode}`)), "utf8");
    const prelude = await readFile(
      new URL(import.meta.resolve("@huzstudio/suna-themes/css/layers")),
      "utf8",
    );
    assert(css.startsWith(prelude));
    assert.match(css, /@layer suna.components \{\s*:where\(\s*\[data-suna-component=/);
    assert.doesNotMatch(css, /@font-face|@import|--suna-\w+\s*:/);
  }
  await distribute(true);
});

test("distribution CLI rejects an absent implemented artifact through a symlinked path", async () => {
  const tmp = await mkdtemp(join(tmpdir(), "suna-ui-artifacts-"));
  const fixture = join(tmp, "package");
  const alias = join(tmp, "linked");
  const root = new URL("../", import.meta.url);
  try {
    for (const entry of ["package.json", "dist", ".candidate-dist", "scripts", "registry", "src"]) {
      await cp(new URL(entry, root), join(fixture, entry), { recursive: true });
    }
    await symlink(
      fileURLToPath(new URL("node_modules", root)),
      join(fixture, "node_modules"),
      "dir",
    );
    await symlink(fixture, alias, "dir");
    const args = [join(alias, "scripts/distribution.mjs"), "--check"];
    const check = () => spawnSync(process.execPath, args, { encoding: "utf8" });
    const complete = check();
    assert.equal(complete.status, 0, complete.stderr);
    await rename(join(fixture, "dist/button.js"), join(fixture, "withheld.js"));
    const missing = check();
    assert.equal(missing.status, 1);
    assert.match(missing.stderr, /ENOENT.*dist\/button\.js/);
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
});

const component = (r, id) => r.components.find((candidate) => candidate.id === id);
const invalidCases = [
  [
    "version",
    (r) => {
      r.version = 3;
    },
    /schema version/,
  ],
  [
    "duplicate id",
    (r) => {
      r.components[1].id = "button";
    },
    /duplicate id/,
  ],
  [
    "duplicate name",
    (r) => {
      r.components[1].name = "Button";
    },
    /duplicate name/,
  ],
  [
    "category",
    (r) => {
      r.components[1].category = "Unknown";
    },
    /category/,
  ],
  [
    "priority",
    (r) => {
      r.components[1].priority = "P9";
    },
    /priority/,
  ],
  [
    "counts",
    (r) => {
      r.components.pop();
    },
    /Inventory totals/,
  ],
  [
    "phase order",
    (r) => {
      [r.phases[2], r.phases[3]] = [r.phases[3], r.phases[2]];
    },
    /phase ordering/,
  ],
  [
    "duplicate primitive",
    (r) => {
      const d = component(r, "dialog");
      d.primitives[1] = d.primitives[0];
    },
    /Duplicate primitives/,
  ],
  [
    "duplicate foundation",
    (r) => {
      component(r, "button").foundation.push("Icons");
    },
    /Duplicate foundation/,
  ],
  [
    "swapped documents",
    (r) => {
      const a = component(r, "button").specification;
      const b = component(r, "dialog").specification;
      [a.path, b.path] = [b.path, a.path];
    },
    /Wrong document owner/,
  ],
  [
    "shared specification",
    (r) => {
      component(r, "dialog").specification.path = component(r, "button").specification.path;
    },
    /Shared specification/,
  ],
  [
    "component relationship count",
    (r) => {
      r.components.find((candidate) => candidate.dependencies.length > 0).dependencies.pop();
    },
    /registered digest chain/,
  ],
  [
    "foundation relationship count",
    (r) => {
      r.components.find((candidate) => candidate.foundation.length > 0).foundation.pop();
    },
    /registered digest chain/,
  ],
  [
    "primitive relationship count",
    (r) => {
      r.components.find((candidate) => candidate.primitives.length > 0).primitives.pop();
    },
    /registered digest chain/,
  ],
  [
    "cycle",
    (r) => {
      component(r, "radio").dependencies.push("radio-group");
    },
    /cycle/,
  ],
  [
    "self dependency",
    (r) => {
      component(r, "button").dependencies.push("button");
    },
    /cycle/,
  ],
  [
    "indirect dependency cycle",
    (r) => {
      component(r, "link").dependencies.push("toggle");
      component(r, "toggle").dependencies.push("button-group");
      component(r, "button-group").dependencies.push("link");
    },
    /cycle/,
  ],
  [
    "missing dependency",
    (r) => {
      component(r, "button").dependencies.push("missing");
    },
    /Unknown component dependency/,
  ],
  [
    "later phase",
    (r) => {
      component(r, "button").dependencies.push("dialog");
    },
    /follows dependent/,
  ],
  [
    "P2 scope",
    (r) => {
      component(r, "sheet").phase = 5;
    },
    /mandatory P2/,
  ],
  [
    "deferred dependency",
    (r) => {
      component(r, "button").dependencies.push("sheet");
    },
    /deferred/,
  ],
  [
    "export conflict",
    (r) => {
      component(r, "text").entry = "./button";
    },
    /export path/,
  ],
  [
    "private capability",
    (r) => {
      component(r, "button").primitives.push("Unknown");
    },
    /Unknown primitive/,
  ],
  [
    "exposing a plan",
    (r) => {
      component(r, "text").implementation = "legacy";
    },
    /Unauthorized implementation/,
  ],
  [
    "accepting an unapproved component",
    (r) => {
      component(r, "link").designApproval.acceptanceReceipt = null;
    },
    /Missing component acceptance receipt/,
  ],
];
for (const [name, change, error] of invalidCases) {
  test(`registry rejects ${name}`, () => {
    const registry = readRegistry();
    change(registry);
    assert.throws(() => validateRegistry(registry), error);
  });
}

test("loading retains content, click guards and native disabled precedence", () => {
  const icon = createElement("svg");
  const consumer = () => assert.fail("The consumer cannot handle an activation while loading");
  for (const component of [
    Button({
      loading: true,
      children: "Create payment",
      leadingIcon: icon,
      trailingIcon: icon,
      onClick: consumer,
      onClickCapture: consumer,
    }),
    IconButton({
      loading: true,
      icon,
      "aria-label": "Settings",
      onClick: consumer,
      onClickCapture: consumer,
    }),
  ]) {
    const button = component.type(component.props);
    assert.equal(button.props["aria-busy"], true);
    assert.equal(button.props["aria-disabled"], true);
    assert.notEqual(button.props.disabled, true);
    for (const handle of [
      button.props.onClickCapture,
      button.props.onClick,
      button.props.onDoubleClickCapture,
      button.props.onDoubleClick,
    ]) {
      const calls = [];
      handle({
        preventDefault: () => calls.push("default"),
        stopPropagation: () => calls.push("propagation"),
      });
      assert.deepEqual(calls, ["default", "propagation"]);
    }
    const markup = renderToStaticMarkup(component);
    assert.match(markup, /aria-hidden="true"[^>]*data-slot="spinner"/);
    assert.match(markup, /Create payment|aria-label="Settings"/);
    assert.match(markup, /<svg/);
  }
  const disabled = renderToStaticMarkup(
    createElement(IconButton, {
      icon,
      loading: true,
      disabled: true,
      "aria-label": "Settings",
    }),
  );
  assert.match(disabled, /disabled=""/);
  assert.doesNotMatch(disabled, /data-loading|data-slot="spinner"/);
});
