import type { SystemThemeSnapshot, ThemeMode } from "./types.js";

export interface MediaQueryListLike {
  readonly matches: boolean;
  addEventListener?(type: "change", listener: (event: MediaQueryListEvent) => void): void;
  removeEventListener?(type: "change", listener: (event: MediaQueryListEvent) => void): void;
  addListener?(listener: (event: MediaQueryListEvent) => void): void;
  removeListener?(listener: (event: MediaQueryListEvent) => void): void;
}

export interface SystemPreferenceSource {
  matchMedia(query: string): MediaQueryListLike;
}

export function readSystemTheme(source: SystemPreferenceSource | null): SystemThemeSnapshot {
  if (!source) return Object.freeze({ status: "unavailable" });
  try {
    return Object.freeze({
      status: "observed",
      theme: source.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
    });
  } catch {
    return Object.freeze({ status: "unavailable" });
  }
}

export function subscribeSystemTheme(
  source: SystemPreferenceSource | null,
  listener: (theme: SystemThemeSnapshot) => void,
): () => void {
  if (!source) return () => undefined;
  let media: MediaQueryListLike;
  try {
    media = source.matchMedia("(prefers-color-scheme: dark)");
  } catch {
    return () => undefined;
  }
  const onChange = (event: MediaQueryListEvent): void => {
    const theme: ThemeMode = event.matches ? "dark" : "light";
    listener(Object.freeze({ status: "observed", theme }));
  };
  if (media.addEventListener) {
    media.addEventListener("change", onChange);
    return () => media.removeEventListener?.("change", onChange);
  }
  media.addListener?.(onChange);
  return () => media.removeListener?.(onChange);
}
