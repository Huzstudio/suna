# Suna UI — Build & Distribution

**Payhuz Design System · UI 08/09 · v1.0 Draft**

Status: proposed specification, pending owner approval and repository verification. Existing approved package contracts take precedence. This document does not authorize implementation, publication or deployment.

## 1. Package Identity

| Property | Target |
|---|---|
| Package | `@payhuz/suna-ui` |
| Workspace | `packages/suna-ui` |
| Language | TypeScript |
| Framework | React |
| Format | ESM |
| Styling | Native CSS |
| Types | `.d.ts` |
| Distribution | npm-compatible |
| Versioning | SemVer |
| Output | `dist/` |
| Tree shaking, SSR, RSC compatibility | Required |
| Runtime CSS injection | None |

Public versus private registry publication requires a separate decision.

## 2. Distribution Architecture

```mermaid
graph TD
  Icons[suna-icons] --> UI[suna-ui source]
  Tokens[suna-tokens] --> UI
  Themes[suna-themes] --> UI
  UI --> Build[Build pipeline]
  Build --> JS[ESM modules]
  Build --> Types[Declarations]
  Build --> CSS[CSS assets]
  JS --> Pack[Package artifact]
  Types --> Pack
  CSS --> Pack
  Pack --> Consumer[Consumer applications]
```

Keep source, JavaScript, declarations and CSS distribution distinct.

## 3. Module Format Strategy

ESM is the primary format. CommonJS is outside v1; UMD and IIFE are unsupported. TypeScript source distribution is not the default. Minification and source maps require a documented build policy. CommonJS compatibility requires separate approval.

```json
{"name":"@payhuz/suna-ui","type":"module"}
```

## 4. Build Technology

Use TypeScript for checking and declaration generation, pnpm for package management, Turborepo for orchestration and Node.js for validation/generation. Evaluate the existing bundler before Rollup or tsup alternatives. PostCSS or Lightning CSS may be evaluated if necessary. Reuse pinned Suna Icons and Themes tooling where possible. No new dependency is authorized by this specification.

## 5. Source Directory Structure

```text
packages/suna-ui/
├── src/
│   ├── components/
│   │   ├── button/
│   │   ├── input/
│   │   └── dialog/
│   ├── primitives/
│   ├── hooks/
│   ├── utilities/
│   ├── providers/
│   ├── types/
│   ├── styles/
│   └── index.ts
├── tests/
├── fixtures/
├── scripts/
├── registry/
├── audit/
├── dist/
├── package.json
├── tsconfig.json
├── tsconfig.build.json
├── README.md
├── CHANGELOG.md
└── LICENSE
```

Proposed structure; align configuration with existing monorepo standards.

## 6. Distribution Directory Structure

```text
dist/
├── index.js
├── index.d.ts
├── styles.css
├── components/
│   ├── button/
│   │   ├── index.js
│   │   ├── index.d.ts
│   │   └── button.css
│   ├── input/
│   │   ├── index.js
│   │   ├── index.d.ts
│   │   └── input.css
│   └── dialog/
│       ├── index.js
│       ├── index.d.ts
│       └── dialog.css
├── internal/
│   ├── primitives/
│   ├── hooks/
│   └── utilities/
└── styles/
    ├── layers.css
    ├── base.css
    └── utilities.css
```

Internal modules may exist in artifacts but must not become public entry points.

## 7. Package Export Architecture

```tsx
import { Button, Input, Card } from '@payhuz/suna-ui';
import { Button } from '@payhuz/suna-ui/button';
import type { ButtonProps } from '@payhuz/suna-ui';
```

Examples are independent alternatives. Support root named exports, granular imports for public components and type-only imports without runtime cost.

## 8. Package Exports Contract

```json
{
  "exports": {
    ".": {"types":"./dist/index.d.ts","import":"./dist/index.js"},
    "./button": {"types":"./dist/components/button/index.d.ts","import":"./dist/components/button/index.js"},
    "./input": {"types":"./dist/components/input/index.d.ts","import":"./dist/components/input/index.js"},
    "./styles.css":"./dist/styles.css",
    "./button.css":"./dist/components/button/button.css",
    "./input.css":"./dist/components/input/input.css",
    "./package.json":"./package.json"
  }
}
```

