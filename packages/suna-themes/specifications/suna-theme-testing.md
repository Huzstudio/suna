# Suna Theme Testing & Quality

Payhuz Design System | Themes 12/12 | v1.0 Draft

## Purpose
Verify the preceding eleven theme specifications through reproducible evidence. Package readiness does not authorize Payhuz production deployment.

## Toolchain
Reuse existing monorepo tooling first: TypeScript, ESLint, Prettier, Vitest, React Testing Library, Playwright, axe-core, PostCSS and FontTools where appropriate. Lighthouse is an application diagnostic, not a standalone compliance gate. New tools require justification; test tools must not become runtime dependencies.

## Unit testing
Cover theme resolution (light, dark, system, forced, unavailable system), preference validation, state deduplication, observer cleanup, DOM attributes, cookie parsing and expiry, localStorage and memory fallback, storage precedence and reset, server resolution, bootstrap, transition cancellation, customization validation, semantic mappings and font manifest integrity. Forced themes override appearance without overwriting preference. System preference resolves to the actual system mode or light fallback.

Proposed coverage floors: statements 95%, branches 90%, functions 95%, lines 95%. Target 100% branch coverage for resolver, preference validation, storage precedence, server resolution and protected override validation. Exclude generated or type-only artifacts only with documented justification. Coverage does not replace behavioral assertions.

## Integration and E2E
Test Provider with CSS, storage, system observer, nested scopes, portals, controlled/uncontrolled state, forced themes, StrictMode, approved custom themes and reset. Verify cleanup on unmount. Exercise theme switching, reload, same-origin cross-tab updates, system changes and reset in real browsers. Check computed CSS, not merely attributes. Preserve form values, focus, scroll, open dialogs, table filters, pending requests and payment state; use controlled fixtures and mock services, never real payments.

## Visual regression
Cover light/dark palettes, typography, elevation, controls, statuses, focus, forced colors, nested scopes in both directions, custom brands, reduced motion and font fallback. Pin browser, OS, fonts, viewport, DPR and fixture data. Review screenshot changes; do not automatically accept baseline updates. Owner approval is required for visual design changes.

## Browser compatibility
Automate Chromium, Firefox and WebKit; verify real Chrome, Edge forced colors, Safari, iOS Safari and Android Chrome as required by the application support policy. WebKit automation is not a substitute for real Safari. Proposed viewports: 320x568, 390x844, 768x1024, 1280x800, 1440x900, 1920x1080; these are test fixtures, not canonical breakpoints.

## SSR and hydration
Verify explicit cookies, system light/dark, missing/invalid cookies, cookie/localStorage conflicts, disabled JavaScript, delayed scripts, strict CSP nonce/hash, blocked bootstrap, streaming SSR, static rendering and concurrent request isolation. Capture unexpected console and hydration errors. Observe first paint before hydration; a final screenshot alone is insufficient. Document fallback limitations when preferences cannot be resolved before paint.

## Accessibility
Target WCAG 2.2 AA: normal text 4.5:1, large text 3:1, applicable non-text contrast 3:1. Validate composited colors and actual semantic pairs without rounding up. Test keyboard navigation, visible and unobscured focus, screen readers, forced colors, reduced motion, 200% text resize, 320 CSS px equivalent reflow, text spacing and color-independent financial statuses. Use axe-core and manual review; zero unresolved applicable automated violations is required but does not prove compliance. Record exceptions and unverified criteria separately.

## Fonts
Verify source and generated SHA-256, licensing, redistribution and subsetting rights, WOFF2 metadata, axes, weight ranges, Latin/Turkish/Cyrillic glyphs, financial symbols, OpenType features, fallback behavior, packaged URLs, duplicate requests and absence of runtime CDN requests. Do not claim unsupported glyphs or features.

