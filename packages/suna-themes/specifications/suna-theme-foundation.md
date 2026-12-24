# Suna Theme Foundation

Payhuz Design System · Themes 01/12 · v1.0 Draft

## 1. Package identity

| Property | Value |
|---|---|
| Package | `@payhuz/suna-themes` |
| Directory | `packages/suna-themes` |
| Language / module | TypeScript / ESM |
| Framework | React / Next.js; framework-independent core |
| Styling | CSS Custom Properties |
| Token source | `@payhuz/suna-tokens` |
| Default preference | System |
| Default fallback | Light |
| External theme dependency | None |
| CSS namespace | `--suna-` |
| Theme attribute | `data-theme` |

## 2. Design principles

- Single source of truth: canonical token values and aliases belong to suna-tokens.
- Token driven: themes consume generated token artifacts, never duplicate design values.
- Framework independent core; React integration is a separate entry point.
- CSS first: visual changes use custom properties and cascade.
- Type safety, SSR first, accessibility first.
- Zero runtime token compilation; deterministic build output.
- Extensibility and backward compatibility through versioned public contracts.

## 3. Dependency architecture

```text
suna-tokens → suna-themes → suna-ui → applications
suna-tokens ──────────────→ suna-ui
suna-icons ───────────────→ suna-ui
```

Arrows indicate data/dependency flow from provider to consumer. No circular dependencies. Themes must not depend on UI or icons. Icons may inherit currentColor without importing the theme engine.

## 4. Responsibility boundaries

| Responsibility | Owner |
|---|---|
| Primitive, semantic and component token values | suna-tokens |
| Token schema, alias validation and compilation | suna-tokens |
| Theme selection, resolution, persistence | suna-themes |
| Theme CSS composition and scope | suna-themes |
| SSR integration and React provider | suna-themes |
| Component rendering, interaction and accessibility | suna-ui |
| Application integration and policy | Consumer application |

Themes must reuse token-generated CSS or build-time artifacts rather than introduce a second token compiler.

## 5. Theme dimensions

| Dimension | Values | Scope |
|---|---|---|
| Color scheme | light, dark | v1 |
| Preference | light, dark, system | v1 |
| Motion | normal, reduced | v1 |
| Forced colors | Browser controlled | v1 |
| Contrast | standard, high | Future |
| Density | compact, comfortable, spacious | Future |
| Brand | Payhuz, custom | Future |

System is a preference, not a third palette. Motion and forced colors are independent of color scheme. Future dimensions must not be exposed as supported before implementation and validation.

## 6. Token behavior

| Category | Theme dependency |
|---|---|
| Color | Light/Dark mappings |
| Typography | Shared |
| Spacing | Shared |
| Radius | Shared |
| Shadows and elevation | Light/Dark mappings |
| Border | Semantic color references |
| Motion and animation | Reduced motion mappings |
| Breakpoints | Shared |
| Z-index and layering | Shared |
| Sizing and dimension | Shared |
| Opacity and transparency | Semantic mappings |

Use the final token compiler contract. Do not infer missing token values, aliases or dark-mode values. Preserve payment status semantics.

## 7. Proposed core types

```ts
export type ThemeMode = "light" | "dark";
export type ThemePreference = ThemeMode | "system";
export type MotionPreference = "normal" | "reduced";

export interface ThemeState {
  readonly theme: ThemePreference;
  readonly resolvedTheme: ThemeMode;
  readonly systemTheme: ThemeMode;
}
```

These are proposed resolved-state types. The SSR specification must distinguish an unknown server-side system preference from an actual browser observation; a fallback is not proof of system preference.

## 8. Proposed package structure

```text
packages/suna-themes/
├── specifications/
├── src/
│   ├── core/
│   │   ├── resolver.ts
│   │   ├── registry.ts
│   │   └── constants.ts
│   ├── themes/
│   │   ├── light.ts
│   │   └── dark.ts
│   ├── react/
│   │   ├── provider.tsx
│   │   ├── context.ts
│   │   └── use-theme.ts
│   ├── storage/
│   ├── server/
│   ├── styles/
│   ├── types/
│   └── index.ts
├── scripts/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── browser/
├── dist/
├── package.json
├── tsconfig.json
└── README.md
```

## 9. Proposed public entry points

| Entry point | Responsibility |
|---|---|
| `@payhuz/suna-themes` | Core API and types |
| `@payhuz/suna-themes/react` | Provider and hooks |
| `@payhuz/suna-themes/server` | SSR helpers |
| `@payhuz/suna-themes/css` | Generated theme CSS |

Core imports must not load React or browser-only code. CSS exports must be retained by bundlers when imported. React must be a compatible peer dependency for the React entry point.

## 10. Architecture restrictions

- No hardcoded design values or duplicated canonical token definitions.
- No DOM or browser API access during module import.
- No process-wide mutable user theme state; isolate provider/request state.
- No external CDN or API required at runtime.
- No manual edits to generated artifacts.
- No change to financial status meaning through theming.
- No silent breaking changes to existing consumers.
- No changes to financial backend, deployment, historical evidence or production authorization as part of theme implementation.

## 11. Acceptance criteria

- Light, Dark and System preferences work without page reload.
- Core can be imported and tested without React or a browser.
- SSR and hydration behavior verified, including first paint and unavailable storage.
- Invalid or missing required token references fail the build.
- Generated CSS is deterministic and scoped correctly.
- Reduced motion and forced colors respected.
- Tree-shaking and package exports verified.
- Lint, format, typecheck, build and tests pass; full repository quality gate recorded honestly.

## 12. Integration and outstanding decisions

This is a draft specification, not an implementation or release authorization. Before coding, inspect the completed suna-tokens public exports, generated CSS, compatibility aliases, workspace conventions and existing consumers. Resolve conflicts explicitly rather than inventing values. Exact storage precedence, SSR initialization/CSP strategy, CSS cascade and nested scope behavior, font asset licensing, and customization API are deferred to their dedicated specifications. No repository changes are authorized by this document alone.

Next: Theme Modes (02/12).
