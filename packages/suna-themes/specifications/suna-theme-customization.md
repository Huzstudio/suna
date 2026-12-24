# Suna Theme Customization

Payhuz Design System · Themes 11/12 · v1.0 Draft

## 1. Foundation

Customization MUST preserve the canonical token source in `@payhuz/suna-tokens`. Themes consume generated token contracts; they MUST NOT duplicate base values or introduce a runtime token compiler. The following architecture is proposed, pending verification against the completed token package.

## 2. Scope

| Capability | Scope |
|---|---|
| Approved semantic CSS overrides, application and scoped themes | v1 |
| Build-time brand definitions, typography and radius overrides | v1 |
| Density modes, white-label management, remote configuration, account preferences, runtime editor | Future; no speculative runtime infrastructure |

Color mode (light/dark), preference (light/dark/system), brand, motion, contrast and document direction are independent dimensions. Density is a future independent dimension.

## 3. Override ownership and precedence

Canonical base mode → shared brand overrides → mode-specific brand overrides → application overrides → scoped overrides. Mandatory accessibility constraints apply throughout. Integrate with the existing `suna.overrides` cascade layer. Unlayered consumer CSS can override layered rules; this policy is not a browser security boundary.

| Category | Policy |
|---|---|
| Brand, background, surface, foreground | Allowlisted; validate contrast and interaction states |
| Typography, radius, shadows | Allowlisted; validate layout and readability |
| Spacing, sizing, borders, opacity, motion, chart colors | Controlled, with category-specific checks |
| Financial status, focus indicators, z-index | Protected; separate owner approval required |
| Breakpoints | Build-time only |

No arbitrary primitive replacement. The canonical package remains the owner of primitive and semantic definitions. A changed brand color requires checking associated on-brand, hover, active, link and focus roles. Missing overrides inherit the corresponding base-mode value, never an unrelated ancestor mode.

## 4. Proposed typed API

```ts
export interface CustomThemeDefinition {
  readonly id: string;
  readonly name: string;
  readonly overrides: {
    readonly shared?: ThemeOverrides;
    readonly light?: ThemeOverrides;
    readonly dark?: ThemeOverrides;
  };
}
```

`ThemeOverrides` MUST be derived from the approved canonical semantic token allowlist and preserve value types. `defineTheme()` is a typed definition/validation helper, not a runtime CSS compiler. Build-time validation remains authoritative. Example only:

```ts
import { defineTheme } from "@payhuz/suna-themes";
export const customTheme = defineTheme({
  id: "custom-brand",
  name: "Custom Brand",
  overrides: {
    shared: { "color.brand.primary": "#7C3AED" },
    light: { "color.brand.foreground": "#6D28D9" },
    dark: { "color.brand.foreground": "#A78BFA" },
  },
});
```

Paths and values are illustrative, not approved canonical tokens. No unrestricted inheritance chains or cycles.

## 5. CSS and DOM contract

Use independent `data-brand` and `data-theme` attributes; never encode brand and mode into a combined theme identifier. `data-theme` contains resolved light/dark only. `data-theme-preference` retains the user preference. `dir` is native document direction. `data-density` is reserved for future work; `data-theme-transition` remains temporary.

Illustrative generated CSS:

```css
@layer suna.overrides {
  :where([data-brand="custom-brand"]) {
    --suna-color-brand-primary: #7c3aed;
  }
  :where([data-brand="custom-brand"][data-theme="light"]) {
    --suna-color-brand-foreground: #6d28d9;
  }
  :where([data-brand="custom-brand"][data-theme="dark"]) {
    --suna-color-brand-foreground: #a78bfa;
  }
}
```

This selector example assumes both attributes are on the same scope. The generator/controller MUST establish effective brand and mode at each relevant nested scope, including inherited brand, explicit brand reset, CSS-only system fallback and portal targets. Test dark/light/dark nesting and cross-brand nesting. Do not rely on ancestor selectors that leak through nested boundaries. Preserve forced colors and reduced motion independently of override precedence. Avoid global resets, `!important` and unnecessary specificity.

