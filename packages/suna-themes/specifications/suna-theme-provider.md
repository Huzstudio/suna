# Suna Theme Provider

Payhuz Design System · Themes 05/12 · v1.0 Draft

## 1. Purpose and ownership

`@payhuz/suna-themes/react` manages preference, resolution, subscriptions and DOM synchronization. Visual values remain owned by `@payhuz/suna-tokens`; components consume generated CSS custom properties. The framework-independent core must not import React. React is a peer dependency of the React integration. No external state management library or runtime token compiler is required.

## 2. Public API

```tsx
import { ThemeProvider, ThemeScope, useTheme } from '@payhuz/suna-themes/react';

<ThemeProvider defaultTheme="system">
  <App />
</ThemeProvider>
```

```ts
export type ThemeMode = 'light' | 'dark';
export type ThemePreference = ThemeMode | 'system';
export interface ThemeState {
  readonly theme: ThemePreference;
  readonly resolvedTheme: ThemeMode;
  readonly systemTheme: ThemeMode;
  readonly forcedTheme?: ThemeMode;
}
export interface ThemeContextValue extends ThemeState {
  setTheme: (theme: ThemePreference) => void;
}
export interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: ThemePreference;
  theme?: ThemePreference;
  forcedTheme?: ThemeMode;
  onThemeChange?: (theme: ThemePreference) => void;
  storageKey?: string;
  storage?: ThemeStorage;
  enableTransitions?: boolean;
  initialState?: ThemeState;
}
```

These signatures are proposed, not implemented. ThemeStorage is defined by the persistence specification. React-specific types belong in the React entry point.

| Property | Default / behavior |
|---|---|
| defaultTheme | system |
| theme | undefined; controlled when supplied |
| forcedTheme | undefined; visual override only |
| onThemeChange | optional preference change callback |
| storageKey | suna-theme |
| storage | default adapter, subject to persistence specification |
| enableTransitions | false |
| initialState | optional deterministic SSR snapshot |

## 3. Resolution and state

Resolve forced theme first, then current valid preference (controlled prop or uncontrolled state), then valid persisted preference during uncontrolled initialization, then application default, then light fallback. System resolves to the observed OS scheme, or light if unavailable. Forced theme never replaces the stored preference. Removing it restores the current preference. `data-theme` contains only light or dark; `data-theme-preference` contains the user preference. CSS owns color-scheme. Identical state updates are no-ops.

## 4. Controlled and uncontrolled modes

Uncontrolled providers own preference state and persistence. Controlled providers use the supplied theme prop as authority; setTheme requests a change through onThemeChange and does not independently commit or persist it. The controlling application owns persistence and external synchronization. defaultTheme is ignored in controlled mode. Do not switch between modes during a mounted lifetime. External storage changes in uncontrolled mode must not create write-back loops.

## 5. Hooks

`useTheme()` returns ThemeContextValue. Optional focused hooks (`useThemePreference`, `useResolvedTheme`, `useSystemTheme`, `useSetTheme`) should be added only when separate subscriptions provide a demonstrated benefit. Hooks outside a provider produce a descriptive error. Normal visual components consume CSS rather than subscribe to theme state.

## 6. Scoped themes

```tsx
<ThemeProvider defaultTheme="dark">
  <Dashboard />
  <ThemeScope theme="light">
    <CheckoutPreview />
    <ThemeScope theme="dark"><DarkPreview /></ThemeScope>
  </ThemeScope>
</ThemeProvider>
```

One root controller owns the document attributes. ThemeScope applies a local light/dark attribute to a DOM boundary; nearest scope wins. It inherits root preference and system state, exposes local resolved theme to descendants, and does not own storage or global listeners. A local forcedTheme value, if exposed, must describe the effective scope override rather than misrepresent root resolution. Global preference actions still target the root. Portal content must preserve the originating scope through an appropriate portal container or explicit scope propagation. Do not create additional root controllers for nested scopes.

## 7. Lifecycle and performance

1. Initialize a deterministic state snapshot.
2. Resolve preference and system state.
3. Synchronize owned DOM attributes after render; pre-paint initialization is governed by SSR & Hydration.
4. Subscribe to system and storage changes as appropriate.
5. Deduplicate updates and keep snapshots and callbacks stable when unchanged.
6. Dispose listeners and subscriptions; release DOM ownership safely.

Use React Context and, where warranted, useSyncExternalStore with stable snapshots and a deterministic server snapshot. No global mutable singleton. No DOM mutation, storage writes or listener registration during render. One system observer per root controller, no polling. Support StrictMode and concurrent rendering. Theme switching must not remount the application or reset forms or payment state. CSS recalculation and subscribed React renders are expected.

## 8. Failure handling

| Scenario | Behavior |
|---|---|
| Hook outside provider | Descriptive error |
| Invalid explicit preference | Reject without mutating state |
| Invalid persisted preference | Valid application default |
| Storage denied | In-memory fallback |
| System API unavailable | Light fallback |
| Identical update | No-op |
| Unmount | Clean up owned subscriptions |
| Conflicting root controllers | Reject conflicting DOM ownership |
| Forced theme removed | Restore current preference |
| StrictMode remount | No duplicate listeners |

## 9. Proposed organization

```text
src/
  core/
    resolver.ts
    store.ts
    system-observer.ts
    dom-controller.ts
  react/
    provider.tsx
    context.ts
    theme-scope.tsx
    hooks/use-theme.ts
    types.ts
    index.ts
  storage/
  server/
  styles/
  types/
  index.ts
```

Organize by responsibility; avoid empty directories, unnecessary abstractions and trivial forwarding modules. Core imports must remain safe without browser APIs or React. CSS imports must not require a provider.

## 10. Acceptance criteria

- Verify all light/dark/system and forced resolution combinations.
- Verify controlled requests, prop updates, uncontrolled persistence and no mode switching.
- Verify nested scopes, local hook resolution and portal inheritance.
- Verify StrictMode cleanup, stable subscriptions, no duplicate listeners and no-op updates.
- Verify SSR-safe imports, deterministic initial snapshots and hydration integration.
- Verify storage failures and unsupported media query fallback.
- Verify theme switching preserves form and financial transaction state.
- Verify CSS-only consumption and framework-independent core entry point.
- Verify public types, exports, backward compatibility, lint, build and tests.

## 11. Open decisions

Persistence precedence between cookie and localStorage, storage adapter signatures, pre-paint initialization and CSP integration are deferred to their dedicated specifications. Final public API and file layout must be checked against the existing repository and completed token package. This document is a design draft, not evidence of implementation or passing tests.