Illustrative paths. Generate exports deterministically from the approved component registry; reject duplicate, missing and unauthorized entries.

## 9. Public API Boundaries

Public components, props, variant types and documented CSS are allowed. Only documented providers and hooks may be public. Internal primitives, hooks, utilities, fixtures and build scripts remain private. Unsupported deep imports include `@payhuz/suna-ui/dist/components/button` and `@payhuz/suna-ui/internal/primitives`.

## 10. Tree Shaking Architecture

Verify actual consumer production bundles for root and granular imports. Unrelated components and heavy dependencies must be absent. Type-only imports must add no runtime cost. Illustrative component JS budgets: Button 3 KiB, Input 3, Card 1, Dialog 12, Select 12, DataTable 25, DatePicker 25, Badge 1, Tooltip 6. These are proposed budgets, not measured sizes or additive bundle predictions. Measure shared and incremental costs separately.

## 11. Side Effects Policy

```json
{"sideEffects":["**/*.css"]}
```

Proposed metadata, valid only after auditing non-CSS modules. Preserve CSS side effects; prohibit import-time browser API access, global listeners, mutable global initialization, automatic provider registration, runtime stylesheet injection and automatic UI font loading.

## 12. CSS Distribution Strategy

```tsx
// Complete CSS
import '@payhuz/suna-ui/styles.css';
// Granular alternative
import '@payhuz/suna-ui/button.css';
import '@payhuz/suna-ui/input.css';
```

Prefer explicit CSS imports rather than automatic JS-triggered CSS loading. Complete CSS includes all public component styles. Granular CSS includes necessary component and composite dependencies. Verify shared styles, ordering and duplication; document the supported loading contract.

## 13. CSS Cascade Layers

```css
@layer suna.reset, suna.tokens, suna.themes, suna.base,
       suna.components, suna.utilities, suna.overrides;
```

Preserve the existing canonical Themes layer contract; the example is subject to verification. Granular imports must not disrupt ordering. Normal layered declarations increase in precedence in the declared order. UI owns its component styles, not duplicate tokens or theme resolution.

## 14. Dependency Architecture

Runtime requirements belong in dependencies; shared consumer runtimes in peerDependencies; tooling in devDependencies. Optional dependencies require justification; bundledDependencies are not the default. Verify exact internal package classification against existing manifests.

## 15. React Peer Dependencies

React, React DOM and JSX runtime entry points must remain external. Require zero duplicate React instances and invalid hook calls; verify StrictMode and peer compatibility. React 18/19 support and exact peer ranges depend on existing Themes contracts and actual tests. Do not claim untested versions.

## 16. Workspace Dependencies

```json
{"dependencies":{"@payhuz/suna-icons":"workspace:*","@payhuz/suna-tokens":"workspace:*","@payhuz/suna-themes":"workspace:*"}}
```

Illustrative only, not final dependency classification. Preserve the existing workspace protocol; verify packed manifests resolve to valid versions and install in isolated consumers using approved internal artifacts or registry access.

## 17. TypeScript Declaration Distribution

Each public entry point must have matching declarations. Preserve props, generics, refs, polymorphic inference and type-only exports. Resolve internal type references without source aliases or absolute local paths. Declaration maps are optional; accidental private API exposure is forbidden.

## 18. React Server Components

Candidate server-compatible components: Text, Heading, Badge, Separator, Stack, Container. Candidate client components: Dialog, Select, Combobox, Toast, Switch, DatePicker. Verify each boundary. Preserve required `'use client';` directives through compilation. Do not mark the entire root entry as client unnecessarily. Test compound exports and server-to-client boundaries.

## 19. Framework Compatibility

| Framework | Target |
|---|---|
| React + Vite | Required |
| Next.js App Router | Required |
| Next.js Pages Router | Verification required |
| React Router applications | Compatibility target |
| Astro + React | Optional verification |
| Remix / React Router framework | Optional verification |
| Custom React SSR | Required |
| Non-React frameworks | Out of scope |

