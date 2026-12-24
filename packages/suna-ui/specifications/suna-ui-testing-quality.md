# Suna UI — Testing & Quality

**Payhuz Design System | UI 07/09 | v1.0 Draft**

Scope: `@payhuz/suna-ui`. This specification defines quality requirements for the proposed 90-component v1 inventory. All proposed tooling, paths and budgets require owner approval and repository verification. No implementation or release is authorized by this document.

## 1. Quality Foundation

Require isolated, deterministic tests, type safety, accessibility, visual regression, cross-browser compatibility, performance budgets, SSR compatibility, independent audit, regression prevention, reproducible builds and evidence-based acceptance. Working functionality alone does not establish production readiness.

## 2. Testing Architecture

Validation layers, from foundation to application: static analysis and type contracts; unit tests; integration tests; browser and visual tests; application E2E tests; manual device and assistive technology verification. Test observable contracts rather than implementation details or coverage alone.

## 3. Testing Technology Stack

| Tool | Responsibility |
|---|---|
| Vitest | Unit and integration tests |
| React Testing Library / User Event | Observable behavior and interactions |
| Playwright | Browser, E2E and screenshots |
| axe-core | Automated accessibility |
| TypeScript | Type contracts |
| ESLint / Prettier | Static analysis and formatting |
| V8 Coverage | Coverage measurement |
| Node.js | Package validation |
| pnpm / Turborepo | Workspace orchestration |

Reuse existing pinned versions. New dependencies require evaluation and approval.

## 4. Test Directory Architecture

Proposed structure:

```text
packages/suna-ui/
  src/{components,primitives,hooks,utilities}/
  tests/{unit,integration,browser,accessibility,visual,types,ssr,performance,package,fixtures}/
  scripts/
  audit/
  coverage/
  vitest.config.ts
  playwright.config.ts
  package.json
```

Finalize colocated versus centralized tests after repository inspection.

## 5. Unit Testing Standard

Verify default rendering, props, variants, sizes, applicable state transitions, events, disabled/loading behavior, refs, native attributes, edge cases and cleanup.

```tsx
it('prevents activation when disabled', async () => {
  const onClick = vi.fn();
  const user = userEvent.setup();
  render(<Button disabled onClick={onClick}>Continue</Button>);
  await user.click(screen.getByRole('button', { name: 'Continue' }));
  expect(onClick).not.toHaveBeenCalled();
});
```

## 6. Integration Testing

Verify canonical token binding, light/dark/system/scoped themes, icon semantics, native form submission/reset, compound context, nested overlays and focus, monetary precision and approved external form integrations. Representative compositions: Field/Label/Input/FormMessage; Dialog/Portal/FocusScope/Button; DataTable/Table/Checkbox/Pagination; CurrencyInput/Input/CurrencySelect/Amount.

## 7. Type Testing

Verify public props, finite variant and size unions, generic inference, refs, polymorphism, discriminated unions, invalid combinations, declarations and exports. Use `@ts-expect-error` for intentional negative tests, never to conceal production type failures.

```tsx
<Button variant="primary" />
// @ts-expect-error Invalid variant
<Button variant="unknown" />
// @ts-expect-error Invalid size
<Button size="huge" />
```

## 8. Browser Testing Matrix

| Platform | Browser | Scope |
|---|---|---|
| macOS ARM64 | Chromium, Firefox, Playwright WebKit | Automated |
| macOS ARM64 | Genuine Safari | Release verification |
| Windows AMD64 | Chromium/Edge, Firefox | Native verification |
| iOS | Safari | Mobile verification |
| Android | Chrome | Mobile verification |

Report each browser separately. Playwright WebKit is not genuine Safari.

## 9. Responsive Testing

Proposed viewports: 320×800, 390×844, 768×1024, 1280×800, 1440×900, 1920×1080. Test portrait/landscape, touch, long translations and canonical breakpoint boundaries. These viewports do not redefine breakpoint tokens.

## 10. Visual Regression Testing

Cover light/dark, variants, sizes, interactive states, errors, loading, responsive behavior, RTL and supported forced colors as applicable. Include default, hover, pressed, keyboard focus, disabled and loading for Button. Avoid unnecessary Cartesian combinations without omitting critical interactions. Use canonical tokens.

## 11. Visual Difference Policy

Baseline updates require review and approval. Unexplained differences fail. Use platform/browser-specific baselines, deterministic animation capture and measured tolerances. Do not automatically accept snapshots or conceal defects with excessive global tolerances. Masking must not obscure financial behavior under test.

## 12. Accessibility Testing

Apply the accessibility specification: zero unresolved axe violations, accessible names for all applicable controls, 100% critical keyboard behavior, visible focus, restoration, required contrast, valid ARIA, reduced motion, supported forced colors, real assistive technology, zoom and reflow under WCAG 2.2 AA. Automated checks alone do not establish compliance.

