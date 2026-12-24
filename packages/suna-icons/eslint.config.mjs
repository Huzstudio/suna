import config from "@huzstudio/eslint-config";

export default [
  { ignores: ["dist/**", "src/generated/**", ".optimized/**"] },
  ...config,
  { rules: { "@next/next/no-html-link-for-pages": "off" } },
];
