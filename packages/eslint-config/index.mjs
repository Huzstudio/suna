import js from "@eslint/js";
import babelParser from "@babel/eslint-parser";
import nextPlugin from "@next/eslint-plugin-next";
import reactHooks from "eslint-plugin-react-hooks";

const globals = Object.fromEntries(
  [
    "AbortController",
    "Buffer",
    "console",
    "document",
    "fetch",
    "Headers",
    "localStorage",
    "location",
    "process",
    "Request",
    "Response",
    "setTimeout",
    "URL",
    "URLSearchParams",
    "window",
  ].map((name) => [name, "readonly"]),
);

export default [
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "playwright-report/**",
      "test-results/**",
      "next-env.d.ts",
    ],
  },
  {
    ...js.configs.recommended,
    files: ["**/*.{js,mjs}"],
    languageOptions: {
      globals: {
        ...js.configs.recommended.languageOptions?.globals,
        ...globals,
      },
    },
  },
  {
    files: ["**/*.{js,mjs,ts,tsx}"],
    languageOptions: {
      parser: babelParser,
      parserOptions: {
        requireConfigFile: false,
        sourceType: "module",
        babelOptions: {
          parserOpts: {
            plugins: ["jsx", "typescript"],
          },
        },
      },
      globals,
    },
    plugins: {
      "@next/next": nextPlugin,
      "react-hooks": reactHooks,
    },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...reactHooks.configs.flat.recommended.rules,
    },
  },
];
