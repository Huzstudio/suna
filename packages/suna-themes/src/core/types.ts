export type ThemeMode = "light" | "dark";
export type ThemePreference = ThemeMode | "system";

export type SystemThemeSnapshot =
  | { readonly status: "observed"; readonly theme: ThemeMode }
  | { readonly status: "unavailable" }
  | { readonly status: "unresolved" };

export interface ThemeState {
  readonly theme: ThemePreference;
  readonly resolvedTheme: ThemeMode;
  readonly systemTheme: SystemThemeSnapshot;
  readonly forcedTheme?: ThemeMode;
  readonly brand?: string;
}

export interface ThemeResolutionInput {
  readonly theme: ThemePreference;
  readonly systemTheme?: SystemThemeSnapshot;
  readonly forcedTheme?: ThemeMode;
  readonly brand?: string | null;
}

export interface ServerThemeState {
  readonly theme: ThemePreference;
  readonly resolvedTheme: ThemeMode | null;
  readonly systemTheme: SystemThemeSnapshot;
  readonly forcedTheme?: ThemeMode;
  readonly brand?: string;
}

export interface ThemeAttributes {
  readonly "data-theme-preference": ThemePreference;
  readonly "data-theme"?: ThemeMode;
  /** Compatibility bridge for the existing Suna Tokens CSS contract. */
  readonly "data-suna-theme"?: ThemeMode;
  readonly "data-brand"?: string;
}

export type ThemeStorageListener = (preference: ThemePreference | null) => void;

export interface ThemeStorage {
  read(): ThemePreference | null;
  write(preference: ThemePreference): void;
  remove(): void;
  subscribe?(listener: ThemeStorageListener): () => void;
}
