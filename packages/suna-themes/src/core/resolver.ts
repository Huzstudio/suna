import { assertThemeBrand, assertThemeMode, assertThemePreference } from "./validation.js";
import type {
  ServerThemeState,
  SystemThemeSnapshot,
  ThemeAttributes,
  ThemeMode,
  ThemePreference,
  ThemeResolutionInput,
  ThemeState,
} from "./types.js";

const unavailableSystemTheme: SystemThemeSnapshot = Object.freeze({ status: "unavailable" });

export function resolveTheme(input: ThemeResolutionInput): ThemeState {
  assertThemePreference(input.theme);
  if (input.forcedTheme !== undefined) assertThemeMode(input.forcedTheme);
  assertThemeBrand(input.brand);

  const systemTheme = input.systemTheme ?? unavailableSystemTheme;
  const resolvedTheme = input.forcedTheme ?? resolvePreference(input.theme, systemTheme);
  return Object.freeze({
    theme: input.theme,
    resolvedTheme,
    systemTheme,
    ...(input.forcedTheme === undefined ? {} : { forcedTheme: input.forcedTheme }),
    ...(input.brand ? { brand: input.brand } : {}),
  });
}

export function resolveServerTheme(input: {
  readonly cookiePreference: unknown;
  readonly defaultTheme?: ThemePreference;
  readonly forcedTheme?: ThemeMode;
  readonly brand?: string | null;
}): ServerThemeState {
  if (input.defaultTheme !== undefined) assertThemePreference(input.defaultTheme);
  if (input.forcedTheme !== undefined) assertThemeMode(input.forcedTheme);
  assertThemeBrand(input.brand);

  const theme =
    typeof input.cookiePreference === "string" &&
    (input.cookiePreference === "light" ||
      input.cookiePreference === "dark" ||
      input.cookiePreference === "system")
      ? input.cookiePreference
      : (input.defaultTheme ?? "system");
  const resolvedTheme = input.forcedTheme ?? (theme === "system" ? null : theme);

  return Object.freeze({
    theme,
    resolvedTheme,
    systemTheme: Object.freeze({ status: "unresolved" }),
    ...(input.forcedTheme === undefined ? {} : { forcedTheme: input.forcedTheme }),
    ...(input.brand ? { brand: input.brand } : {}),
  });
}

export function getThemeAttributes(state: ServerThemeState | ThemeState): ThemeAttributes {
  const resolvedTheme = state.resolvedTheme;
  return Object.freeze({
    "data-theme-preference": state.theme,
    ...(resolvedTheme === null
      ? {}
      : { "data-theme": resolvedTheme, "data-suna-theme": resolvedTheme }),
    ...(state.brand ? { "data-brand": state.brand } : {}),
  });
}

export function resolvePreference(
  preference: ThemePreference,
  systemTheme: SystemThemeSnapshot,
): ThemeMode {
  assertThemePreference(preference);
  if (preference !== "system") return preference;
  return systemTheme.status === "observed" ? systemTheme.theme : "light";
}

export function isResolvedTheme(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark";
}