No mandatory application-framework runtime dependency.

## 20. Consumer Integration

```tsx
import { Button, Card, Heading } from '@payhuz/suna-ui';
import '@payhuz/suna-ui/styles.css';
export function PaymentCard() {
  return <Card><Heading>Payments</Heading><Button>Create payment</Button></Card>;
}
```

Integrate ThemeProvider, canonical token CSS and fonts at the application entry using verified Suna Themes APIs. Do not implement another theme provider or font system in UI.

## 21. Build Pipeline

1. Validate source, types, lint and registry.
2. Resolve workspace dependency graph and reject cycles.
3. Compile ESM, externalizing dependencies and preserving client directives.
4. Generate declarations.
5. Process complete and granular CSS and layer order.
6. Generate and validate exports deterministically.
7. Validate artifacts and public/private boundaries.
8. Create npm-compatible package.
9. Verify isolated consumer installation, build and browser behavior.
10. Generate SHA-256 manifest, size report and audit evidence.

## 22. Monorepo Build Orchestration

Use the actual workspace dependency graph: Tokens upstream of Themes; Icons, Tokens and Themes upstream of UI; UI upstream of apps/suna and any separately authorized Dashboard integration. Turborepo cache keys must account for source, configuration, lockfile, relevant environment and upstream outputs. Do not modify existing orchestration without verification.

## 23. Package Scripts

| Script | Responsibility |
|---|---|
| dev | Watch/development build |
| build | Production artifacts |
| build:js | ESM compilation |
| build:types | Declarations |
| build:css | CSS generation |
| build:exports | Export generation/validation |
| clean | Package-local generated outputs only |
| lint | Static analysis |
| typecheck | Type validation |
| test | Unit tests |
| test:package | Isolated consumer |
| test:performance | Bundle verification |
| verify:exports | Export integrity |
| verify:dist | Distribution integrity |
| quality:check | Package quality gate |

Names are proposed. Cleanup must never remove other packages, worktrees or Docker resources.

## 24. Package Contents Policy

```json
{"files":["dist","README.md","CHANGELOG.md","LICENSE","NOTICE"]}
```

Include package.json and required license notices. Exclude tests, fixtures, coverage, audit, node_modules, local configuration and credentials. Inspect source maps for embedded source or machine paths; verify actual tarball contents against an allowlist.

## 25. Bundle Performance Budgets

| Complexity | JS gzip | CSS gzip |
|---|---:|---:|
| C1 Simple | 1 KiB | 1 KiB |
| C2 Standard | 3 KiB | 2 KiB |
| C3 Compound | 6 KiB | 4 KiB |
| C4 Complex | 12 KiB | 4 KiB |
| C5 Advanced | 25 KiB | 8 KiB |

Proposed thresholds from Testing & Quality. Measure raw/minified JS, gzip, Brotli, complete/granular CSS, packed/unpacked size, shared dependencies and incremental imports. Establish total package budget after representative builds and owner approval.

## 26. Deterministic Build

Require stable file, export and CSS ordering. Reject random identifiers, unauthorized timestamps, absolute machine paths and unpinned tooling. Compare two clean builds under identical source, lockfile, toolchain and environment using file counts, paths, sizes and SHA-256 hashes. Report artifact-content and tarball-byte determinism separately.

## 27. Package Integrity Verification

```bash
pnpm build
pnpm pack
```

Inspect tarball contents, install into an isolated consumer outside the monorepo, resolve approved dependencies, validate imports and declarations, compile TypeScript, build production consumer and run browser verification. No source aliases or accidental hoisted dependencies may mask failures.

## 28. Versioning Strategy

Use Semantic Versioning. Compatible new components and optional props are minor; compatible fixes are patch. Removed components, props or CSS exports, breaking defaults and breaking public CSS variable changes are major. Internal refactors and accessibility fixes are classified by actual compatibility impact. Assess visual changes against documented design contracts.

## 29. Prerelease Strategy