## Performance budgets (proposed)
| Metric | Target |
|---|---:|
| Bootstrap gzip | <= 2 KB |
| Core engine gzip | <= 5 KB |
| React adapter gzip | <= 8 KB |
| Core CSS gzip | <= 15 KB |
| Initial primary WOFF2 transfer | <= 100 KB |
| Initial code WOFF2 transfer | <= 80 KB |
| Critical font transfer | <= 180 KB |
| Standard theme transition | <= 200 ms |
| Maximum decorative transition | <= 300 ms |
| Font-related CLS | <= 0.01 |
| Theme-related layout shift | 0 |
| External runtime requests | 0 |
| Theme-switch component remounts | 0 |

Define KB consistently as 1000 bytes for reporting; record measurement tools, fixtures, browser and compression settings. Report peer dependencies separately. These are unmeasured targets, not established results. Budget changes require approval; preserve glyph coverage and accessibility.

## Package integrity
Verify ESM exports, declarations, universal root import, server-safe import, React peer dependencies, CSS and font subpaths, tree shaking, CSS side-effects metadata, license notices, declared dependencies and tarball contents. Test packaged output in an isolated consumer, not only source imports. Reconcile exact public names with approved API and canonical token exports.

## Security and reliability
Reject invalid persisted preferences, untrusted configuration values, script/CSS injection through configuration and protected overrides. Respect CSP, handle unavailable storage, isolate SSR requests, clean listeners and transitions, and avoid unhandled rejections. Theme configuration is not an authentication or authorization boundary. Preserve financial operations.

## Reproducibility
Run two clean builds with identical source, lockfile and toolchain. Compare file inventories and SHA-256 of CSS, JS, declarations, fonts and manifests. Verify AMD64 and ARM64 separately; document legitimate architecture-specific differences and unavailable environments. Do not claim cross-architecture verification without evidence.

## Commands
Proposed package scripts: lint, typecheck, test, test:coverage, test:integration, test:e2e, test:visual, test:a11y, build, verify. Invoke via `pnpm --filter @payhuz/suna-themes <script>` after reconciling existing scripts. Preserve the repository-wide `pnpm quality:check` gate. Do not bypass existing quality checks or modify unrelated packages without approval.

## Quality gates
1. Specification and dependency audit.
2. Static analysis and types.
3. Unit and integration tests.
4. SSR and browser tests.
5. Visual and accessibility validation.
6. Font and performance validation.
7. Package integrity and reproducibility.
8. Full monorepo quality check.
9. Owner review and approval.

Statuses: PASS (verified), FAIL (unsatisfied), BLOCKED (environment or prerequisite unavailable), NOT RUN (not executed), NOT APPLICABLE (documented justified exclusion). Required gates must pass; blocked and not-run are not passes. No silent retries to hide flaky tests, disabled tests, relaxed assertions or unauthorized baseline changes. Record failures and reruns.

## Evidence
Record commit SHA, environment and toolchain versions, exact commands and exit codes, test counts, coverage, browser versions, screenshots/diffs, accessibility findings, font validation, performance measurements, package checksums, known limitations and final decision. Preserve evidence according to repository conventions and update PROGRESS. Avoid exposing secrets or real payment data in fixtures and logs.

## Organization
Use responsibility-based test directories: tests/unit, integration, browser, visual, accessibility, fixtures and package, only as needed. Keep specifications, source, assets, licenses, scripts and generated dist separate. Follow repository organization rules; avoid empty folders and phase-based active directories.

## Definition of done
- [ ] All twelve specifications reviewed and conflicts resolved with owner approval.
- [ ] Canonical token compatibility verified.
- [ ] Public API implemented and documented.
- [ ] Unit and integration tests passed.
- [ ] Browser and SSR tests passed.
- [ ] Visual changes approved.
- [ ] Accessibility requirements verified.
- [ ] Font licensing and integrity verified.
- [ ] Performance budgets measured and satisfied or explicitly revised.
- [ ] Deterministic build verified.
- [ ] Package exports validated.
- [ ] Full monorepo quality check passed.
- [ ] Known limitations documented.
- [ ] Owner approval received.

## Open decisions
Coverage thresholds, new bundle budgets, exact test tooling, supported browser versions and final script names are proposals pending repository audit and owner approval. No implementation or tests have been performed by this specification. Do not merge, push, deploy or change production NO-GO status based on this document alone.
