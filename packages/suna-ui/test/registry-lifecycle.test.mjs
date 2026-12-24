import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  componentCssClosure,
  evaluateComponentReadiness,
  graphDigest,
  readRegistry,
  registeredCssClosure,
  registrySummary,
  validateRegistry,
} from "../scripts/registry.mjs";
import { validateExports } from "../scripts/distribution.mjs";

function rebaseGraphApproval(registry) {
  registry.graphApproval = {
    baselineSha256: graphDigest(registry),
    baselineAuthorizationRef: registry.graphApproval.baselineAuthorizationRef,
    deltas: [],
  };
}

test("registry summary preserves the approved inventory and graph receipt", () => {
  const registry = readRegistry();
  const summary = registrySummary(registry);
  assert.equal(summary.componentCount, 100);
  assert.equal(summary.capabilityCount, 12);
  assert.deepEqual(summary.counts, { P0: 49, P1: 41, P2: 10 });
  assert.deepEqual(summary.edges, { component: 44, foundation: 14, primitive: 52, capability: 0 });
  const { baselineSha256, deltas } = registry.graphApproval;
  assert.equal(baselineSha256, "420045e1f2f282f342359ed7c9f0d78e1be41bcc0c8a885709d24f2dcade1dcd");
  assert.deepEqual(deltas, [
    {
      previousSha256: baselineSha256,
      sha256: "2facb1b200c103126a2bb9d299c71c4e6b010278035aecba069b55ffedab6bec",
      authorizationRef: "AUTH-SUNA-IMPLEMENTATION-GRAPH-001",
      receiptId: "OWNER-SUNA-IMPLEMENTATION-GRAPH-001",
    },
  ]);
  assert.equal(graphDigest(registry), deltas[0].sha256);
  assert.deepEqual(registeredCssClosure(registry, "command"), [
    "src/styles/input.css",
    "src/styles/combobox.css",
    "src/styles/dialog.css",
    "src/styles/command.css",
  ]);
  assert.deepEqual(componentCssClosure(registry, "button"), [
    "src/styles/action.css",
    "src/styles/button.css",
  ]);
  assert.deepEqual(componentCssClosure(registry, "icon-button"), [
    "src/styles/action.css",
    "src/styles/icon-button.css",
  ]);
  assert.deepEqual(componentCssClosure(registry, "text"), ["src/styles/text.css"]);
  assert.deepEqual(componentCssClosure(registry, "separator"), ["src/styles/separator.css"]);
  assert.deepEqual(registeredCssClosure(registry, "toggle"), [
    "src/styles/action.css",
    "src/styles/button.css",
    "src/styles/toggle.css",
  ]);
  const supported = validateRegistry(registry);
  assert.equal(supported.length, 90);
  assert.deepEqual(
    supported.filter((c) => c.priority === "P2"),
    [],
  );
  const { components: implementationCandidates } = batchReceipt();
  assert.equal(implementationCandidates.length, 86);
  assert.equal(new Set(implementationCandidates.map((c) => c.id)).size, 86);
  const revisions = JSON.parse(
    readFileSync(new URL("../audit/specification-edits.json", import.meta.url), "utf8"),
  );
  for (const row of implementationCandidates) {
    const component = supported.find((c) => c.id === row.id);
    assert.equal(component.designApproval.acceptanceReceipt, "audit/mandatory-acceptance.json");
    assert(row.implementationReceipt);
    assert.equal(row.specificationSha256, component.specification.sha256);
    const bytes = readFileSync(new URL("../" + component.specification.path, import.meta.url));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), revisions[row.specificationSha256]);
  }
  const componentsById = new Map(
    implementationCandidates.map((component) => [component.id, component]),
  );
  for (const id of ["aspect-ratio", "box", "grid", "inline", "scroll-area", "spacer", "stack"]) {
    assert.equal(componentsById.get(id).implementationReceipt, "WAVE01-LAYOUT-20261223T220744Z");
  }
  assert.equal(
    componentsById.get("container").implementationReceipt,
    "WAVE01-LAYOUT-CONTAINER-TOKEN-CORRECTION-20261223T224138Z",
  );
});