## 13. SSR & Hydration Testing

Verify server imports without browser globals, server rendering, zero hydration mismatches, stable IDs, applicable streaming SSR, RSC boundaries, StrictMode cleanup, theme changes without state/focus loss, Next.js App Router and Vite consumer fixtures. Preserve client directives in built artifacts.

## 14. State & Event Testing

Verify controlled parent authority, uncontrolled state, rapid interaction, disabled/loading activation, cancellation, unmount cleanup, nested context, form reset and theme state preservation. Cover races, stale closures, duplicate callbacks, listener leaks and timer cleanup.

## 15. Financial Component Testing

| Case | Example |
|---|---|
| Zero / negative | `0.00`, `-1250.50` |
| Large / high precision | `999999999999999.99`, `0.00000001` |
| Invalid | `NaN`, malformed strings |
| Currency | USD, EUR, TRY, RUB, JPY, KWD |
| Unknown currency | Documented fallback |
| Unknown status | Never imply success |
| Duplicate activation | UI prevention |
| Sensitive data | Masked display |

Avoid lossy Number conversion: `999999999999999.99` must not silently become `1000000000000000.00`. Verify documented rounding and locale contracts. UI tests do not replace backend financial correctness or idempotency.

## 16. Code Coverage Standards

| Metric | Minimum |
|---|---:|
| Statements | 95% |
| Lines | 95% |
| Branches | 90% |
| Functions | 95% |
| Critical branches | 100% |

Report package and component coverage separately. Package averages must not conceal weak components. Document any applicable exclusions and require approval.

## 17. Critical Branch Classification

Button disabled/loading activation; Input controlled/uncontrolled behavior; Dialog focus containment/restoration; Select keyboard selection; Checkbox checked/indeterminate; Toast dismissal/timer cleanup; Amount precision; PaymentStatus unknown status; DataTable selection/row identity; DatePicker invalid dates/ranges; theme hydration/state preservation; accessible names and keyboard interaction. Define component-specific critical branches in each specification.

## 18. Performance Budgets

Proposed initial gzip budgets, subject to measured validation and approval:

| Complexity | JS | CSS |
|---|---:|---:|
| C1 Simple | 1 KiB | 1 KiB |
| C2 Standard | 3 KiB | 2 KiB |
| C3 Compound | 6 KiB | 4 KiB |
| C4 Complex | 12 KiB | 4 KiB |
| C5 Advanced | 25 KiB | 8 KiB |

Measure shared dependency cost, incremental imports and total consumer bundles separately. Reconcile complexity-based CSS budgets with the Styling Architecture before approval.

## 19. Bundle Size Calculator

For component counts n1–n5, illustrative JS budget = n1 + 3n2 + 6n3 + 12n4 + 25n5 KiB; CSS = n1 + 2n2 + 4n3 + 4n4 + 8n5 KiB. Example counts 20/30/20/15/5 yield 535 KiB JS and 260 KiB CSS. These are sums of hypothetical limits, not actual bundle estimates; compression, sharing and tree shaking change real results.

## 20. Runtime Performance

Target zero external runtime requests, runtime CSS injection, duplicate React instances/fonts, theme-induced remounts/layout shifts, hydration errors, leaked listeners/timers and unexpected component layout shifts. Establish repeatable render, large dataset and interaction latency benchmarks before setting hardware-dependent thresholds.

## 21. Tree Shaking Verification

Measure single component, root and granular imports. Type-only imports must have no runtime cost. Unused components and unrelated heavy dependencies must be absent. Verify CSS separately, document full versus granular CSS behavior and detect duplicate dependencies.

## 22. Package Integrity Testing

Build, pack, install into isolated consumers, validate exports/types, build consumer production artifacts and run browser checks. Verify CSS exports, peer and internal dependency resolution, license files, no missing files, no unauthorized private source/test artifacts or secrets. Workspace source imports alone are insufficient.

## 23. Deterministic Build Verification

Perform two clean builds with identical source, lockfile, toolchain and environment. Compare file counts, paths, sizes, SHA-256 content hashes, CSS, declarations and exports. Reject unauthorized timestamps. Document platform-specific outputs and compare within equivalent environments.

## 24. Test Complexity Matrix

All C1–C5 require unit, type, browser, visual, accessibility, SSR, performance and independent audit. Integration and manual interaction are applicable for C1 and required for C2–C5. State stress and race tests are applicable for C2 and required for C3–C5; add them to C1 when behavior warrants. Complexity does not waive accessibility or SSR.

## 25. Test Reliability Policy

Avoid arbitrary sleeps; use controlled clocks and seeded random data. No external network dependency, shared mutable state, test-order dependency, silent skips or retries that hide failure. Unhandled rejections and unexpected console errors fail. Require cleanup. Record initial failures and retries; resolve flaky root causes.

