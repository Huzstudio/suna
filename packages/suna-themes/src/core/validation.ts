import type { ThemeMode, ThemePreference } from "./types.js";

const storageKeyPattern = /^[A-Za-z0-9_-]{1,128}$/;

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark";
}

export function isThemePreference(value: unknown): value is ThemePreference {
  return isThemeMode(value) || value === "system";
}

export function assertThemePreference(value: unknown): asserts value is ThemePreference {
  if (!isThemePreference(value)) {
    throw new TypeError("Theme preference must be light, dark, or system.");
  }
}

export function assertThemeMode(value: unknown): asserts value is ThemeMode {
  if (!isThemeMode(value)) {
    throw new TypeError("Theme mode must be light or dark.");
  }
}

export function isThemeStorageKey(value: unknown): value is string {
  return typeof value === "string" && storageKeyPattern.test(value);
}

export function assertThemeStorageKey(value: unknown): asserts value is string {
  if (!isThemeStorageKey(value)) {
    throw new TypeError("Theme storage keys must be 1-128 ASCII letters, digits, '_' or '-'.");
  }
}

export function assertThemeBrand(value: unknown): asserts value is string | undefined | null {
  if (value === undefined || value === null) return;
  if (typeof value !== "string" || !/^[a-z][a-z0-9-]{0,63}$/.test(value)) {
    throw new TypeError("Brand identifiers must be lowercase ASCII slugs.");
  }
}