## 6. Application configuration

| Application | Focus |
|---|---|
| payhuz.com | Marketing typography and surfaces |
| app.payhuz.com | Dashboard consistency and data presentation |
| auth.payhuz.com | Authentication layouts |
| docs.payhuz.com | Reading and code typography |
| suna.payhuz.com | Documentation and playground |
| status.payhuz.com | Status readability |
| Admin application | Operational interfaces |

All applications share the same canonical design system. Application overrides are reviewed configuration, not independent design systems.

## 7. Future white-label

Allow approved merchant logos, brand colors, typography, radius, surfaces and decorative appearance. Protect payment amounts, currencies, status meaning, security warnings, errors, legal disclosures and confirmation behavior. Theme identity is never authorization or tenant identity. Future remote configurations require server-side validation, tenant isolation and asset controls. Do not implement a management panel, tenant theme database or remote loader in v1.

## 8. Future density

Compact, comfortable and spacious may map to approved spacing and sizing roles. Preserve typography by default, minimum accessible targets, focus visibility and essential content. Do not use global zoom or transform scaling. No density runtime or persistence required in v1.

## 9. Validation

Reject unknown or protected token paths, invalid types/values, missing references, cycles, duplicate theme IDs, generated CSS collisions and unsupported font configurations. Validate the complete effective theme in both modes and supported scopes, including alpha compositing, interaction states, focus, chart distinctions and financial status readability. Required contrast failures block acceptance; unverified pairs must be reported as unverified. Do not silently change canonical values to pass tests. WCAG 2.2 AA is the target, not a certification claim.

## 10. Security

Allow only validated token paths and typed values. No arbitrary CSS, JavaScript, HTML, selectors or declarations from untrusted configuration. Reject CSS URL values unless explicitly supported by a separately reviewed asset policy. No external font URLs by default. Escape generated identifiers and serialized data; preserve CSP compatibility. Protected-token policy is enforced by validation, lint and review, not by CSS itself. Theme configuration cannot alter payment logic, security or authorization.

## 11. Persistence and SSR

Retain existing cookie/localStorage preference policy. Do not persist resolved mode, forced mode or scoped overrides. Brand is application configuration; custom definitions are build-time configuration. Future density persistence requires separate approval. Server, bootstrap and client must agree on effective brand and mode. Required brand CSS must be available before first paint. Static rendering and no-JS CSS system fallback must remain functional. No cross-request mutable state.

## 12. Proposed package organization

```text
src/
  customization/
    types.ts
    define-theme.ts
    validation.ts
    index.ts
  themes/
    payhuz/
  core/
  react/
  server/
  storage/
  styles/
scripts/
tests/
dist/
```

Use responsibility-based organization; avoid empty directories and gratuitous abstraction. Reconcile actual exports and existing consumers before implementation.

## 13. Performance

Deterministic build-time compilation; no runtime compiler, external theme requests, component remounts or required new runtime dependencies. Minimize CSS duplication and avoid loading unused brand assets. Keep JS exports tree-shakable and server-safe.

## 14. Acceptance criteria

- Canonical values remain unchanged; generated overrides are deterministic and typed.
- Both modes and independent brand selection work, including nested scopes and portals.
- Protected and invalid overrides fail validation; required contrast pairs pass or block acceptance.
- Forced colors, reduced motion, keyboard focus and financial state are preserved.
- SSR, static rendering, bootstrap, hydration and no-JS fallback remain compatible.
- Unit, integration and browser tests cover precedence, validation, scope isolation and existing consumers.
- No speculative white-label or density infrastructure is added.
- Record evidence and unresolved issues; do not claim implementation or compliance without tests.

## 15. Pending decisions

The proposed allowlist, exact token paths, public exports and effective-scope implementation require reconciliation with the completed `suna-tokens` contract and earlier specifications. Example colors are not approved palette changes. No code implementation or test execution is implied by this specification.