test("Batch 01A and 01B accepted components retain exact specification receipts", () => {
  const registry = readRegistry();
  for (const id of ["button", "icon-button", "separator", "text"]) {
    const component = registry.components.find((row) => row.id === id);
    assert.equal(component.acceptance, "accepted");
    assert.equal(component.implementation, "implemented");
    assert.equal(component.designApproval.status, "approved");
    assert.equal(component.designApproval.specificationSha256, component.specification.sha256);
    assert(component.designApproval.acceptanceReceipt);
    const packageRoot = new URL("../", import.meta.url);
    const specification = readFileSync(new URL(component.specification.path, packageRoot));
    assert.equal(
      createHash("sha256").update(specification).digest("hex"),
      component.specification.sha256,
    );
    if (id === "text" || id === "separator") {
      assert.match(component.designApproval.decisionReceipt, /^OWNER-DESIGN-/);
      assert.match(component.designApproval.acceptanceReceipt, /^OWNER-ACCEPT-/);
      assert(
        readFileSync(new URL("audit/batch-01b/OWNER_DECISIONS.md", packageRoot)).byteLength > 0,
      );
      assert(
        readFileSync(new URL("../../docs/audits/suna-ui-v1/batch-01b/ACCEPTANCE.md", packageRoot))
          .byteLength > 0,
      );
    } else {
      assert(
        readFileSync(new URL(component.designApproval.decisionReceipt, packageRoot)).byteLength > 0,
      );
      assert(
        readFileSync(new URL(component.designApproval.acceptanceReceipt, packageRoot)).byteLength >
          0,
      );
    }
  }
  assert.deepEqual(componentCssClosure(registry, "separator"), ["src/styles/separator.css"]);
  assert.deepEqual(componentCssClosure(registry, "text"), ["src/styles/text.css"]);
});

test("graph edits require a chained manager owner receipt", () => {
  const registry = readRegistry();
  registry.components.find(({ id }) => id === "button-group").dependencies.push("toggle");
  assert.throws(() => validateRegistry(registry), /registered digest chain/);
});

test("shared CSS roots are included in the graph digest", () => {
  const registry = readRegistry();
  const original = graphDigest(registry);
  registry.sharedCssFiles.push("src/styles/extra.css");

  assert.notEqual(graphDigest(registry), original);
  assert.throws(() => validateRegistry(registry), /registered digest chain/);
});

test("capability external dependencies are included in the graph digest", () => {
  const registry = readRegistry();
  const original = graphDigest(registry);
  registry.primitives[0].externalDependencies.push("unapproved-package");

  assert.notEqual(graphDigest(registry), original);
  assert.throws(() => validateRegistry(registry), /registered digest chain/);
});

test("graph baseline requires an external authorization reference", () => {
  const registry = readRegistry();
  registry.graphApproval.baselineAuthorizationRef = "";

  assert.throws(() => validateRegistry(registry), /Missing graph baseline authorization reference/);
});

test("component dependency cycles and stale design hashes are rejected", () => {
  const registry = readRegistry();
  registry.components.find(({ id }) => id === "radio").dependencies.push("radio-group");
  assert.throws(() => validateRegistry(registry), /Component dependency cycle/);

  const stale = readRegistry();
  const buttonGroup = stale.components.find(({ id }) => id === "button-group");
  buttonGroup.specification.sha256 = "a".repeat(64);
  buttonGroup.designApproval = {
    status: "approved",
    specificationSha256: "b".repeat(64),
    decisionReceipt: "OWNER-DECISION-EXACT-HASH-001",
    acceptanceReceipt: null,
  };
  buttonGroup.specification.status = "registered";
  assert.throws(() => validateRegistry(stale), /Stale design approval hash/);
});

