# Suna Theme Modes

Payhuz Design System · Themes 02/12 · v1.0 Draft

## 1. Supported modes

| Property | Light | Dark | System |
|---|---|---|---|
| Identifier | `light` | `dark` | `system` |
| Resolved mode | light | dark | light or dark |
| OS preference | Ignored for rendering | Ignored for rendering | Followed |
| Persistable preference | Yes | Yes | Yes |
| Independent palette | Yes | Yes | No |
| Default preference | No | No | Yes |

System is a preference, not a palette. Light is the fallback when system detection is unavailable.

## 2. Resolution matrix

| Preference | OS mode | Resolved mode |
|---|---|---|
| light | light | light |
| light | dark | light |
| dark | light | dark |
| dark | dark | dark |
| system | light | light |
| system | dark | dark |
| system | unavailable | light |

## 3. Priority

1. Valid forced theme (rendering only).
2. Current explicit user preference.
3. Valid persisted preference.
4. Application default preference (system by default).
5. Light fallback if no mode can be resolved.

Forced themes MUST NOT overwrite stored preferences. Removing a forced theme restores normal resolution. Persistence precedence between cookie and local storage is deferred to the persistence specification.

## 4. Core types

```ts
export type ThemeMode = "light" | "dark";
export type ThemePreference = ThemeMode | "system";
export interface ThemeState {
  readonly theme: ThemePreference;
  readonly resolvedTheme: ThemeMode;
  readonly systemTheme: ThemeMode;
  readonly forcedTheme?: ThemeMode;
}
```

The resolver MUST be pure and framework independent. Browser detection belongs to an adapter. When detection is unavailable, systemTheme uses the documented light fallback; it does not imply an observed OS preference.

## 5. DOM contract

```html
<html data-theme="dark" data-theme-preference="system">
```

`data-theme` MUST contain only the resolved mode. `data-theme-preference` records the effective user preference, not the forced mode. The CSS `color-scheme` property follows the resolved mode.

## 6. Token mapping

| Category | Mode behavior |
|---|---|
| Background, surface, foreground | Light/dark mapping |
| Border color | Light/dark mapping |
| Brand identity | Shared |
| Brand interaction | Mode-specific mapping where defined |
| Status and financial status | Mode-specific, independent semantic roles |
| Chart | Shared initial palette; verify contrast in both modes |
| Shadow | Light/dark mapping |
| Semantic opacity | Mode-specific where defined |
| Typography, spacing, radius | Shared |
| Sizing, breakpoints, z-index | Shared |
| Motion | Independent reduced-motion preference |

All values MUST come from `@payhuz/suna-tokens`. Do not invent new color values or duplicate canonical values. Missing mappings require validation and documented owner decisions.

## 7. Switching behavior

Changes MUST update the resolved mode and DOM attributes without navigation, reload, or component remount. Preserve forms, focus, payment state and transaction semantics. System changes update the visual mode only when the preference is system and no forced theme is active. System mode may still be observed under explicit preferences. Persistence failures must not prevent in-memory switching.

## 8. System monitoring

- Browser API: `window.matchMedia('(prefers-color-scheme: dark)')`.
- Subscribe to `change` and clean up listeners.
- No polling or browser access at module import or during server rendering.
- Unsupported detection: light fallback.
- Avoid duplicate subscriptions and stale state.

## 9. Native browser integration

```css
:root[data-theme="light"] { color-scheme: light; }
:root[data-theme="dark"] { color-scheme: dark; }
```

Respect native controls and forced-colors behavior. Scoped theme selectors are specified separately.

## 10. Edge cases

| Scenario | Expected behavior |
|---|---|
| Invalid stored preference | Ignore; use application default |
| Missing stored preference | Application default (system by default) |
| System API unavailable | Light fallback |
| Storage denied | In-memory preference |
| JavaScript disabled | Server-selected theme or CSS system fallback if no explicit theme is available |
| Forced theme removed | Restore normal preference resolution |
| OS mode changes | Update system state and resolved mode when applicable |
| Reduced motion | Respect independently of color scheme |
| Forced colors | Respect browser accessibility settings |
| Switching during payment | Preserve transaction and form state |

SSR bootstrap, no-JS CSS selectors, hydration and persistence mechanics are defined in later specifications.

## 11. Future modes

High contrast light/dark, custom brand and AMOLED are possible future extensions, not v1 deliverables. Do not introduce speculative runtime abstractions.

## 12. Acceptance criteria

- Test all resolution matrix cases and priority rules.
- Reject invalid inputs safely.
- Follow OS changes in system mode; explicit and forced modes remain stable.
- Forced mode never overwrites persisted preference.
- Preserve state and focus without reload or remount.
- Verify semantic token parity and accessibility in both modes.
- Verify listener cleanup and unavailable browser/storage behavior.
- Verify SSR and no-JS fallback with the later integration specifications.

## 13. Implementation status

Draft specification only. Final token export names, compatibility contracts and CSS integration must be verified against the completed token package and existing repository. No repository changes or implementation tests are claimed.
