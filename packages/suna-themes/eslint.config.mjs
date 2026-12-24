import config from "@huzstudio/eslint-config";

export default [
  { ignores: ["dist/**", "test/browser/next-fixture/.next/**"] },
  ...config,
  { rules: { "@next/next/no-html-link-for-pages": "off" } },
];
