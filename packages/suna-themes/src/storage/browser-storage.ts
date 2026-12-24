import { isThemePreference, assertThemeStorageKey } from "../core/validation.js";
import type { ThemePreference, ThemeStorage, ThemeStorageListener } from "../core/types.js";
import {
  createExpiredThemeCookie,
  createThemeCookie,
  DEFAULT_THEME_STORAGE_KEY,
  parseThemeCookie,
} from "./cookie.js";

interface BrowserStorageOptions {
  readonly key?: string;
  readonly document?: Document;
  readonly window?: Window;
}

export function createBrowserThemeStorage(options: BrowserStorageOptions = {}): ThemeStorage {
  const key = options.key ?? DEFAULT_THEME_STORAGE_KEY;
  assertThemeStorageKey(key);
  let memoryPreference: ThemePreference | null = null;

  function getDocument(): Document | null {
    return options.document ?? (typeof document === "undefined" ? null : document);
  }

  function getWindow(): Window | null {
    return options.window ?? (typeof window === "undefined" ? null : window);
  }

  function readCookie(): ThemePreference | null {
    try {
      return parseThemeCookie(getDocument()?.cookie, key);
    } catch {
      return null;
    }
  }

  function readLocalStorage(): ThemePreference | null {
    try {
      const value = getWindow()?.localStorage.getItem(key) ?? null;
      return isThemePreference(value) ? value : null;
    } catch {
      return null;
    }
  }

  function read(): ThemePreference | null {
    return readCookie() ?? readLocalStorage() ?? memoryPreference;
  }

  function write(preference: ThemePreference): void {
    if (!isThemePreference(preference)) throw new TypeError("Invalid theme preference.");
    memoryPreference = preference;

    try {
      const target = getDocument();
      if (target) target.cookie = createThemeCookie(key, preference, isHttps());
    } catch {
      // Cookie failure is independent of localStorage and the in-memory value.
    }

    try {
      getWindow()?.localStorage.setItem(key, preference);
    } catch {
      // localStorage failure is independent of the cookie and in-memory value.
    }
  }

  function remove(): void {
    memoryPreference = null;
    try {
      const target = getDocument();
      if (target) target.cookie = createExpiredThemeCookie(key, isHttps());
    } catch {
      // Cookie removal is best effort.
    }
    try {
      getWindow()?.localStorage.removeItem(key);
    } catch {
      // localStorage removal is best effort.
    }
  }

  function subscribe(listener: ThemeStorageListener): () => void {
    const target = getWindow();
    if (!target) return () => undefined;
    let pendingReconciliation: number | undefined;
    const cancelReconciliation = (): void => {
      if (pendingReconciliation === undefined) return;
      target.clearTimeout(pendingReconciliation);
      pendingReconciliation = undefined;
    };
    const publish = (preference: ThemePreference | null): void => {
      memoryPreference = preference;
      listener(preference);
    };
    const onStorage = (event: StorageEvent): void => {
      let storageArea: Storage | null = null;
      try {
        storageArea = target.localStorage;
      } catch {
        return;
      }
      if (event.storageArea !== storageArea || (event.key !== key && event.key !== null)) return;
      cancelReconciliation();
      const cookiePreference = readCookie();
      const localPreference = event.key === null ? null : readLocalStorage();
      const preference = cookiePreference ?? localPreference;
      if (cookiePreference !== null && cookiePreference !== localPreference) {
        // A peer can receive the storage event before the cookie update is visible.
        pendingReconciliation = target.setTimeout(() => {
          pendingReconciliation = undefined;
          const latest = readCookie() ?? readLocalStorage();
          if (latest !== preference) publish(latest);
        }, 50);
      }
      publish(preference);
    };
    target.addEventListener("storage", onStorage);
    return () => {
      target.removeEventListener("storage", onStorage);
      cancelReconciliation();
    };
  }

  function isHttps(): boolean {
    try {
      return getWindow()?.location.protocol === "https:";
    } catch {
      return false;
    }
  }

  return Object.freeze({ read, write, remove, subscribe });
}