| Version example | Purpose | Proposed dist-tag |
|---|---|---|
| 1.0.0-alpha.1 | Foundation and early components | alpha |
| 1.0.0-beta.1 | Target scope and integration | beta |
| 1.0.0-rc.1 | Final acceptance | next |
| 1.0.0 | Stable release | latest |

Examples only. No publication is authorized.

## 30. Changelog & Release Notes

```markdown
# Changelog
## [1.0.0-alpha.1]
### Added
- Initial package foundation.
- Button and IconButton components.
- Public CSS entry points.
### Changed
### Fixed
### Deprecated
### Security
```

Document public API, new components, accessibility fixes, breaking changes, migration requirements and dependency changes. Evaluate Changesets only after inspecting existing release tooling. Example entries are not completed work.

## 31. Cross-package Compatibility

Verify Icons public exports, Tokens canonical names and values, Themes API/CSS adapter/font contracts, UI public components and styling, and apps/suna supported package combinations. Prefer independent package versioning; document and test compatible combinations rather than forcing identical versions.

## 32. Supply Chain & Security

Require lockfile integrity, frozen installs, dependency license and vulnerability review, secret scanning, content allowlist and artifact hashes. Prohibit unauthorized install scripts, runtime external requests and embedded credentials. SBOM is proposed; npm provenance is a release-stage evaluation. UI must not embed analytics, telemetry or tracking.

## 33. Publishing Architecture

Approved implementation → automated quality gates → independent source/artifact audit → explicitly authorized merge → real-platform and integrated release verification → explicit release authorization → approved registry/dist-tag publication → post-publication installation and integrity verification.

Merge does not authorize npm publish or production deployment. GitHub Actions and automated release workflows require separate approval.

## 34. Release Blockers

| Verification | Status at drafting |
|---|---|
| Genuine Safari | NOT RUN |
| Real assistive technology | NOT RUN |
| Native AMD64 | NOT RUN |
| Suna UI implementation | NOT STARTED |
| Integrated apps/suna acceptance | NOT STARTED |
| npm publication authorization | NOT GRANTED |
| Payhuz production release | NO-GO |

Preserve existing mandatory release blockers. Playwright WebKit is not genuine Safari; emulation is not native AMD64. Do not silently defer new blocking findings.

## 35. Build & Distribution Acceptance

- [ ] ESM output verified
- [ ] Public exports verified
- [ ] Granular imports verified
- [ ] Type declarations verified
- [ ] CSS exports verified
- [ ] CSS layer order preserved
- [ ] Composite CSS dependencies verified
- [ ] React externalization verified
- [ ] Peer dependencies verified
- [ ] Tree shaking verified
- [ ] RSC directives preserved
- [ ] SSR compatibility verified
- [ ] Approved performance budgets met
- [ ] Package contents verified
- [ ] Isolated consumer installation passed
- [ ] Consumer production build passed
- [ ] Deterministic build verified
- [ ] Dependency licenses reviewed
- [ ] Independent package audit passed
- [ ] Full repository quality gate passed

These are acceptance criteria, not completed test results. Preserve existing protected specifications, package contracts, Docker resources and worktrees. Final native ARM64 repository verification uses the existing `TURBO_CONCURRENCY=1 pnpm quality:check` contract.

## 36. Distribution Constraints

Prohibit bundled React, duplicate canonical tokens, duplicate theme implementation or font assets, unauthorized exports, broken declarations, runtime CSS injection, unresolved workspace dependencies, nondeterministic artifacts, unapproved dependency changes, unapproved npm publication, unauthorized GitHub Actions activation and unauthorized production deployment.

---

**Decision status:** Draft. ESM-only distribution, registry-generated exports, explicit complete/granular CSS, independent versioning and prerelease lifecycle are proposed. Bundler selection, React peer ranges, internal dependency classifications, exact paths and performance thresholds require repository verification and approval. No repository changes, builds, tests or publication were performed. Existing release NO-GO remains in effect.

**Next specification:** `suna-ui-figma-integration.md` (UI 09/09).
