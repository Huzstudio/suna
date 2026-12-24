# Suna Theme CSS Architecture

**Payhuz Design System — Themes 04/12 — v1.0 Draft**

## 1. Foundation

The theme package MUST consume canonical generated outputs from `@payhuz/suna-tokens`. It MUST NOT maintain a second canonical mapping or duplicate raw design values. CSS must work without React, runtime compilation, stylesheet injection or external CDN access. Theme changes must not require a page reload or component remount.

## 2. Cascade layers

```css
@layer suna.reset, suna.tokens, suna.themes, suna.base,
       suna.components, suna.utilities, suna.overrides;
```

| Layer | Owner |
|---|---|
| suna.reset | Suna UI, opt-in |
| suna.tokens | Suna Tokens |
| suna.themes | Suna Themes |
| suna.base | Suna UI |
| suna.components | Suna UI |
| suna.utilities | Suna UI |
| suna.overrides | Consumer applications |

Declare the order before any layer content. Normal unlayered declarations outrank normal layered declarations; important declarations reverse layer precedence. Avoid `!important`. Do not wrap existing layered token CSS in a different layer accidentally. Theme imports must not impose a global reset.

## 3. Custom properties

Use the `--suna-` namespace. Public names and types must match the generated token contract. Examples (not normative names):

| Category | Example |
|---|---|
| Color | --suna-color-surface |
| Typography | --suna-font-family-sans |
| Spacing | --suna-spacing-4 |
| Radius | --suna-radius-xl |
| Shadow | --suna-shadow-sm |
| Border | --suna-border-width-default |
| Motion | --suna-motion-duration-fast |
| Sizing | --suna-size-control-md |
| Z-index | --suna-z-index-dialog |
| Opacity | --suna-opacity-disabled |

Do not rename existing public properties or introduce unapproved raw values. Preserve legacy compatibility.

## 4. Theme selectors and fallback

```css
@layer suna.themes {
  :where(:root) { color-scheme: light; }
  :where([data-theme="light"]) { color-scheme: light; }
  :where([data-theme="dark"]) { color-scheme: dark; }
  @media (prefers-color-scheme: dark) {
    :where(:root:not([data-theme])) { color-scheme: dark; }
  }
}
```

This is a selector skeleton, not complete theme CSS. The generated output MUST include complete light mappings at the default root and explicit light scopes, and complete dark mappings at explicit dark scopes and the unmarked root dark-media fallback. Explicit root mode overrides the system media fallback. `data-theme` accepts only resolved light or dark; `data-theme-preference` is optional preference metadata and not a palette selector. Invalid attributes must be normalized by the theme resolver; define a safe light CSS fallback. With JavaScript disabled, an explicit server theme remains authoritative, otherwise the unmarked root follows the OS.

## 5. Scoped and nested themes

```html
<html data-theme="dark">
  <body>
    <section data-theme="light">
      <div data-theme="dark">Nested dark content</div>
    </section>
  </body>
</html>
```

The nearest scope wins through inheritance. Redeclare complete theme-dependent semantic mappings at each boundary, including dependent aliases whose computed values otherwise inherit from an ancestor. Shared primitives may inherit. Do not use ancestor-dependent component selectors that leak through nested scopes. Portals must mount inside the appropriate scope or explicitly preserve its effective theme and overrides. Coordinate the portal contract with Suna UI.

## 6. Specificity

Prefer `:where()` for default selectors (0,0,0). Ordinary component classes and state attributes (0,1,0) and class plus pseudo-class (0,2,0) are acceptable. Avoid ID selectors, long descendant chains and important declarations. Scope component styles to their owned classes. Do not style arbitrary consumer elements globally.

## 7. Component consumption

```css
@layer suna.components {
  :where(.suna-card) {
    background: var(--suna-color-surface);
    color: var(--suna-color-foreground);
    border-color: var(--suna-color-border);
    border-radius: var(--suna-radius-xl);
    box-shadow: var(--suna-shadow-sm);
  }
}
```

Names above are illustrative. Prefer semantic and approved component tokens. Avoid hardcoded design values and duplicate theme-specific component rules. Inline styles are reserved for necessary dynamic values. No CSS-in-JS dependency is required. CSS inheritance must not be replaced with React state for purely visual styling.

## 8. Accessibility

Support prefers-color-scheme, prefers-reduced-motion and forced-colors. Consider prefers-contrast, hover and pointer where applicable. Consume approved reduced-motion mappings; do not globally zero all animations. Preserve functional loading, progress, focus indicators and financial status text. Respect native forced colors and avoid blanket forced-color-adjust:none. Test native controls and color-scheme at scope boundaries. Accessibility details are governed by the dedicated specification.

## 9. Responsive architecture

CSS custom properties cannot serve directly as media query thresholds. Generate literal breakpoint conditions from canonical tokens at build time when needed; do not invent breakpoints. Support container queries where appropriate. Prefer logical properties such as margin-inline-start, padding-inline-end and border-inline-start. Use inline-size and block-size where writing-mode semantics are intended. Do not introduce global direction overrides.

## 10. Proposed output structure

```text
packages/suna-themes/
  src/styles/
    layers.css
    theme.css
    accessibility.css
    index.css
  scripts/
  tests/
  dist/
    index.css
    light.css
    dark.css
    layers.css
```

| Proposed export | Purpose |
|---|---|
| @payhuz/suna-themes/css | Complete theme stylesheet |
| @payhuz/suna-themes/css/light | Optional light-only output |
| @payhuz/suna-themes/css/dark | Optional dark-only output |
| @payhuz/suna-themes/css/layers | Layer order declaration |

Single-mode exports are optional, must document their limited scope, and must not be used for applications requiring runtime switching. Avoid duplicate token imports and generated declarations. Align final exports with actual token package contracts. Mark CSS assets as side effects in package metadata so bundlers retain imported styles; keep pure JS entry points tree-shakeable.

## 11. Performance and generation

Generate deterministic, minified distributable CSS at build time using existing workspace tooling where practical. Preserve readable source and traceability. Avoid runtime network requests, repeated stylesheet insertion and unnecessary duplication. No full reload or remount is required for theme switching. Do not promise zero React renders for components explicitly subscribed to theme state.

## 12. Acceptance criteria

- Validate layer ordering, import behavior and consumer override precedence.
- Verify generated CSS names, token types and complete references against the canonical token contract.
- Verify light, dark, unmarked root OS fallback, explicit preference precedence and invalid preference recovery.
- Verify nested light/dark scopes and dependent aliases through computed styles.
- Verify portal theme preservation in integration with Suna UI when available.
- Verify CSS-only consumption without React or JavaScript, and no implicit global reset.
- Verify reduced motion, forced colors and native color-scheme behavior.
- Verify package exports, CSS retention in bundled consumers, deterministic generation and minification.
- Run lint, build and browser tests; record unavailable integration checks rather than claiming success.

## 13. Decision status

Draft proposals: cascade layer names and order, optional single-mode exports, directory layout and logical-property conventions. Final CSS names and mapping ownership depend on the completed Suna Tokens public contract. Browser support matrix, portal implementation and SSR initialization will be finalized in their respective specifications. No repository implementation or test execution is implied by this document.