test("capability implementation and acceptance require separate receipts", () => {
  const registry = readRegistry();
  const portal = registry.primitives.find(({ id }) => id === "Portal");
  portal.contractStatus = "approved";
  portal.owner = "owner-Portal";
  portal.lifecycle.design = "approved";
  portal.receipts.design = "CAP-DESIGN-Portal";
  portal.lifecycle.implementation = "authorized";
  portal.receipts.implementation = null;
  assert.throws(() => validateRegistry(registry), /Capability has no implementation receipt/);
});

test("capability implementation and acceptance require an approved design contract", () => {
  const registry = readRegistry();
  const portal = registry.primitives.find(({ id }) => id === "Portal");
  portal.contractStatus = "proposal-pending-owner-review";
  portal.lifecycle = {
    design: "proposal-pending-owner-review",
    implementation: "implemented",
    acceptance: "accepted",
  };
  portal.receipts = {
    design: "CAP-DESIGN-Portal",
    implementation: "CAP-IMPLEMENTATION-Portal",
    acceptance: "CAP-ACCEPTANCE-Portal",
  };
  portal.owner = "owner-Portal";

  assert.throws(
    () => validateRegistry(registry),
    /Capability implementation requires approved design: Portal/,
  );
});

test("capability dependencies are validated as a private acyclic graph", () => {
  const registry = readRegistry();
  const portal = registry.primitives.find(({ id }) => id === "Portal");
  const presence = registry.primitives.find(({ id }) => id === "Presence");
  portal.dependsOn.push("Presence");
  presence.dependsOn.push("Portal");
  assert.throws(() => validateRegistry(registry), /Capability dependency cycle/);
});

test("accepted capabilities require accepted prerequisites", () => {
  const registry = readRegistry();
  const button = registry.components.find(({ id }) => id === "button");
  const portal = registry.primitives.find(({ id }) => id === "Portal");
  portal.contractStatus = "approved";
  portal.owner = "owner-Portal";
  portal.lifecycle = {
    design: "approved",
    implementation: "implemented",
    acceptance: "accepted",
  };
  portal.receipts = {
    design: "CAP-DESIGN-Portal",
    implementation: "CAP-IMPLEMENTATION-Portal",
    acceptance: "CAP-ACCEPTANCE-Portal",
  };
  const slot = registry.primitives.find(({ id }) => id === "Slot");
  slot.contractStatus = "approved";
  slot.owner = "owner-Slot";
  slot.lifecycle.design = "approved";
  slot.receipts.design = "CAP-DESIGN-Slot";
  slot.lifecycle.implementation = "implemented";
  slot.receipts.implementation = "CAP-IMPLEMENTATION-Slot";
  portal.dependsOn.push("Slot");
  button.primitives.push("Portal");
  rebaseGraphApproval(registry);

  assert.throws(
    () => validateRegistry(registry),
    /Accepted capability has unaccepted prerequisite: Portal -> Slot/,
  );
});

test("accepted component CSS includes dependency CSS in deterministic order", () => {
  const registry = readRegistry();
  assert.deepEqual(componentCssClosure(registry, "button"), [
    "src/styles/action.css",
    "src/styles/button.css",
  ]);
  assert.deepEqual(componentCssClosure(registry, "icon-button"), [
    "src/styles/action.css",
    "src/styles/icon-button.css",
  ]);
  assert.deepEqual(
    componentCssClosure(registry, "dialog"),
    registeredCssClosure(registry, "dialog"),
  );
  assert.throws(() => componentCssClosure(registry, "sheet"), /not accepted/);
});

test("accepted capability CSS closes dependencies before the consuming capability", () => {
  const registry = readRegistry();
  const button = registry.components.find(({ id }) => id === "button");
  button.primitives.push("Portal");
  for (const id of ["VisuallyHidden", "Portal"]) {
    const capability = registry.primitives.find((row) => row.id === id);
    capability.contractStatus = "approved";
    capability.owner = `owner-${id}`;
    capability.lifecycle = {
      design: "approved",
      implementation: "implemented",
      acceptance: "accepted",
    };
    capability.receipts = {
      design: `CAP-DESIGN-${id}`,
      implementation: `CAP-IMPLEMENTATION-${id}`,
      acceptance: `CAP-ACCEPTANCE-${id}`,
    };
    const fileName = id.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
    capability.cssFiles.push(`src/styles/${fileName}.css`);
  }
  registry.primitives.find(({ id }) => id === "Portal").dependsOn.push("VisuallyHidden");
  rebaseGraphApproval(registry);

  assert.deepEqual(componentCssClosure(registry, "button"), [
    "src/styles/action.css",
    "src/styles/button.css",
    "src/styles/visually-hidden.css",
    "src/styles/portal.css",
  ]);
});

