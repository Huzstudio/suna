# Suna Theme Semantic Mapping

> Payhuz Design System · Themes 03/12 · v1.0 Draft

## 1. Purpose and ownership

`@payhuz/suna-tokens` owns canonical DTCG JSON values, aliases and mode-specific semantic definitions. `@payhuz/suna-themes` consumes generated token contracts and applies the appropriate mode; it must not introduce a second canonical mapping source. `@payhuz/suna-ui` consumes semantic and component tokens. Primitive values are not directly embedded in component styles.

Dependency direction: primitive → semantic → component → UI. Theme resolution selects the appropriate semantic mode. System is a preference, not a third palette.

## 2. Semantic role inventory

The following roles are proposed requirements, not newly approved token names or values. Reconcile each against the completed token package. Missing or ambiguous roles require owner approval before adding or changing canonical tokens.

| Group | Candidate roles |
|---|---|
| Background | default, subtle, inverse |
| Surface | default, secondary, tertiary, elevated, overlay, hover, active, selected, disabled |
| Foreground | primary, secondary, tertiary, muted, disabled, inverse, placeholder, brand, on-brand, link, link-hover |
| Border | default, subtle, strong, hover, active, selected, focus, disabled, error, inverse, divider |
| Brand | identity, hover, active, subtle, foreground, on-color |
| Status | success, warning, error, information |

Each applicable status may expose default, foreground, background, border, icon, solid and on-solid roles, subject to canonical coverage. Brand identity is shared between modes; interaction and foreground mappings may vary. Do not infer missing colors.

## 3. Financial semantics

Keep financial status roles independent from general status roles. Candidate roles include payment succeeded, pending, processing, failed, refunded, cancelled and disputed; transaction positive, negative and neutral. Verify these against the backend domain contract and approved token specifications. Do not invent payment states or conflate refunds with failures. Preserve the meaning of every state across themes. Provide text or accessible labels and appropriate icons rather than relying solely on color.

## 4. Chart semantics

Candidate roles: series, positive, negative, neutral, grid, axis, label, tooltip surface, tooltip foreground, reference and selection. Preserve the approved shared chart palette initially. Verify contrast and distinguishability on both theme surfaces; report deficiencies without silently changing colors.

## 5. Component consumption

| Component | Semantic dependencies |
|---|---|
| Button | Brand, foreground, border, interaction |
| Input | Surface, foreground, border, focus, error |
| Card | Surface, foreground, border, elevation |
| Dialog | Elevated surface, overlay, elevation |
| Tooltip | Inverse surface and foreground |
| Table | Surface, divider, hover, selected |
| Badge | Status, foreground, background |
| Checkbox | Brand, border, focus, disabled |
| Switch | Brand, surface, interaction |
| Tabs | Foreground, selected, border |
| Toast | Status, surface, elevation |
| Skeleton | Surface, opacity, motion |

Final component variants and visual behavior belong to Suna UI. These are consumption requirements, not mandatory new component tokens.

## 6. Non-color mapping

| Category | Behavior |
|---|---|
| Shadow | Light/dark elevation |
| Border width and style | Shared |
| Opacity | State and overlay semantics; mode-specific only where approved |
| Motion | Normal/reduced, independent of color scheme |
| Typography, radius, spacing, sizing, z-index, breakpoints | Shared |

Preserve reduced-motion and forced-colors accessibility independently of theme selection.

## 7. Mapping contract

Illustrative TypeScript contract (adapt to actual generated exports):

```ts
export type ThemeMode = "light" | "dark";
export type SemanticMapping<S extends string, R extends string> =
  Readonly<Record<ThemeMode, Readonly<Record<S, R>>>>;
```

Use generated semantic names and typed references. Shared roles may resolve to identical references in both modes. Every required semantic role must be available in both modes. Validate type compatibility, reference resolution, cycles and CSS naming collisions at build time. Prefer consuming existing generated mode outputs over maintaining handwritten duplicate mappings. Preserve legacy public contracts and deprecation metadata.

## 8. CSS consumption

Illustrative names only; use actual canonical exports:

```css
.card {
  background: var(--suna-color-surface);
  color: var(--suna-color-foreground);
  border-color: var(--suna-color-border);
}
```

Avoid raw design values and duplicated component-level light/dark declarations. Apply mode-specific variables through the theme CSS architecture. Do not use silent hardcoded fallbacks for missing required tokens.

## 9. Validation and acceptance

- Fail builds on missing references, cycles, duplicate keys, incompatible types, unapproved raw values, CSS name collisions and missing required mode mappings.
- Warn on deprecated references without breaking existing consumers.
- Verify normative token coverage and traceability to canonical source.
- Verify deterministic output and light/dark parity.
- Validate applicable WCAG 2.2 AA text, control and focus contrast combinations; document exceptions and untested combinations. Do not claim blanket accessibility compliance.
- Verify chart distinguishability and financial semantic consistency in both modes.
- Verify shared dimensions remain unchanged when switching color scheme.
- Verify reduced-motion and forced-colors behavior independently.
- Preserve component state during theme changes.
- Do not introduce a runtime token compiler or duplicate canonical source.

## 10. Open integration decisions

The token package is still under development. Exact exported names, available roles, generated CSS paths, backend payment states and legacy mappings must be checked before implementation. The inventory above is a draft; it does not authorize new visual values. Record unresolved gaps and obtain owner approval for design changes.
