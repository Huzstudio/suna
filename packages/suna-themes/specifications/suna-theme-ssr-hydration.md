# Suna Theme SSR & Hydration

Payhuz Design System · Themes 07/12 · v1.0 Draft

## 1. Objectives and architecture

Provide correct first paint, consistent hydration, and CSS-only fallback. Request → server resolution → HTML and generated CSS → pre-paint bootstrap → first paint → React hydration → ThemeProvider. Tokens remain canonical; no runtime compilation.

## 2. Supported environments

CSR, SSR, SSG, React Server Components, Next.js App Router, streaming SSR, Suspense and StrictMode are required. Pages Router and Edge Runtime compatibility must be verified. Core and server entry points must not require React or Next.js.

## 3. Server resolution

Validate cookie values against `light`, `dark`, `system`. Explicit preferences resolve directly; system preference remains unresolved unless reliable system information is available. Missing or invalid cookies use the application default. Forced mode takes precedence without modifying stored preference. Never access browser APIs on the server.

```ts
export interface ServerThemeState {
  readonly theme: ThemePreference;
  readonly resolvedTheme: ThemeMode | null;
  readonly systemTheme: ThemeMode | null;
  readonly forcedTheme?: ThemeMode;
}
```

Proposed server helpers: `parseThemeCookie`, `resolveServerTheme`, `getThemeAttributes`, `getThemeBootstrapScript`. Import shared types from the core. Update the Provider initialState contract to accept this server snapshot; keep the hydrated state contract separate.

## 4. HTML and CSS fallback

Explicit preferences render `data-theme="light"` or `data-theme="dark"` and `data-theme-preference`. Unresolved system renders only `data-theme-preference="system"`. Never emit `data-theme="system"`. Generated CSS must provide default light mappings and a dark system fallback for a root without an explicit theme. Preserve nested scope mappings and native color-scheme.

## 5. First paint and bootstrap

Use server cookie resolution, CSS fallback and a small pre-paint bootstrap. Do not hide the entire page pending hydration. Bootstrap must validate inputs, resolve system via matchMedia, apply root attributes, respect forced and controlled preferences, and use the same resolution rules as the Provider. Cookie is primary; valid localStorage is a fallback when no valid cookie exists. Storage failures degrade gracefully. Do not persist resolved or forced modes. No permanent listeners, React, runtime CSS generation, network requests, eval or document.write. Target <= 2 KB gzip, measured after build. Execute before first paint where the integration permits; verify actual timing rather than assuming it.

## 6. Hydration consistency

Use a deterministic server snapshot (light fallback when a concrete snapshot is required) for initial React rendering, then reconcile with the browser state after hydration. The pre-paint DOM state may differ from the server snapshot; do not overwrite it with a stale snapshot during mount. Prefer CSS for theme-dependent presentation, including icon visibility, using nearest-scope inherited values. Avoid browser APIs during render. Preserve form and payment state. No component remount required. No global mutable server state.

## 7. Next.js integration

Import `@payhuz/suna-themes/css` at the application root. Keep root layout a Server Component. For dynamic SSR, read `await cookies()` and pass the validated server snapshot to a client Providers wrapper. Apply `getThemeAttributes(state)` to html. Install the pre-paint bootstrap in the document head with the application's CSP authorization; the layout alone is not sufficient to prevent every flash. Pass only serializable state to the client. Keep client boundaries narrow and do not import server-only framework modules into the React entry point.

## 8. Hydration warning policy

Allow narrowly scoped `suppressHydrationWarning` on root html only for expected bootstrap attribute differences. Never use blanket suppression or ignore unexpected hydration errors. Verify initial server/client snapshots and actual DOM behavior independently.

## 9. CSP and security

Support nonce-authorized inline scripts and hashes for deterministic static script bytes. Never require unsafe-inline or unsafe-eval. Do not interpolate untrusted cookie/storage values into executable source. Validate configuration and safely serialize any embedded data. The consuming application owns CSP headers and nonce generation. If bootstrap is blocked, CSS fallback remains usable.

## 10. Static rendering and caching

Proposed strategies: app.payhuz.com and auth.payhuz.com use cookie-based SSR; payhuz.com, docs.payhuz.com and suna.payhuz.com use static rendering plus bootstrap; status.payhuz.com may use either. Cookie reads can affect Next.js rendering/cache behavior; verify against the installed version. Do not share personalized SSR HTML across users incorrectly. Static bootstrap reads permitted client storage; do not force dynamic rendering solely for theme support.

## 11. JavaScript-disabled behavior

Explicit SSR cookie and forced themes remain effective. Unresolved system follows CSS media queries. Missing cookies use the application default or system CSS. localStorage-only preferences cannot be read without JavaScript. Static HTML cannot guarantee explicit cookie preference without script or server personalization. Maintain readable styled content.

## 12. Package structure

Proposed `src/server/{resolver,cookie-parser,attributes,bootstrap,types,index}.ts`, alongside core, react, storage and styles. Avoid unnecessary abstraction. Public entries: core (universal), server (server-safe), react (React integration), css (browser stylesheet).

## 13. Acceptance criteria

- Explicit light/dark cookie overrides OS; system follows OS; forced theme overrides visual resolution only.
- Missing/invalid cookie, localStorage fallback and blocked storage handled safely.
- Correct first paint under supported conditions; verify slow JavaScript and delayed hydration using browser tests, not only post-hydration screenshots.
- No unexpected hydration mismatch, including streaming SSR, Suspense and StrictMode.
- CSP nonce/hash compatibility; blocked bootstrap and JavaScript-disabled fallback tested.
- Static pages avoid unnecessary dynamic rendering; concurrent requests do not leak state.
- Nested scope and portal theme inheritance verified; forms and financial state preserved.
- Deterministic output, measured bootstrap size, no external runtime dependencies or requests.
- Existing public API compatibility and full repository quality checks required.

## 14. Pending decisions

API names, nullable server snapshot integration, bootstrap size budget and per-application rendering strategy are proposals. Verify canonical token CSS exports, installed Next.js version, CSP configuration and existing consumers before implementation. No implementation or test execution is claimed by this specification.
