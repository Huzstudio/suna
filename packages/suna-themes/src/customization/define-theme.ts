import { colorTokens } from "@huzstudio/suna-tokens/color";
import { radiusTokens } from "@huzstudio/suna-tokens/radius";
import { typographyTokens } from "@huzstudio/suna-tokens/typography";
import type { CustomThemeDefinition, ThemeOverridePath } from "./types.js";

const protectedColorPath =
  /^(?:semantic\.color\.(?:light|dark)\.(?:status|payment)\.|semantic\.color\.(?:light|dark)\.border\.focus$|semantic\.color\.(?:light|dark)\.focus\.|semantic\.z-index\.)/;
const identifierPattern = /^[a-z][a-z0-9-]{0,63}$/;
const hexColorPattern = /^#(?:[\da-fA-F]{3}|[\da-fA-F]{4}|[\da-fA-F]{6}|[\da-fA-F]{8})$/;
const dimensionPattern = /^(?:0|(?:\d+(?:\.\d+)?)(?:px|rem|em|%|vw|vh))$/;
const signedDimensionPattern = /^-?(?:0|(?:\d+(?:\.\d+)?)(?:px|rem|em|%|vw|vh))$/;
const safeFamilyPattern = /^[A-Za-z0-9 ,"'-]{1,160}$/;
const colorPaths = new Set(
  Object.keys(colorTokens).filter(
    (path) => path.startsWith("semantic.color.") && !protectedColorPath.test(path),
  ),
);
const radiusPaths = new Set(
  Object.keys(radiusTokens).filter(
    (path) => path.startsWith("primitive.radius.") && path.endsWith(".px"),
  ),
);
const typographyPaths = new Set(
  Object.keys(typographyTokens).filter((path) => path.startsWith("semantic.typography.")),
);
const canonicalWeights = new Set<number>(
  Object.entries(typographyTokens)
    .filter(([path]) => /^primitive\.typography\.font\.weight\.[a-z]+\.weight$/.test(path))
    .map(([, value]) => value as number),
);

function isAllowedPath(path: string): boolean {
  if (colorPaths.has(path)) return true;
  if (path.startsWith("radius.")) return radiusPaths.has(path.slice("radius.".length));
  if (path.startsWith("typography.")) {
    const remainder = path.slice("typography.".length);
    const separator = remainder.lastIndexOf(".");
    return (
      separator > 0 &&
      typographyPaths.has(remainder.slice(0, separator)) &&
      ["fontFamily", "fontSize", "fontWeight", "lineHeight", "letterSpacing"].includes(
        remainder.slice(separator + 1),
      )
    );
  }
  return false;
}

function validateValue(path: string, value: unknown): asserts value is string | number {
  if (path.startsWith("typography.") && path.endsWith(".fontWeight")) {
    if (typeof value !== "number" || !canonicalWeights.has(value)) {
      throw new TypeError(`Font weight for '${path}' must match a canonical Suna weight token.`);
    }
    return;
  }
  if (typeof value !== "string" || value.length === 0 || value.length > 160) {
    throw new TypeError(`Invalid value for theme override '${path}'.`);
  }
  const safe = path.startsWith("radius.")
    ? dimensionPattern.test(value)
    : path.startsWith("typography.") && path.endsWith(".fontFamily")
      ? safeFamilyPattern.test(value) && !/url\s*\(|var\s*\(|[;{}]/i.test(value)
      : path.startsWith("typography.") && path.endsWith(".fontSize")
        ? dimensionPattern.test(value) && value !== "0"
        : path.startsWith("typography.") && path.endsWith(".letterSpacing")
          ? signedDimensionPattern.test(value)
          : path.startsWith("typography.") && path.endsWith(".lineHeight")
            ? (dimensionPattern.test(value) && value !== "0") || /^(?:\d+(?:\.\d+)?)$/.test(value)
            : hexColorPattern.test(value);
  if (!safe || /url\s*\(|var\s*\(|[;{}]/i.test(value))
    throw new TypeError(`Unsafe or invalid value for theme override '${path}'.`);
}

export function defineTheme<T extends CustomThemeDefinition>(definition: T): Readonly<T> {
  if (!definition || typeof definition !== "object")
    throw new TypeError("A theme definition is required.");
  if (typeof definition.id !== "string" || !identifierPattern.test(definition.id))
    throw new TypeError("Theme IDs must be lowercase ASCII slugs.");
  if (
    typeof definition.name !== "string" ||
    definition.name.trim().length === 0 ||
    definition.name.length > 100
  ) {
    throw new TypeError("Theme names must contain 1-100 characters.");
  }
  if (
    !definition.overrides ||
    typeof definition.overrides !== "object" ||
    Array.isArray(definition.overrides)
  )
    throw new TypeError("Theme overrides are required.");
  for (const mode of ["shared", "light", "dark"] as const) {
    const entries = definition.overrides[mode];
    if (entries === undefined) continue;
    if (!entries || typeof entries !== "object" || Array.isArray(entries))
      throw new TypeError(`Theme overrides for '${mode}' must be an object.`);
    for (const [path, value] of Object.entries(entries)) {
      if (!isAllowedPath(path))
        throw new TypeError(`Theme override '${path}' is unknown or protected.`);
      if (path.startsWith("semantic.color.")) {
        if (mode === "shared" && !path.startsWith("semantic.color.brand.")) {
          throw new TypeError(`Shared color override '${path}' must use a shared brand semantic.`);
        }
        if (
          (mode === "light" || mode === "dark") &&
          !path.startsWith("semantic.color.brand.") &&
          !path.startsWith(`semantic.color.${mode}.`)
        ) {
          throw new TypeError(`Color override '${path}' must match its '${mode}' mode.`);
        }
      }
      validateValue(path, value);
    }
  }
  return Object.freeze({
    ...definition,
    overrides: Object.freeze({
      ...(definition.overrides.shared
        ? { shared: Object.freeze({ ...definition.overrides.shared }) }
        : {}),
      ...(definition.overrides.light
        ? { light: Object.freeze({ ...definition.overrides.light }) }
        : {}),
      ...(definition.overrides.dark
        ? { dark: Object.freeze({ ...definition.overrides.dark }) }
        : {}),
    }),
  });
}

export function validateThemeDefinition(value: unknown): value is CustomThemeDefinition {
  try {
    defineTheme(value as CustomThemeDefinition);
    return true;
  } catch {
    return false;
  }
}

export function themeOverridePaths(): readonly ThemeOverridePath[] {
  return Object.freeze([
    ...colorPaths,
    ...[...radiusPaths].map((path) => `radius.${path}`),
    ...[...typographyPaths].flatMap((path) =>
      ["fontFamily", "fontSize", "fontWeight", "lineHeight", "letterSpacing"].map(
        (field) => `typography.${path}.${field}`,
      ),
    ),
  ] as ThemeOverridePath[]);
}
