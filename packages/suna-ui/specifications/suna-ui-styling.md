# Suna UI — Styling Architecture

Payhuz Design System · UI 03/09 · v1.0 Draft

Status: Proposed specification; owner approval and repository verification pending. This document does not authorize implementation, publication or production release.

## 1. Styling foundation

Use native CSS, custom properties, cascade layers and logical properties. Flexbox, Grid and media queries are supported. Container queries and CSS nesting require browser/build verification. CSS Modules are not the v1 default. No Sass, Tailwind dependency, CSS-in-JS or runtime stylesheet injection. Consumer applications may use their own styling tools.

## 2. Architecture

Canonical Suna Tokens → Suna Themes resolution → semantic/component bindings → component CSS → application overrides. Theme changes must not remount components or replace stylesheets. Do not duplicate the theme engine or canonical tokens.

## 3. Cascade layers

Preserve the existing Themes layer contract:

```css
@layer suna.reset, suna.tokens, suna.themes, suna.base,
       suna.components, suna.utilities, suna.overrides;
```

UI primarily owns `suna.components`. Normal unlayered author CSS outranks layered normal CSS; important declarations reverse layer precedence. Verify import order across aggregate and granular entry points.

## 4. File architecture

```text
src/
  styles/
    index.css
    layers.css
    base.css
    reset.css
    utilities.css
  components/
    button/button.css
    input/input.css
    dialog/dialog.css
  primitives/
    visually-hidden/visually-hidden.css
```

This is a proposed layout, not a requirement to create unused files. Reset and base styles are optional and scoped; do not duplicate Themes responsibilities.

## 5. Naming

Use `suna-` prefixed classes, e.g. `.suna-button`, `.suna-input-group`, `.suna-dialog-content`. Use `data-suna-component`, `data-slot`, `data-variant` and `data-size` consistently. Avoid dependence on arbitrary DOM depth.

```html
<button class="suna-button" data-suna-component="button" data-variant="primary" data-size="md">
  <span data-slot="leading-icon"></span>
  <span data-slot="label">Continue</span>
</button>
```

## 6. Token binding

| Property | Source |
|---|---|
| Background, foreground | Semantic/component color |
| Border color, width | Semantic border/border tokens |
| Radius | Radius tokens |
| Padding, gap | Spacing tokens |
| Width, height | Sizing tokens |
| Font family, size, weight, line height | Typography tokens |
| Shadow | Elevation tokens |
| Transition | Motion tokens |
| Z-index | Layering tokens |
| Opacity | Opacity tokens |
| Breakpoints | Responsive tokens |

Prefer component tokens, then approved semantic tokens. Verify actual export names against the repository. Missing tokens must be recorded and approved separately; do not invent canonical values in UI.

## 7. Component-local variables

Proposed public override naming: `--suna-button-*`. Private implementation variables: `--_suna-button-*`. Public variables are documented and versioned; private variables are not a stable API. Verify naming collisions with canonical exports.

```css
@layer suna.components {
  .suna-button {
    background-color: var(--_suna-button-bg);
    color: var(--_suna-button-fg);
    border-radius: var(--_suna-button-radius);
    min-block-size: var(--_suna-button-height);
    padding-inline: var(--_suna-button-padding);
  }
}
```

Illustrative only: bind all local variables to verified tokens before use. Avoid unnecessary indirection.

## 8. Specificity

Prefer class selectors (0-1-0), `:where()` where useful (0-0-0), and class plus attribute or pseudo-class (0-2-0). Three-class specificity is permitted when necessary. Avoid application ancestor chains; prohibit ID-based selectors. `!important` requires a documented and tested exception.

## 9. Variants

Use data attributes for primary, secondary, outline, ghost, destructive and link variants where supported. Bind tokens in CSS rather than constructing inline style objects in React. Variant changes preserve DOM identity and state. Each component defines its supported variants.

## 10. States

| State | Mechanism |
|---|---|
| Hover | `:hover` |
| Pressed | `:active` |
| Focus | `:focus` |
| Keyboard focus | `:focus-visible` |
| Disabled | `:disabled` or appropriate ARIA/data attributes |
| Loading | `[data-loading="true"]` |
| Checked | `:checked` or `[data-state="checked"]` |
| Invalid | `[aria-invalid="true"]` |
| Expanded | `[aria-expanded="true"]` |
| Selected | Appropriate ARIA state |
| Read-only | `:read-only` or appropriate ARIA |
| Open/closed | `data-state` |

Use native semantics, not data attributes alone. Gate hover effects with `(hover: hover) and (pointer: fine)` where appropriate. Disabled/loading suppress inappropriate interaction effects; preserve visible focus on focusable controls. Test overlapping states.

## 11. Themes

One component stylesheet for Light, Dark and System modes. Use resolved semantic variables and preserve nested/scoped inheritance. Use the existing `data-theme` / `data-suna-theme` adapter contract. Themes owns persistence, system preference, font loading and theme transitions. Do not duplicate light/dark CSS or select colors through React unnecessarily. Verify portal theme inheritance.

## 12. Responsive styling

Mobile-first. Proposed breakpoint reference (verify against canonical exports): xs 0, sm 480, md 640, lg 768, xl 1024, 2xl 1280, 3xl 1536 px. CSS media queries cannot directly resolve custom properties through `var()`; generate or validate breakpoint literals at build time. Prefer container-aware layout where appropriate; verify container query support. Test reflow, zoom, touch targets and overflow.

