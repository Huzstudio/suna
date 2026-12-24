import type { colorTokens } from "@huzstudio/suna-tokens/color";
import type { radiusTokens } from "@huzstudio/suna-tokens/radius";
import type { typographyTokens } from "@huzstudio/suna-tokens/typography";

type CanonicalColorPath = Extract<keyof typeof colorTokens, `semantic.color.${string}`>;
type ProtectedColorPath =
  | `semantic.color.${string}.status.${string}`
  | `semantic.color.${string}.payment.${string}`
  | `semantic.color.${string}.border.focus`
  | `semantic.color.${string}.focus.${string}`;
export type ThemeColorOverridePath = Exclude<CanonicalColorPath, ProtectedColorPath>;

type CanonicalRadiusPath = Extract<keyof typeof radiusTokens, `primitive.radius.${string}.px`>;
type CanonicalTypographyPath = Extract<
  keyof typeof typographyTokens,
  `semantic.typography.${string}`
>;
type CanonicalFontWeightPath = Extract<
  keyof typeof typographyTokens,
  `primitive.typography.font.weight.${string}.weight`
>;
export type CanonicalFontWeight = (typeof typographyTokens)[CanonicalFontWeightPath];
type TypographyField = "fontFamily" | "fontSize" | "fontWeight" | "lineHeight" | "letterSpacing";
export type ThemeRadiusOverridePath = `radius.${CanonicalRadiusPath}`;
export type ThemeTypographyOverridePath =
  `typography.${CanonicalTypographyPath}.${TypographyField}`;

export type ThemeOverridePath =
  | ThemeColorOverridePath
  | ThemeRadiusOverridePath
  | ThemeTypographyOverridePath;

export type ThemeOverrideValue<Path extends ThemeOverridePath> =
  Path extends `typography.${string}.fontWeight` ? CanonicalFontWeight : string;

export type ThemeOverrides = Partial<{
  readonly [Path in ThemeOverridePath]: ThemeOverrideValue<Path>;
}>;

export interface CustomThemeDefinition {
  readonly id: string;
  readonly name: string;
  readonly overrides: {
    readonly shared?: ThemeOverrides;
    readonly light?: ThemeOverrides;
    readonly dark?: ThemeOverrides;
  };
}