test("capabilities remain absent from the public export map", () => {
  const registry = readRegistry();
  const supported = validateRegistry(registry);
  const metadata = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const paths = validateExports(metadata.exports, supported);
  assert(paths.every((path) => !path.includes("primitive") && !path.includes("internal")));
  assert.throws(
    () =>
      validateExports(
        { ...metadata.exports, "./portal": "./dist/primitives/portal.js" },
        supported,
      ),
    /Unauthorized or missing public exports/,
  );
});

function batchReceipt() {
  return JSON.parse(
    readFileSync(new URL("../audit/mandatory-acceptance.json", import.meta.url), "utf8"),
  );
}

function pendingRegistry() {
  const registry = readRegistry();
  for (const row of batchReceipt().components) {
    const component = registry.components.find((c) => c.id === row.id);
    component.acceptance = "pending";
    component.designApproval.acceptanceReceipt = null;
    component.implementationReceipt = row.implementationReceipt;
  }
  for (const capability of registry.primitives) {
    capability.lifecycle.acceptance = "not-accepted";
    capability.receipts.acceptance = null;
  }
  return registry;
}

test("pending implementation delivery receipts do not open package exports", () => {
  const registry = pendingRegistry();
  const supported = validateRegistry(registry);
  const metadata = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.throws(() => validateExports(metadata.exports, supported), /Unauthorized/);
  for (const { id } of batchReceipt().components) {
    delete metadata.exports["./" + id];
    delete metadata.exports["./" + id + ".css"];
  }
  const paths = validateExports(metadata.exports, supported);
  assert.equal(supported.length, 4);
  assert.equal(
    paths.some((path) => path.includes("button-group")),
    false,
  );
  assert.equal(
    paths.some((path) => path.includes("container")),
    false,
  );
  assert.throws(() => componentCssClosure(registry, "button-group"), /not accepted/);
});

test("readiness remains closed without exact design, foundation and ownership receipts", () => {
  const registry = pendingRegistry();
  assert.deepEqual(evaluateComponentReadiness(registry, "button").blockers, []);
  const result = evaluateComponentReadiness(registry, "field");
  assert.equal(result.state, "blocked");
  assert(result.blockers.some((blocker) => blocker.includes("infrastructure acceptance")));
  assert(result.blockers.some((blocker) => blocker.includes("dependency is not accepted")));
});

test("independent component becomes ready only after supplied gates pass", () => {
  const registry = pendingRegistry();
  const component = registry.components.find(({ id }) => id === "button-group");
  component.specification.sha256 = "a".repeat(64);
  component.specification.status = "registered";
  component.designApproval = {
    status: "approved",
    specificationSha256: component.specification.sha256,
    decisionReceipt: "OWNER-DECISION-0001",
    acceptanceReceipt: null,
  };
  const result = evaluateComponentReadiness(registry, "button-group", {
    infrastructureReceipt: {
      status: "accepted",
      receiptId: "INFRA-ACCEPTED-0001",
      sha256: "b".repeat(64),
    },
    ownerLease: {
      componentId: "button-group",
      taskId: "SUNA-01-ACTIONS",
      receiptId: "TASK-01-ACTIONS-0001",
      paths: [...component.sourceFiles, ...component.testFiles, ...component.cssFiles],
    },
  });
  assert.deepEqual(result, {
    componentId: "button-group",
    state: "implementation-ready",
    ready: true,
    blockers: [],
  });

  const overbroadLease = evaluateComponentReadiness(registry, "button-group", {
    infrastructureReceipt: {
      status: "accepted",
      receiptId: "INFRA-ACCEPTED-0001",
      sha256: "b".repeat(64),
    },
    ownerLease: {
      componentId: "button-group",
      taskId: "SUNA-01-ACTIONS",
      receiptId: "TASK-01-ACTIONS-0001",
      paths: [
        ...component.sourceFiles,
        ...component.testFiles,
        ...component.cssFiles,
        "src/dialog.tsx",
      ],
    },
  });
  assert.equal(overbroadLease.ready, false);
  assert(overbroadLease.blockers.some((blocker) => blocker.includes("exactly match")));
});