## 13. RTL and logical properties

Prefer margin/padding-inline-start/end, inset-inline-start/end, inline-size, block-size and text-align:start/end. Use physical directions only where semantically required. Mirror directional icons when appropriate; do not mirror logos, currency symbols or direction-independent icons automatically.

## 14. Typography

Google Sans Flex for body, headings, controls, tables and financial amounts; Google Sans Code for code, logs, API keys and transaction IDs. Use canonical typography tokens. For financial columns use `font-variant-numeric: lining-nums tabular-nums` where supported. Preserve Themes font fallback policy, including missing Cyrillic glyphs and currency symbols. No duplicate font assets.

## 15. Border, radius and elevation

Border-first cards; semantic interactive borders for inputs; variant-specific button borders; elevated dialogs, popovers and menus; appropriate tooltip elevation; semantic separators. Surface radius reference: 16 px, subject to canonical component mappings. Use canonical border, radius and shadow tokens.

## 16. Motion

Use canonical duration/easing tokens; 200 ms is the proposed reference, not a universal duration. No `transition: all`. Respect reduced motion; avoid decorative infinite and layout-shifting animations. Do not delay functional state changes or communicate financial outcomes only through animation. Themes owns theme transition policy (instant by default, approved opt-in smooth behavior).

```css
@media (prefers-reduced-motion: reduce) {
  .suna-dialog-content { animation: none; transition: none; }
}
```

## 17. Focus

Use canonical focus tokens and preserve visible keyboard focus. Pointer and keyboard focus appearance may differ. Verify clipping, overflow, sticky headers, radius and overlay interactions. Never remove focus indication without an accessible replacement.

## 18. Forced colors and accessibility

Support system colors, visible borders and focus indicators, distinguishable disabled/selected states, and non-color error cues. `forced-color-adjust: none` requires documented justification. Use system colors such as `Highlight` for appropriate focus treatments. Target WCAG 2.2 AA: 4.5:1 normal text, 3:1 large text and required non-text contrast, subject to applicable exceptions. Verify actual components rather than relying on token contrast alone.

## 19. Customization

Three levels: component props; documented public CSS variables; application CSS. Preserve `className` and appropriate `style` props. Example:

```css
@layer suna.overrides {
  .checkout-button { inline-size: 100%; }
}
```

Private variables are not public contracts. Consumer overrides must preserve accessibility and semantics.

## 20. Style isolation

No global `*`, `html`, `body`, `button` or `input` selectors in component styles. Scope selectors to owned component classes/slots; prevent nested instances from inheriting unintended descendant styles. Optional reset must be scoped. Shadow DOM is not required for v1. Verify portals, scoped themes and inheritance.

## 21. Utilities

Proposed limited inventory: `.suna-visually-hidden`, `.suna-truncate`, `.suna-line-clamp`, `.suna-tabular-nums`, `.suna-break-word`, `.suna-focus-visible`. Implement only when needed. Preserve access to truncated content. Do not build a general-purpose utility framework.

## 22. CSS distribution

Proposed imports:

```ts
import '@payhuz/suna-ui/styles.css';
// Alternatively, granular styles:
import '@payhuz/suna-ui/button.css';
import '@payhuz/suna-ui/input.css';
```

Support aggregate and granular minified CSS, deterministic builds and appropriate source maps. Preserve CSS side effects in package metadata. Avoid duplicate rules, external CDN and runtime injection. Do not assume JavaScript tree shaking removes CSS. Final exports and mixed-import policy belong to Build & Distribution.

## 23. Performance budgets

| Component class | Proposed gzip CSS budget |
|---|---:|
| Simple (Badge, Separator, Spinner) | 1 KiB |
| Standard (Button, Input, Checkbox) | 2 KiB |
| Complex (Dialog, Select, Popover) | 4 KiB |
| Composite (DataTable, DatePicker) | 8 KiB |

Targets: zero runtime stylesheet injection, external third-party stylesheet requests, duplicate canonical token definitions, theme-induced layout shift and unauthorized hardcoded design values. Measurement methodology, shared CSS attribution and aggregate budget require approval in Testing & Quality.

## 24. Styling acceptance checklist

- [ ] Canonical token bindings verified.
- [ ] Cascade layer order preserved.
- [ ] No unauthorized hardcoded design values.
- [ ] Light and Dark styles verified.
- [ ] Nested theme isolation verified.
- [ ] Responsive and RTL behavior verified.
- [ ] Visible keyboard focus verified.
- [ ] Reduced motion verified.
- [ ] Forced colors verified where supported.
- [ ] No global CSS pollution.
- [ ] No unexpected layout shifts.
- [ ] CSS performance budgets passed.
- [ ] Visual regression tests passed.
- [ ] Deterministic CSS build verified.

## 25. Constraints and open decisions

Prohibit duplicate canonical tokens, theme engines and fonts; runtime CSS generation; global pollution; unapproved important declarations; ID selectors; unnecessary inline styles; duplicate theme stylesheets; and accessibility-breaking overrides. Controlled exceptions are permitted for technical runtime positioning, measurements and consumer-supplied values.

Pending approval: public/private variable naming, specificity policy, granular CSS distribution, utility inventory and performance budgets. Verify actual canonical token exports, breakpoint values and CSS entry points before implementation. No repository changes or test execution are implied by this draft. Existing genuine Safari, assistive technology and native AMD64 release blockers remain mandatory; production authorization remains separate.

Next specification: `suna-ui-component-api.md`.
