// @ts-check

/**
 * Everything not set here = Prettier 3 defaults:
 * double quotes, semicolons, trailingComma "all", 2-space indent, LF.
 *
 * @type {import("prettier").Config}
 */
const config = {
  printWidth: 100,
  plugins: [
    "@ianvs/prettier-plugin-sort-imports",
    "prettier-plugin-tailwindcss", // must stay last
  ],
  importOrder: [
    "<BUILTIN_MODULES>",
    "^react(-dom)?(/.*)?$",
    "^next(/.*)?$",
    "<THIRD_PARTY_MODULES>",
    "",
    "^@nargold/(.*)$",
    "",
    "^@/(.*)$",
    "",
    "^[.]",
  ],
  importOrderTypeScriptVersion: "5.9.3",
  // uikit has no `@import "tailwindcss"`; its classes are compiled by the apps
  tailwindStylesheet: "./apps/panel/app/globals.css",
  tailwindFunctions: ["cn", "cva", "clsx"],
  overrides: [
    {
      files: "apps/landing/**",
      options: { tailwindStylesheet: "./apps/landing/app/globals.css" },
    },
    {
      files: ["**/tsconfig*.json", "**/*.jsonc"],
      options: { trailingComma: "none" },
    },
  ],
};

export default config;
