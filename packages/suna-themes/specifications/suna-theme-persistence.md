# Suna Theme Persistence

Payhuz Design System · Themes 06/12 · v1.0 Draft

## 1. Purpose and ownership

Persist only the validated user preference (`light`, `dark`, `system`), never the resolved scheme, forced theme, scoped theme, tokens, identity, session or financial data. The framework-independent storage adapter owns persistence; the provider owns state and the resolver owns effective appearance. Controlled providers delegate persistence to the application.

## 2. Storage strategy

  Mechanism      Responsibility
  -------------- ------------------------------------------------------
  Cookie         Primary persisted preference, readable during SSR
  localStorage   Secondary preference and same-origin synchronization
  Memory         Per-controller fallback when durable storage fails

No sessionStorage, IndexedDB, network calls or account database in v1.

## 3. Data contract

Default cookie name and localStorage key: `suna-theme`. Store a plain case-sensitive string. Valid values are exactly `light`, `dark`, `system`. Default application preference is `system`. Validate configurable keys before using them in cookie names. No arbitrary JSON or untrusted HTML interpolation.

## 4. Initialization precedence

1.  Controlled preference.
2.  Current explicit user preference.
3.  Valid cookie.
4.  Valid localStorage preference.
5.  Valid application default, otherwise `system`.

Forced theme affects resolution only. If the system scheme is unavailable, resolve to light. On initial client reconciliation a valid cookie wins over a conflicting localStorage value. A missing or invalid cookie permits a valid localStorage fallback. SSR cannot read localStorage; first-paint reconciliation is governed by the upcoming SSR specification. Never overwrite a valid stored preference with an unresolved initialization default.

## 5. Cookie policy

  Attribute   Value
  ----------- -----------------------------------------------------
  Path        `/`
  Max-Age     31536000 (365 days)
  SameSite    Lax
  Secure      Required on HTTPS; local HTTP development exception
  HttpOnly    false (client access required)
  Domain      Omitted, host-only

Example: `suna-theme=dark; Path=/; Max-Age=31536000; SameSite=Lax; Secure`.

The cookie is not an authentication or authorization mechanism. Parse exact cookie names, validate values, and handle malformed encoding safely. Remove using the same name and path with Max-Age=0. Do not broaden cookie scope without owner approval.

## 6. Domain isolation

Preferences are independent by default across payhuz.com, app.payhuz.com, suna.payhuz.com, docs.payhuz.com, status.payhuz.com and auth.payhuz.com. localStorage is origin-specific; host-only cookies are host-specific, not port-specific. Cross-origin or account-level synchronization is outside v1.

## 7. Adapter contract

``` ts
import type { ThemePreference } from '../types';
export type ThemeStorageListener = (preference: ThemePreference | null) => void;
export interface ThemeStorage {
  read(): ThemePreference | null;
  write(preference: ThemePreference): void;
  remove(): void;
  subscribe?(listener: ThemeStorageListener): () => void;
}
```

This is a proposed synchronous API. Validate adapter outputs at the provider boundary. Default browser adapter handles failures independently per storage mechanism; custom adapter exceptions must not break rendering. No browser API access at import time or during server rendering. Memory fallback is isolated per controller, not a global singleton.

## 8. Write and synchronization behavior

Apply explicit valid preferences to in-memory state immediately. Attempt cookie and localStorage writes independently, cookie first. Do not persist forced or resolved themes. Listen for same-origin storage events on the configured key and relevant storage area. Validate event values, handle removal and clear events, ignore duplicates and do not echo remote events back into storage. The initiating tab updates its own state directly. Reconcile on initialization and optionally on focus if necessary; no polling. Cross-tab synchronization is best effort when storage is blocked or concurrent writes race. Do not claim transactional consistency across cookie and localStorage. BroadcastChannel is not required in v1. Clean up subscriptions on disposal and StrictMode remount.

## 9. Validation

``` ts
export function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system';
}
```

Reject invalid explicit values. Treat invalid stored values as absent. Never insert unvalidated values into DOM attributes or generated scripts.

## 10. Failure handling

Cookie unavailable: use localStorage. localStorage unavailable: use cookie. Both unavailable: use memory. Handle quota, security and malformed-value errors without interrupting application state. Persistence is best effort; do not report a durable write as successful without evidence. Expired cookies may be restored from valid secondary storage. Controlled providers do not write or subscribe to default storage automatically. No payment or form state changes.

## 11. Reset behavior

Proposed `resetTheme()` removes the configured cookie and localStorage entries, restores the application default in memory, and propagates removal where storage events are available. Do not immediately recreate the removed preference through an automatic effect. A controlled provider delegates reset to its owner; exact callback semantics must be finalized with the provider API. Reset is best effort if browser storage is unavailable.

## 12. Suggested structure

``` text
src/storage/
  types.ts
  validation.ts
  cookie.ts
  local-storage.ts
  memory.ts
  browser-storage.ts
  index.ts
```

Keep responsibility-based modules only where useful. Preserve existing public API compatibility. No new dependency or repository-wide changes without approval.

## 13. Acceptance criteria

-   Test every valid and invalid value, missing storage and conflicting persisted values.
-   Test cookie attributes, deletion and configurable key validation.
-   Test reload, system preference preservation, forced theme and scope isolation.
-   Test same-origin multi-tab updates, removal, duplicate events and cleanup.
-   Test denied access, quota failure and independent partial write failures.
-   Test controlled mode without implicit storage writes.
-   Test reset without immediate re-persistence.
-   Test SSR imports without browser globals and StrictMode lifecycle.
-   Preserve payment and form state; pass lint, typecheck, build and unit/integration/browser tests.

## 14. Pending decisions

Host-only cookies, cookie-first precedence, 365-day lifetime and reset API are proposed owner decisions. Final first-paint and hydration behavior belongs to the next specification. Verify compatibility against the actual repository and completed token package before implementation. No implementation or tests have been performed by this document.
