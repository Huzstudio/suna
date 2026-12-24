# Suna UI — Foundation

Payhuz Design System · UI 01/09 · v1.0 Draft

## 1. Package identity

| Property | Standard |
|---|---|
| Package | `@payhuz/suna-ui` |
| Directory | `packages/suna-ui` |
| Target version | 1.0.0 |
| Language / module | TypeScript / ESM |
| Framework | React |
| Styling | Native CSS |
| Architecture | Composable components |
| Design source | Figma |
| Token source | Suna Tokens |
| Theme source | Suna Themes |
| Icon source | Suna Icons |
| Accessibility | WCAG 2.2 AA target |
| Rendering | CSR, SSR, SSG, RSC compatibility |
| Distribution | Tree-shakable package |

Suna UI is a reusable React component library for the entire Payhuz ecosystem, not a Dashboard-specific collection. Its visual direction emphasizes simplicity, consistency and Suna's own identity.

## 2. System architecture

```mermaid
graph TD
  T[Suna Tokens] --> H[Suna Themes]
  T --> U[Suna UI]
  H --> U
  I[Suna Icons] --> U
  U --> D[Dashboard]
  U --> P[Suna Playground]
  U --> A[Future applications]
```

| Package | Responsibility |
|---|---|
| Suna Tokens | Canonical design values |
| Suna Themes | Theme resolution, CSS variables, fonts |
| Suna Icons | SVG icons |
| Suna UI | Components, primitives, hooks and interaction behavior |
| Suna Playground | Documentation and interactive examples |
| Payhuz applications | Business logic and application workflows |

UI MUST NOT introduce a second palette, typography system or theme engine. Consume semantic and component token contracts.

## 3. Core design principles

- Token-driven and theme-aware: light, dark, system and scoped themes.
- Accessible-first and composition-first.
- CSS-first visual behavior; strict TypeScript contracts.
- Minimal JavaScript and dependencies; predictable APIs.
- No direct Next.js dependency.
- Financial-grade presentation without misleading transaction states.

## 4. Technology stack

| Technology | Proposed decision |
|---|---|
| React, TypeScript | Required |
| Native CSS, custom properties, cascade layers, logical properties | Required |
| Tailwind CSS, CSS-in-JS, Styled Components, Emotion | Not used internally |
| Framer Motion | Not used |
| Radix UI, Floating UI | Evaluate per requirement |
| shadcn/ui | Not a dependency |
| Material UI | Not used |

Own the component architecture; evaluate proven headless libraries for complex accessible behavior such as dialogs, popovers and comboboxes. New runtime dependencies require justification and approval.

## 5. Package structure

```text
packages/suna-ui/
  src/
    components/
    primitives/
    hooks/
    utilities/
    providers/
    types/
    styles/
    index.ts
  tests/
    unit/
    browser/
    accessibility/
    visual/
  fixtures/
  scripts/
  audit/
  dist/
  package.json
  tsconfig.json
  README.md
  CHANGELOG.md
```

## 6. Component anatomy

```text
components/button/
  button.tsx
  button.types.ts
  button.css
  button.test.tsx
  button.browser.test.tsx
  index.ts
```

| File | Responsibility |
|---|---|
| `button.tsx` | React implementation |
| `button.types.ts` | Public TypeScript contract |
| `button.css` | Component styles |
| `button.test.tsx` | Unit and behavior tests |
| `button.browser.test.tsx` | Browser verification |
| `index.ts` | Public exports |

Avoid unnecessary files and abstractions for simple components. Test placement must be consistent with the final architecture specification.

## 7. CSS architecture

Preserve the existing Suna Themes cascade layer contract:

```css
@layer suna.reset, suna.tokens, suna.themes, suna.base,
       suna.components, suna.utilities, suna.overrides;
```

UI primarily owns `suna.components`. Use semantic tokens and existing component tokens. Do not hardcode design colors, spacing, radius, shadows or motion. Technical CSS values such as `display: flex`, `position: relative` and zero are not subject to token requirements. Avoid global pollution, runtime stylesheet injection and undocumented `!important` declarations. Use logical properties where appropriate.

## 8. Visual foundation

| Property | Existing design direction |
|---|---|
| Brand | #2563EB |
| Surface radius | 16 px |
| Spacing base | 4 px |
| Default control height | 40 px |
| Recommended touch target | 44 px |
| Default border | 1 px |
| Default transition | 200 ms |
| Sans font | Google Sans Flex |
| Mono font | Google Sans Code |
| Customizable font weights | 100–900 |
| Appearance | Minimalist |
| Elevation | Border-first; shadow when necessary |

These are reference values, not new canonical definitions. Exact component values MUST come from verified token mappings. Visual examples are illustrative, not approved component designs or contrast evidence.

## 9. React standards

| Feature | Requirement |
|---|---|
| Functional components | Required |
| Class components | Not used |
| StrictMode | Supported |
| Controlled components | Supported where applicable |
| Uncontrolled components | Supported where applicable |
| Ref support | Required where DOM access is needed |
| Compound components and composition | Supported |
| Native HTML attributes | Preserved where applicable |
| RSC | Supported for compatible static components |
| Client boundaries | Minimal |
| Global state dependency | None |
| Next.js dependency | None |

