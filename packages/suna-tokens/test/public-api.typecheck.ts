import {
  colorTokens,
  tokenNames,
  tokenVariable,
  tokens,
  type Token,
  type TokenName,
} from "@huzstudio/suna-tokens";
import { typographyTokens } from "@huzstudio/suna-tokens/typography";

const legacyName: Token = "color-gray-950";
const canonicalName: TokenName = "semantic.color.light.foreground.primary";
const colorName: keyof typeof colorTokens = "semantic.color.light.foreground.primary";
const cssVariable: `var(--suna-${string})` = tokenVariable(canonicalName);
const legacyVariable: `var(--suna-${Token})` = tokenVariable(legacyName);
const legacyValue: string = tokens[legacyName];
const colorValue: string = colorTokens[colorName].hex;
const typographyName: string = Object.keys(typographyTokens)[0] ?? "";
const knownName: TokenName = tokenNames[0];

void [cssVariable, legacyVariable, legacyValue, colorValue, typographyName, knownName];

// @ts-expect-error Unknown token names are rejected by the public type.
const unknownName: TokenName = "semantic.color.light.not-a-token";
void unknownName;