## 26. Test Data & Fixtures

Use synthetic themes, forms, transactions, currencies, locales, accessibility cases, large datasets and consumer apps. Include success/pending/failure/unknown states; precision; EN/TR/RU/RTL; light/dark/system/scoped; form reset/disabled/invalid; empty/small/large tables; leap years, month boundaries and DST; nested modal/non-modal overlays. Never use real customer data, card numbers, API keys or production transactions.

## 27. Quality Pipeline

Static validation → unit/integration and coverage → browser → accessibility/visual → performance → package acceptance → full repository regression → independent audit.

Proposed scripts: `lint`, `typecheck`, `test`, `test:coverage`, `test:integration`, `test:browser`, `test:a11y`, `test:visual`, `test:types`, `test:ssr`, `test:performance`, `test:package`, `build`, `quality:check`. Finalize names against existing orchestration; do not replace root quality gates without verification.

## 28. Quality Gate Thresholds

Zero TypeScript errors, ESLint errors/warnings, formatting violations, failed tests, unapproved skips, unresolved accessibility violations, unapproved visual differences, approved budget violations, hydration mismatches, circular dependencies, unauthorized dependencies and blocking audit findings. Coverage must meet section 16. Full quality gate exit code must be zero. Performance budgets become mandatory once approved.

## 29. Independent Audit Standard

| Severity | Disposition |
|---|---|
| Critical | Block: security, financial correctness, severe functional loss |
| High | Block: fundamental contract or critical behavior violation |
| Medium | Remediate or explicit documented decision |
| Low | Documented assessment |
| Informational | Non-blocking improvement |

Independent auditors reverify source, requirements, tests and artifacts rather than trusting implementation reports. Add regression tests when closing findings.

## 30. Merge Acceptance vs Release Acceptance

Merge requires architecture contracts, automated tests, coverage, package integrity, approved performance budgets, full quality gate and independent audit. Release additionally requires genuine Safari, real assistive technology, native AMD64, application integration, release checklist and explicit authorization.

Existing mandatory release blockers remain NOT RUN: genuine Safari, real assistive technology session and native AMD64. Do not defer newly discovered functional/accessibility defects automatically. Suna Themes release and Payhuz production remain NO-GO.

## 31. Audit Evidence Architecture

Proposed `packages/suna-ui/audit/` records: requirements-status.md, component-acceptance.json, coverage.md, coverage-summary.json, browser-matrix.md, accessibility-evidence.md, visual-regression.md, performance.md, bundle-size.json, tree-shaking.md, ssr-hydration.md, package-integrity.md, deterministic-build.md, independent-acceptance.md, manual-verification.md, release-blockers.md.

Record commit SHA, toolchain, platform, command, exit code and result. Statuses: PASS, FAIL, NOT RUN, NOT APPLICABLE, UNSUPPORTED, BLOCKED. Never represent an unexecuted test as PASS.

## 32. Repository Regression Protection

Preserve Suna Icons API/integrity, canonical Tokens, Themes behavior/API, backend and Dashboard quality, protected specification SHA-256 hashes, approved lockfile scope, existing Docker resources and worktrees. GitHub Actions requires separate authorization. Capture current baseline before each phase. Final native ARM64 gate:

```bash
TURBO_CONCURRENCY=1 pnpm quality:check
```

## 33. Component Definition of Done

- [ ] Component specification approved
- [ ] Figma design verified
- [ ] Canonical token mapping verified
- [ ] TypeScript contracts passed
- [ ] Unit tests passed
- [ ] Integration tests passed or applicability documented
- [ ] Coverage thresholds met
- [ ] Critical branches covered
- [ ] Browser tests passed
- [ ] Visual regression passed
- [ ] Accessibility tests passed
- [ ] Keyboard behavior verified
- [ ] SSR and hydration verified
- [ ] Approved performance budgets met
- [ ] Tree shaking verified
- [ ] Package exports verified
- [ ] Documentation completed
- [ ] Independent audit passed
- [ ] Blocking findings resolved
- [ ] Acceptance registry updated

Record evidence and applicable exceptions; a checklist alone is not audit evidence.

## 34. Quality Constraints

Prohibit fabricated evidence, coverage manipulation, unapproved exclusions, silent skips, automatic baseline approval, mocking away critical behavior, unapproved threshold reductions, flaky tests accepted as stable, hidden accessibility failures, unauthorized dependencies, existing package regressions, unauthorized production deployment and unsupported compliance claims.

**Decision status:** Draft. Coverage thresholds follow the existing Themes approach. JS/CSS budgets, viewport matrix, test directories and script names are proposals requiring verification. No repository changes or tests have been performed. Existing release blockers remain mandatory.
