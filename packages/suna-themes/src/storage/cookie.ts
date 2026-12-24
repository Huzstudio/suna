import { isThemePreference, assertThemeStorageKey } from "../core/validation.js";
import type { ThemePreference } from "../core/types.js";

export const DEFAULT_THEME_STORAGE_KEY = "suna-theme";
export const THEME_COOKIE_MAX_AGE = 31_536_000;

export function parseThemeCookie(
  cookieHeader: string | null | undefined,
  key = DEFAULT_THEME_STORAGE_KEY,
): ThemePreference | null {
  assertThemeStorageKey(key);
  if (!cookieHeader) return null;

  for (const entry of cookieHeader.split(";")) {
    const separator = entry.indexOf("=");
    if (separator < 0) continue;
    const name = entry.slice(0, separator).trim();
    if (name !== key) continue;

    let value = entry.slice(separator + 1).trim();
    try {
      value = decodeURIComponent(value);
    } catch {
      return null;
    }
    return isThemePreference(value) ? value : null;
  }
  return null;
}

export function createThemeCookie(
  key: string,
  preference: ThemePreference,
  secure: boolean,
): string {
  assertThemeStorageKey(key);
  if (!isThemePreference(preference)) throw new TypeError("Invalid theme preference.");
  return `${key}=${preference}; Path=/; Max-Age=${THEME_COOKIE_MAX_AGE}; SameSite=Lax${secure ? "; Secure" : ""}`;
}

export function createExpiredThemeCookie(key: string, secure: boolean): string {
  assertThemeStorageKey(key);
  return `${key}=; Path=/; Max-Age=0; SameSite=Lax${secure ? "; Secure" : ""}`;
}
