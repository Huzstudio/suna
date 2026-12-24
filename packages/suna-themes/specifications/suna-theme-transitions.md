# Suna Theme Transitions

Payhuz Design System · Themes 08/12 · v1.0 Draft

## 1. Principles

Theme transitions are optional visual enhancements, not prerequisites for applying a theme. Use CSS-first, token-driven, interruptible, non-blocking, accessible and SSR-safe behavior. Preserve component state. No external animation dependency.

## 2. Modes

| Mode | Scope |
|---|---|
| instant | v1 default |
| smooth | v1 opt-in, selected color properties |
| crossfade | Experimental View Transition API enhancement |
| radial / custom | Outside v1 |

## 3. Motion tokens

Consume canonical suna-tokens motion outputs. Proposed targets, not approved new token values: instant 0ms, fast 120ms, smooth 180ms, crossfade 220ms, decorative maximum 300ms, reduced 0ms. Prefer ease-out for smooth, ease-in-out for crossfade and linear for instant/reduced. Resolve against existing tokens; obtain owner approval for missing values or new roles.

## 4. Property policy

Allow background-color, color and border-color. Outline-color, fill, stroke and opacity require accessibility and component-specific review. Box-shadow is optional subject to paint cost. Avoid filter and backdrop-filter. Do not animate layout dimensions, spacing, font size or weight for theme switching. No standard transform animation or transition: all. Preserve focus indicators and functional interaction transitions.

## 5. CSS architecture

Use explicit opt-in component markers and temporary transition attributes in suna.themes. Illustrative names must be reconciled with canonical outputs:

```css
@layer suna.themes {
  :where([data-theme-transition="smooth"] [data-suna-theme-animatable]) {
    transition-property: background-color, color, border-color;
    transition-duration: var(--suna-motion-duration-theme);
    transition-timing-function: var(--suna-motion-easing-theme);
  }
}
```

This example is not a complete component transition composition contract. Do not overwrite existing hover/focus transitions. Coordinate with suna-ui and ensure nested scopes do not inherit unrelated transition activation. No wildcard transition rules or global !important resets.

## 6. Lifecycle

Validate request; resolve next mode; check hydration, reduced motion and eligibility; prepare scoped transition; apply DOM theme; persist accepted user preference without waiting for animation; clean up. Identical resolved modes do not animate. Failure must never prevent applying the requested theme. Establish the transition style before changing visual values when necessary, without delaying persistence or blocking interaction.

## 7. Triggers

| Trigger | Policy |
|---|---|
| Explicit manual switch | Optional animation |
| Initial load, SSR bootstrap, hydration | Instant |
| OS change, cross-tab update | Instant by default |
| Forced theme change, nested scope initialization | Instant |
| Controlled prop update | Instant by default |
| Reduced motion, hidden document | Instant |
| Same resolved theme | No animation |

## 8. View Transition API

Experimental only. Feature-detect document.startViewTransition, respect reduced motion and avoid blocking interaction. Use instant fallback when unsupported or rejected. Ensure update callbacks cannot apply stale requests; handle completion and rejection and cancel superseded visual transitions. Do not require polyfills. Do not enable on financial operation screens without browser and interaction verification. No radial reveal in v1.

## 9. Accessibility

Honor prefers-reduced-motion before starting and during transitions. Cancel decorative transitions if the preference changes; apply the latest theme immediately. Use zero duration and no decorative delay. Preserve functional progress feedback and accessible alternatives. Do not globally disable component animations. Verify focus, text contrast and status readability during intermediate frames; use instant changes where interpolation compromises readability.

## 10. Public API proposal

```ts
export type ThemeTransitionMode = "instant" | "smooth" | "crossfade";
export interface ThemeTransitionOptions {
  mode?: ThemeTransitionMode;
}
```

Preserve ThemeProvider enableTransitions (default false). Proposed optional transition options default to smooth when enabled. False takes precedence; reduced motion always overrides animation. Unsupported modes fall back to instant. Controlled updates remain subject to the trigger policy. No API may override reduced motion.

## 11. DOM contract

- data-theme: resolved light/dark.
- data-theme-preference: light/dark/system.
- data-theme-transition: temporary smooth/crossfade marker.
- data-suna-theme-animatable: explicit component opt-in marker.

Never persist transition attributes. Scope ownership and portal behavior must be verified.

## 12. Performance

Targets: standard duration <=200ms, decorative maximum <=300ms, 60 FPS on reference devices, zero additional layout shift, zero remounts, no network requests or external dependencies, no wildcard animations or permanent transition listeners. Measure actual paint and frame costs; color animation is not guaranteed compositor-only. Limit animated surfaces.

## 13. Interruptions and failures

Latest accepted preference wins. Do not queue animations. Cancel stale work and use generation/ownership checks so older cleanup cannot remove newer transition markers. Use bounded cleanup even when transitionend is missing. Cancel on unmount, reduced motion changes or hidden document as appropriate. Preserve form, scroll, focus and financial state. Storage failure does not prevent theme application.

## 14. Proposed structure

- src/core/transition-controller.ts
- src/styles/transitions.css
- Existing core resolver, DOM controller, accessibility styles and React integration.

Avoid unnecessary abstractions. Final file layout follows repository organization rules.

## 15. Acceptance criteria

- Instant by default; smooth opt-in; experimental crossfade independently gated.
- Canonical token references validated; no unapproved values.
- No initial-load or hydration animation.
- Reduced motion overrides decorative animation, including mid-transition changes.
- Rapid switching, rejected transitions and missing completion events preserve latest preference and clean up.
- Form, focus, scroll and financial state preserved; no component remount.
- Existing component transitions and nested scopes remain isolated; portal behavior verified.
- Unsupported browsers and storage failures retain functional theme switching.
- Unit, integration, browser and performance tests cover the above; record measured results.

## 16. Status

Draft only. Duration targets, transition API extension and experimental crossfade are proposals requiring owner review and canonical token reconciliation. No implementation, repository mutation or test execution is claimed.
