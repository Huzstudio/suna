import config from "@huzstudio/eslint-config";

export default [
  { ignores: ["dist/**", ".candidate-dist/**"] },
  ...config,
  { rules: { "@next/next/no-html-link-for-pages": "off" } },
];
