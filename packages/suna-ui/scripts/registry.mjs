import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";

const categories = new Set([
  "Actions",
  "Form Controls",
  "Form Utilities",
  "Data Display",
  "Feedback",
  "Overlays",
  "Navigation",
  "Layout",
  "Typography",
  "Advanced",
  "Financial",
  "Data Visualization",
]);
const complex = new Set(["C1", "C2", "C3", "C4", "C5"]);
const rendering = new Set(["server-compatible candidate", "client interaction candidate"]);
const expectedPhases = [
  "Package Foundation",
  "Core Components",
  "Forms",
  "Data Display & Feedback",
  "Overlays & Navigation",
  "Advanced Components",
  "Financial Components",
  "Integration & Acceptance",
];
const foundations = new Set(["Icons", "Themes"]);
const sha256Pattern = /^[a-f0-9]{64}$/;

export function readRegistry() {
  return JSON.parse(readFileSync(new URL("../registry/components.json", import.meta.url), "utf8"));
}

export function stableJson(value) {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableJson(value[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

export function graphProjection({ components, primitives, sharedCssFiles }) {
  return {
    sharedCssFiles,
    components: components.map((component) => ({
      id: component.id,
      priority: component.priority,
      phase: component.phase,
      dependencies: component.dependencies,
      foundation: component.foundation,
      primitives: component.primitives,
      entry: component.entry,
      css: component.css,
      cssDependencies: component.cssDependencies,
      sourceFiles: component.sourceFiles,
      testFiles: component.testFiles,
      cssFiles: component.cssFiles,
    })),
    primitives: primitives.map((primitive) => ({
      id: primitive.id,
      dependsOn: primitive.dependsOn,
      externalDependencies: primitive.externalDependencies,
      sourceFiles: primitive.sourceFiles,
      testFiles: primitive.testFiles,
      cssFiles: primitive.cssFiles,
    })),
  };
}

export function graphDigest(registry) {
  return createHash("sha256")
    .update(stableJson(graphProjection(registry)))
    .digest("hex");
}

function assertUnique(values, message) {
  assert(Array.isArray(values), message);
  assert.equal(new Set(values).size, values.length, message);
  assert(
    values.every((value) => typeof value === "string" && value.length > 0),
    message,
  );
}

function assertRelativeFiles(files, message) {
  assertUnique(files, message);
  for (const file of files) {
    assert(
      !file.startsWith("/") &&
        !file.includes("\\") &&
        file.split("/").every((part) => part && part !== "." && part !== ".."),
      message,
    );
  }
}

function assertApprovalReceipt(receipt, message) {
  // This is a shape check. The manager resolves receipt authority in the external owner ledger.
  assert(typeof receipt === "string" && receipt.length > 0, message);
}

function validateGraphApproval(registry) {
  const approval = registry.graphApproval;
  assert(approval && sha256Pattern.test(approval.baselineSha256), "Missing graph baseline digest");
  assertApprovalReceipt(
    approval.baselineAuthorizationRef,
    "Missing graph baseline authorization reference",
  );
  assert(Array.isArray(approval.deltas), "Invalid graph approval deltas");
  let expected = approval.baselineSha256;
  const receiptIds = new Set();
  for (const delta of approval.deltas) {
    assert(delta && typeof delta === "object", "Invalid graph approval delta");
    assert(delta.previousSha256 === expected, "Broken graph approval receipt chain");
    assert(sha256Pattern.test(delta.sha256), "Invalid graph approval digest");
    assertApprovalReceipt(delta.receiptId, "Missing graph owner receipt");
    assertApprovalReceipt(delta.authorizationRef, "Missing graph owner authorization reference");
    assert(!receiptIds.has(delta.receiptId), "Duplicate graph owner receipt");
    receiptIds.add(delta.receiptId);
    expected = delta.sha256;
  }
  assert.equal(
    graphDigest(registry),
    expected,
    "Registry graph does not match its registered digest chain",
  );
}

export function validateRegistry({
  version,
  phases,
  sharedCssFiles,
  cssOrder,
  graphApproval,
  primitives,
  components,
} = {}) {
  const registry = { components, primitives, sharedCssFiles, graphApproval };
  assert.equal(version, 2, "Registry schema version");
  assert.deepEqual(phases, expectedPhases, "Invalid phase ordering");
  assertRelativeFiles(sharedCssFiles, "Invalid shared CSS file path");
  assert.deepEqual(
    cssOrder,
    {
      componentDependencies: "dependencies-first",
      cssDependencies: "dependencies-first",
      capabilities: "dependency-first",
      shared: "first",
    },
    "Invalid CSS closure order",
  );
  assert(Array.isArray(primitives), "Invalid private capability registry");
  assert(Array.isArray(components), "Invalid component registry");

  const capabilityById = new Map();
  const ownedFiles = new Map();
  for (const capability of primitives) {
    assert(
      /^[A-Z][A-Za-z0-9]*$/.test(capability.id) && !capabilityById.has(capability.id),
      `Invalid or duplicate capability id: ${capability.id}`,
    );
    assert.equal(capability.visibility, "private", `Public capability: ${capability.id}`);
    assert(
      capability.contractStatus === "proposal-pending-owner-review" ||
        capability.contractStatus === "approved",
      `Invalid capability contract status: ${capability.id}`,
    );
    assert(
      capability.owner === null || typeof capability.owner === "string",
      `Invalid capability owner: ${capability.id}`,
    );
    assertUnique(capability.dependsOn, `Duplicate capability dependency: ${capability.id}`);
    assertUnique(
      capability.externalDependencies,
      `Duplicate external dependency: ${capability.id}`,
    );
    assertRelativeFiles(
      capability.sourceFiles,
      `Invalid capability source ownership: ${capability.id}`,
    );
    assertRelativeFiles(
      capability.testFiles,
      `Invalid capability test ownership: ${capability.id}`,
    );
    assertRelativeFiles(capability.cssFiles, `Invalid capability CSS ownership: ${capability.id}`);
    assert(
      capability.lifecycle &&
        ["proposal-pending-owner-review", "approved"].includes(capability.lifecycle.design) &&
        ["not-authorized", "authorized", "implemented"].includes(
          capability.lifecycle.implementation,
        ) &&
        ["not-accepted", "accepted"].includes(capability.lifecycle.acceptance),
      `Invalid capability lifecycle: ${capability.id}`,
    );
    if (capability.contractStatus === "approved") {
      assert.equal(
        capability.lifecycle.design,
        "approved",
        `Approved capability contract has pending design: ${capability.id}`,
      );
    }
    assert(
      capability.receipts && typeof capability.receipts === "object",
      `Missing capability receipts: ${capability.id}`,
    );
    for (const field of ["sourceFiles", "testFiles", "cssFiles"]) {
      for (const file of capability[field]) {
        assert(!ownedFiles.has(file), `Shared implementation ownership: ${file}`);
        ownedFiles.set(file, capability.id);
      }
    }
    if (capability.lifecycle.design === "approved") {
      assert.equal(
        capability.contractStatus,
        "approved",
        `Approved capability design has a pending contract: ${capability.id}`,
      );
      assert(capability.owner, `Approved capability has no owner: ${capability.id}`);
      assertApprovalReceipt(
        capability.receipts.design,
        `Approved capability has no design receipt: ${capability.id}`,
      );
    }
    if (capability.lifecycle.implementation !== "not-authorized") {
      assert.equal(
        capability.lifecycle.design,
        "approved",
        `Capability implementation requires approved design: ${capability.id}`,
      );
      assert.equal(
        capability.contractStatus,
        "approved",
        `Capability implementation requires approved contract: ${capability.id}`,
      );
      assert(capability.owner, `Implemented capability has no owner: ${capability.id}`);
      assertApprovalReceipt(
        capability.receipts.design,
        `Implemented capability has no design receipt: ${capability.id}`,
      );
      assertApprovalReceipt(
        capability.receipts.implementation,
        `Capability has no implementation receipt: ${capability.id}`,
      );
    }
    if (capability.lifecycle.implementation !== "implemented") {
      assert.equal(
        capability.lifecycle.acceptance,
        "not-accepted",
        `Unimplemented capability accepted: ${capability.id}`,
      );
    }
    if (capability.lifecycle.acceptance === "accepted") {
      assert.equal(
        capability.lifecycle.implementation,
        "implemented",
        `Unimplemented capability accepted: ${capability.id}`,
      );
      assertApprovalReceipt(
        capability.receipts.acceptance,
        `Missing capability acceptance receipt: ${capability.id}`,
      );
    }
    capabilityById.set(capability.id, capability);
  }

  const componentById = new Map();
  const names = new Set();
  const documents = new Set();
  const publicPaths = new Set([".", "./styles.css"]);
  const counts = { P0: 0, P1: 0, P2: 0 };
  const relationships = { component: 0, foundation: 0, primitive: 0 };

  for (const component of components) {
    const {
      id,
      name,
      category,
      complexity,
      priority,
      phase,
      entry,
      css,
      implementation,
      acceptance,
      specification,
      designApproval,
      figma,
    } = component;
    assert(
      /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id) && !componentById.has(id),
      `Invalid or duplicate id: ${id}`,
    );
    assert(
      /^[A-Z][a-zA-Z0-9]*$/.test(name) && !names.has(name),
      `Invalid or duplicate name: ${name}`,
    );
    assert(categories.has(category), `Invalid category: ${id}`);
    assert(Object.hasOwn(counts, priority), `Invalid priority: ${id}`);
    assert(
      complex.has(complexity) && rendering.has(component.rendering) && component.clientBoundary,
      `Invalid complexity or rendering: ${id}`,
    );
    assert(
      entry === `./${id}` &&
        css === `./${id}.css` &&
        !publicPaths.has(entry) &&
        !publicPaths.has(css),
      `Conflicting export path: ${id}`,
    );
    assert(
      /^specifications\/components\/[a-z-]+\/[a-z0-9-]+\.md$/.test(specification.path) ||
        specification.path === "specifications/suna-ui-button.md" ||
        specification.path === "specifications/suna-ui-icon-button.md" ||
        specification.path === "specifications/suna-ui-separator.md" ||
        specification.path === "specifications/suna-ui-text.md",
      `Invalid specification path: ${id}`,
    );
    assert(!documents.has(specification.path), `Shared specification: ${id}`);
    documents.add(specification.path);
    for (const kind of ["dependencies", "primitives", "foundation"]) {
      assertUnique(component[kind], `Duplicate ${kind}: ${id}`);
    }
    assertUnique(component.cssDependencies, `Duplicate CSS dependency: ${id}`);
    assertRelativeFiles(component.sourceFiles, `Invalid component source ownership: ${id}`);
    assertRelativeFiles(component.testFiles, `Invalid component test ownership: ${id}`);
    assertRelativeFiles(component.cssFiles, `Invalid component CSS ownership: ${id}`);
    assert(component.cssFiles.length > 0, `Missing component CSS ownership: ${id}`);

    const accepted = acceptance === "accepted";
    const deferred = priority === "P2";
    const expectedStage = accepted ? "accepted" : deferred ? "deferred" : "pending";
    assert(
      designApproval &&
        (deferred
          ? designApproval.status === "deferred"
          : ["pending", "approved"].includes(designApproval.status) &&
            (!accepted || designApproval.status === "approved")),
      `Unexpected design approval lifecycle: ${id}`,
    );
    if (designApproval.status === "approved") {
      assert(
        sha256Pattern.test(specification.sha256),
        `Missing approved specification hash: ${id}`,
      );
      assert.equal(
        designApproval.specificationSha256,
        specification.sha256,
        `Stale design approval hash: ${id}`,
      );
      assertApprovalReceipt(
        designApproval.decisionReceipt,
        `Missing design decision receipt: ${id}`,
      );
      if (accepted) {
        assertApprovalReceipt(
          designApproval.acceptanceReceipt,
          `Missing component acceptance receipt: ${id}`,
        );
      } else {
        assert.equal(
          designApproval.acceptanceReceipt,
          null,
          `Unaccepted component has acceptance receipt: ${id}`,
        );
      }
    } else {
      assert.equal(specification.sha256, null, `Unapproved specification hash: ${id}`);
      assert.equal(designApproval.specificationSha256, null, `Unapproved design hash: ${id}`);
      assert.equal(designApproval.decisionReceipt, null, `Unapproved design receipt: ${id}`);
      assert.equal(designApproval.acceptanceReceipt, null, `Unapproved acceptance receipt: ${id}`);
    }
    assert(
      acceptance === (accepted ? "accepted" : expectedStage) &&
        specification.status ===
          (designApproval.status === "approved" ? "registered" : expectedStage) &&
        figma === (deferred ? "deferred" : "pending"),
      `Unexpected foundation-stage acceptance: ${id}`,
    );
    assert(
      accepted
        ? implementation === "implemented"
        : deferred
          ? implementation === "deferred"
          : ["planned", "implemented"].includes(implementation),
      `Unauthorized implementation status: ${id}`,
    );
    if (implementation === "implemented" && !accepted) {
      assertApprovalReceipt(
        component.implementationReceipt,
        `Implemented component has no delivery receipt: ${id}`,
      );
    } else {
      assert(component.implementationReceipt === null, `Unexpected implementation receipt: ${id}`);
    }
    assert(
      deferred ? phase === null : Number.isInteger(phase) && phase >= 2 && phase <= 7,
      `Invalid phase or mandatory P2: ${id}`,
    );
    assert(
      component.primitives.every((dependency) => capabilityById.has(dependency)),
      `Unknown primitive: ${id}`,
    );
    assert(
      component.foundation.every((dependency) => foundations.has(dependency)),
      `Unknown foundation: ${id}`,
    );

    const folder = category.toLowerCase().replaceAll(" ", "-");
    assert.equal(
      specification.path,
      ["button", "icon-button", "separator", "text"].includes(id)
        ? `specifications/suna-ui-${id}.md`
        : `specifications/components/${folder}/${id}.md`,
      `Wrong document owner: ${id}`,
    );
    for (const kind of ["sourceFiles", "testFiles", "cssFiles"]) {
      for (const file of component[kind]) {
        assert(!ownedFiles.has(file), `Shared implementation ownership: ${file}`);
        ownedFiles.set(file, id);
      }
    }

    componentById.set(id, component);
    names.add(name);
    publicPaths.add(entry);
    publicPaths.add(css);
    counts[priority] += 1;
    relationships.component += component.dependencies.length;
    relationships.foundation += component.foundation.length;
    relationships.primitive += component.primitives.length;
  }

  assert.deepEqual(
    counts,
    { P0: 49, P1: 41, P2: 10 },
    "Inventory totals differ from the approved baseline",
  );

  function validateDag(nodes, dependencies, label, validateReference) {
    const visited = new Set();
    const active = new Set();
    function visit(id) {
      if (visited.has(id)) return;
      assert(!active.has(id), `${label} dependency cycle: ${id}`);
      active.add(id);
      for (const dependencyId of dependencies(nodes.get(id))) {
        const dependency = nodes.get(dependencyId);
        assert(dependency, `Unknown ${label.toLowerCase()} dependency: ${id} -> ${dependencyId}`);
        if (validateReference) validateReference(nodes.get(id), dependency);
        visit(dependencyId);
      }
      active.delete(id);
      visited.add(id);
    }
    for (const id of nodes.keys()) visit(id);
  }

  validateDag(
    componentById,
    (component) => component.dependencies,
    "Component",
    (component, dependency) => {
      assert(
        component.phase === null ||
          (dependency.phase !== null && dependency.phase <= component.phase),
        `Dependency follows dependent or is deferred: ${component.id} -> ${dependency.id}`,
      );
      if (component.acceptance === "accepted") {
        assert.equal(
          dependency.acceptance,
          "accepted",
          `Accepted component has unaccepted dependency: ${component.id} -> ${dependency.id}`,
        );
      }
    },
  );
  validateDag(componentById, (component) => component.cssDependencies, "CSS");
  validateDag(capabilityById, (capability) => capability.dependsOn, "Capability");

  for (const capability of primitives) {
    for (const dependencyId of capability.dependsOn) {
      const dependency = capabilityById.get(dependencyId);
      if (capability.lifecycle.implementation === "implemented") {
        assert.equal(
          dependency.lifecycle.implementation,
          "implemented",
          `Implemented capability has unimplemented prerequisite: ${capability.id} -> ${dependencyId}`,
        );
      }
      if (capability.lifecycle.acceptance === "accepted") {
        assert.equal(
          dependency.lifecycle.acceptance,
          "accepted",
          `Accepted capability has unaccepted prerequisite: ${capability.id} -> ${dependencyId}`,
        );
      }
    }
  }

  for (const component of components) {
    for (const dependencyId of component.cssDependencies) {
      const dependency = componentById.get(dependencyId);
      assert(dependency, `Unknown CSS dependency: ${component.id} -> ${dependencyId}`);
      if (component.acceptance === "accepted") {
        assert.equal(
          dependency.acceptance,
          "accepted",
          `Accepted component has unaccepted CSS dependency: ${component.id} -> ${dependencyId}`,
        );
      }
    }
    for (const capabilityId of component.primitives) {
      const capability = capabilityById.get(capabilityId);
      if (component.acceptance === "accepted") {
        assert.equal(
          capability.lifecycle.acceptance,
          "accepted",
          `Accepted component has unaccepted capability: ${component.id} -> ${capabilityId}`,
        );
      }
    }
  }
  validateGraphApproval(registry);
  return components.filter(({ acceptance }) => acceptance === "accepted");
}

function resolveCssClosure(registry, componentId) {
  const byId = new Map(registry.components.map((component) => [component.id, component]));
  const capabilities = new Map(
    registry.primitives.map((capability) => [capability.id, capability]),
  );
  assert(byId.has(componentId), `Unknown component: ${componentId}`);

  const orderedComponents = [];
  const visitedComponents = new Set();
  const visitComponent = (id) => {
    if (visitedComponents.has(id)) return;
    const component = byId.get(id);
    assert(component, `Unknown component: ${id}`);
    component.cssDependencies.forEach(visitComponent);
    visitedComponents.add(id);
    orderedComponents.push(component);
  };
  visitComponent(componentId);

  const orderedCapabilities = [];
  const visitedCapabilities = new Set();
  const visitCapability = (id) => {
    if (visitedCapabilities.has(id)) return;
    const capability = capabilities.get(id);
    assert(capability, `Unknown capability: ${id}`);
    capability.dependsOn.forEach(visitCapability);
    visitedCapabilities.add(id);
    if (capability.lifecycle.acceptance === "accepted") orderedCapabilities.push(capability);
  };
  for (const component of orderedComponents) component.primitives.forEach(visitCapability);

  const ownedCssFiles = [
    ...orderedComponents.flatMap(({ cssFiles }) => cssFiles),
    ...orderedCapabilities.flatMap(({ cssFiles }) => cssFiles),
  ];
  const selectorsFor = (path) => {
    const url = new URL(`../${path}`, import.meta.url);
    if (!existsSync(url)) return new Set();
    const source = readFileSync(url, "utf8");
    return new Set(
      [...source.matchAll(/data-suna-component\s*=\s*["']([^"']+)["']/g)].map(
        ([, selector]) => selector,
      ),
    );
  };
  const ownedSelectors = new Set(ownedCssFiles.flatMap((path) => [...selectorsFor(path)]));
  const applicableSharedCssFiles = registry.sharedCssFiles.filter((path) =>
    [...selectorsFor(path)].some((selector) => ownedSelectors.has(selector)),
  );

  return [...applicableSharedCssFiles, ...ownedCssFiles].filter(
    (path, index, paths) => paths.indexOf(path) === index,
  );
}

export function registeredCssClosure(registry, componentId) {
  validateRegistry(registry);
  return resolveCssClosure(registry, componentId);
}

export function componentCssClosure(registry, componentId) {
  const supported = validateRegistry(registry);
  assert(
    supported.some((component) => component.id === componentId),
    `Component is not accepted: ${componentId}`,
  );
  return resolveCssClosure(registry, componentId);
}

export function registrySummary(registry) {
  validateRegistry(registry);
  const counts = { P0: 0, P1: 0, P2: 0 };
  const edges = { component: 0, foundation: 0, primitive: 0, capability: 0 };
  for (const component of registry.components) {
    counts[component.priority] += 1;
    edges.component += component.dependencies.length;
    edges.foundation += component.foundation.length;
    edges.primitive += component.primitives.length;
  }
  edges.capability = registry.primitives.reduce(
    (total, capability) => total + capability.dependsOn.length,
    0,
  );
  return {
    componentCount: registry.components.length,
    capabilityCount: registry.primitives.length,
    counts,
    edges,
  };
}

export function evaluateComponentReadiness(
  registry,
  componentId,
  { infrastructureReceipt, ownerLease, foundationReceipts = {} } = {},
) {
  validateRegistry(registry);
  const component = registry.components.find(({ id }) => id === componentId);
  assert(component, `Unknown component: ${componentId}`);
  if (component.acceptance === "accepted") {
    return { componentId, state: "accepted", ready: true, blockers: [] };
  }

  const blockers = [];
  const acceptedReceipt = (value) =>
    value &&
    value.status === "accepted" &&
    typeof value.receiptId === "string" &&
    sha256Pattern.test(value.sha256);
  if (component.priority === "P2") blockers.push("component is deferred by the approved inventory");
  if (!acceptedReceipt(infrastructureReceipt)) {
    blockers.push("infrastructure acceptance receipt is missing or stale");
  }
  if (
    !ownerLease ||
    ownerLease.componentId !== componentId ||
    typeof ownerLease.taskId !== "string" ||
    ownerLease.taskId.length === 0 ||
    typeof ownerLease.receiptId !== "string" ||
    ownerLease.receiptId.length === 0 ||
    !Array.isArray(ownerLease.paths) ||
    new Set(ownerLease.paths).size !== ownerLease.paths.length ||
    ownerLease.paths.length !==
      component.sourceFiles.length + component.testFiles.length + component.cssFiles.length ||
    [...component.sourceFiles, ...component.testFiles, ...component.cssFiles].some(
      (path) => !ownerLease.paths.includes(path),
    )
  ) {
    blockers.push(
      "exclusive component ownership lease does not exactly match the registered paths",
    );
  }
  if (
    component.designApproval.status !== "approved" ||
    !sha256Pattern.test(component.specification.sha256 ?? "") ||
    component.designApproval.specificationSha256 !== component.specification.sha256 ||
    !component.designApproval.decisionReceipt
  ) {
    blockers.push("exact specification hash lacks an owner visual decision receipt");
  }
  for (const dependencyId of component.dependencies) {
    if (registry.components.find(({ id }) => id === dependencyId)?.acceptance !== "accepted") {
      blockers.push(`component dependency is not accepted: ${dependencyId}`);
    }
  }
  for (const foundation of component.foundation) {
    if (!acceptedReceipt(foundationReceipts[foundation])) {
      blockers.push(`foundation acceptance receipt is missing: ${foundation}`);
    }
  }
  const capabilities = new Map(
    registry.primitives.map((capability) => [capability.id, capability]),
  );
  for (const capabilityId of component.primitives) {
    const capability = capabilities.get(capabilityId);
    if (capability?.lifecycle.acceptance !== "accepted" || !capability.receipts.acceptance) {
      blockers.push(`capability acceptance receipt is missing: ${capabilityId}`);
    }
  }
  return {
    componentId,
    state: blockers.length ? "blocked" : "implementation-ready",
    ready: blockers.length === 0,
    blockers,
  };
}