Verify the React peer version range against the existing monorepo before final approval.

## 10. Rendering and hydration

Support CSR, SSR, SSG, streaming SSR, Suspense, Next.js App Router and Vite React. Verify Pages Router compatibility. Support RSC for compatible static components. Preserve client directives on interactive entry points without marking the entire library as client-only. Avoid random hydration IDs, unguarded browser APIs during render and theme-driven remounts.

## 11. Accessibility foundation

Target WCAG 2.2 AA and applicable WAI-ARIA APG patterns. Require keyboard navigation, screen reader support, visible keyboard focus, focus management and restoration for relevant overlays, reduced motion, forced colors where supported, RTL, color-independent feedback, and zoom/reflow verification at 200% and 400%. Mouse and keyboard focus appearance may differ, but visible keyboard focus MUST NOT be removed. Automated checks alone do not establish compliance.

## 12. Internationalization

Support English, Turkish and Russian, including existing system font fallback behavior for Cyrillic and missing currency glyphs. Support RTL architecture, locale-aware numbers and dates using `Intl.NumberFormat` and `Intl.DateTimeFormat`. User-facing strings must be configurable or localizable. No mandatory translation library dependency.

## 13. Dependency policy

| Category | Dependencies |
|---|---|
| Internal contracts | `@payhuz/suna-tokens`, `@payhuz/suna-themes`, `@payhuz/suna-icons` |
| Peer dependencies | `react`, `react-dom` |
| Development tooling | TypeScript, Vitest, Playwright, ESLint, Prettier, Testing Library, axe-core |

Finalize internal dependency versus peer dependency classification in the build specification to preserve a single theme/token contract. Reuse pinned monorepo tooling. Evaluate performance, security, accessibility and maintenance before adding runtime dependencies.

## 14. Financial application boundaries

| UI may | UI must not |
|---|---|
| Display amounts | Execute payments |
| Display transaction status | Decide transaction status |
| Collect form data | Authorize financial operations |
| Present confirmations | Replace authorization checks |
| Display loading | Assume success |
| Format currencies | Calculate exchange rates |
| Display errors | Modify financial records |

Preserve exact backend-supplied financial values; avoid lossy floating-point conversions. No API client, authentication service, payment service, database connection, telemetry service or external service runtime in Suna UI.

## 15. Performance foundation

| Metric | Proposed target |
|---|---|
| External runtime requests initiated by library | 0 |
| Runtime CSS injection | 0 |
| Duplicate React instances | 0 |
| Duplicate font assets | 0 |
| Theme-driven remounts | 0 |
| Import-time browser side effects | 0 |
| Tree shaking and granular imports | Required |
| Deterministic build | Required |
| Bundle budgets | Per component complexity |
| Unnecessary re-renders | Minimize and measure |

Define separate measurable JavaScript and CSS budgets for simple and complex components in the testing and distribution specifications.

## 16. Quality foundation

| Metric | Proposed minimum |
|---|---:|
| Statements | 95% |
| Lines | 95% |
| Branches | 90% |
| Functions | 95% |
| Critical branches | 100% |
| Lint warnings | 0 |

Require unit, integration, browser, visual regression, accessibility, SSR/hydration, type contract and isolated package consumer tests. Native ARM64 verification and repository quality gate exit code 0 are required. Real Safari, actual assistive technology sessions and native AMD64 verification are mandatory before release. Playwright WebKit is not real Safari evidence. Preserve all outstanding Suna Themes release blockers; merge readiness does not imply release or production readiness.

## 17. Versioning and governance

Use Semantic Versioning: major for breaking changes, minor for backward-compatible additions, patch for compatible fixes. Document public APIs, keep internal APIs outside public exports, maintain a changelog and document deprecation/migration procedures. Require independent audit before merge and separate production authorization.

## 18. Definition of done

- [ ] Figma design completed.
- [ ] Component specification approved.
- [ ] Canonical token mappings verified.
- [ ] Light and dark modes verified.
- [ ] Responsive and RTL behavior verified.
- [ ] Keyboard and focus behavior verified.
- [ ] TypeScript public API verified.
- [ ] Unit and browser tests pass.
- [ ] Accessibility checks pass.
- [ ] Visual regression tests pass.
- [ ] SSR and hydration verified.
- [ ] Performance budgets met.
- [ ] Documentation completed.
- [ ] Independent audit completed.

## 19. Decision status

This is a draft, not implementation authorization. Native CSS, headless dependency policy, directory structure and React peer version range remain subject to owner approval and repository verification. Existing token/theme/icon contracts take precedence over illustrative values. No repository changes, merge, publication or deployment are authorized by this document. Suna Themes release readiness and Payhuz production readiness remain NO-GO until their respective mandatory gates are satisfied.

Next specification: `suna-ui-component-architecture.md` — variants, sizes, states, slots, compound components, polymorphism and shared component architecture.