test("a foundation receipt gates only its consumer", () => {
  const registry = pendingRegistry();
  const component = registry.components.find(({ id }) => id === "payment-method");
  component.specification.sha256 = "c".repeat(64);
  component.specification.status = "registered";
  component.designApproval = {
    status: "approved",
    specificationSha256: component.specification.sha256,
    decisionReceipt: "OWNER-DECISION-EXACT-HASH-002",
    acceptanceReceipt: null,
  };
  const infrastructureReceipt = {
    status: "accepted",
    receiptId: "INFRA-ACCEPTED-0001",
    sha256: "d".repeat(64),
  };
  const ownerLease = {
    componentId: "payment-method",
    taskId: "SUNA-18-FINANCIAL",
    receiptId: "TASK-18-FINANCIAL-0001",
    paths: [...component.sourceFiles, ...component.testFiles, ...component.cssFiles],
  };
  const blocked = evaluateComponentReadiness(registry, "payment-method", {
    infrastructureReceipt,
    ownerLease,
  });
  assert.deepEqual(blocked.blockers, ["foundation acceptance receipt is missing: Icons"]);
  const ready = evaluateComponentReadiness(registry, "payment-method", {
    infrastructureReceipt,
    ownerLease,
    foundationReceipts: {
      Icons: { status: "accepted", receiptId: "FOUNDATION-ICONS-001", sha256: "e".repeat(64) },
    },
  });
  assert.equal(ready.ready, true);
});

test("capability receipts gate only direct component consumers", () => {
  const registry = pendingRegistry();
  const component = registry.components.find(({ id }) => id === "dialog");
  component.specification.sha256 = "f".repeat(64);
  component.specification.status = "registered";
  component.designApproval = {
    status: "approved",
    specificationSha256: component.specification.sha256,
    decisionReceipt: "OWNER-DECISION-EXACT-HASH-003",
    acceptanceReceipt: null,
  };
  const foundationsForDialog = {
    Themes: { status: "accepted", receiptId: "FOUNDATION-THEMES-001", sha256: "a".repeat(64) },
  };
  const context = {
    infrastructureReceipt: {
      status: "accepted",
      receiptId: "INFRA-ACCEPTED-0001",
      sha256: "b".repeat(64),
    },
    ownerLease: {
      componentId: "dialog",
      taskId: "SUNA-09-MODAL",
      receiptId: "TASK-09-MODAL-0001",
      paths: [...component.sourceFiles, ...component.testFiles, ...component.cssFiles],
    },
    foundationReceipts: foundationsForDialog,
  };
  const blocked = evaluateComponentReadiness(registry, "dialog", context);
  assert(
    blocked.blockers.some((blocker) =>
      blocker.startsWith("capability acceptance receipt is missing:"),
    ),
  );

  for (const capability of registry.primitives.filter(({ id }) =>
    component.primitives.includes(id),
  )) {
    capability.contractStatus = "approved";
    capability.owner = `owner-${capability.id}`;
    capability.lifecycle = {
      design: "approved",
      implementation: "implemented",
      acceptance: "accepted",
    };
    capability.receipts = {
      design: `CAP-DESIGN-${capability.id}`,
      implementation: `CAP-IMPLEMENTATION-${capability.id}`,
      acceptance: `CAP-ACCEPTANCE-${capability.id}`,
    };
  }
  assert.equal(evaluateComponentReadiness(registry, "dialog", context).ready, true);
});
