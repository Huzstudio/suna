import { tokenVariable, type Token } from "@huzstudio/suna-tokens";
export * from "./core/index.js";
export * from "./storage/index.js";
export * from "./customization/index.js";

type Role = "surface" | "text" | "control" | "control-text";

export const themes = {
  light: {
    surface: "color-white",
    text: "color-gray-950",
    control: "color-gray-100",
    "control-text": "color-gray-950",
  },
  dark: {
    surface: "color-gray-950",
    text: "color-white",
    control: "color-gray-800",
    "control-text": "color-white",
  },
} as const satisfies Record<string, Record<Role, Token>>;

export function themeCss(): string {
  return Object.entries(themes)
    .map(([name, roles]) => {
      const selector =
        name === "light" ? ':root, [data-suna-theme="light"]' : '[data-suna-theme="dark"]';
      const variables = Object.entries(roles).map(
        ([role, token]) => `  --suna-${role}: ${tokenVariable(token)};`,
      );
      return [`${selector} {`, ...variables, "}"].join("\n");
    })
    .join("\n");
}
