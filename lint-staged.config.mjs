/** @type {import("lint-staged").Configuration} */
export default {
  "*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}": [
    "eslint --fix --cache --cache-strategy content --no-warn-ignored --max-warnings 0 --pass-on-unpruned-suppressions",
    "prettier --write",
  ],
  "*.{json,jsonc,md,mdx,css,yml,yaml,html}": "prettier --write",
};
