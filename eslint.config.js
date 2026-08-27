import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import noRawPalette from "./eslint-rules/no-raw-palette.js";

const computis = {
  rules: { "no-raw-palette": noRawPalette },
};

export default [
  {
    ignores: [
      "dist/**",
      "node_modules/**",
      "client/components/ui/**", // vendored shadcn primitives
    ],
  },
  {
    files: ["client/**/*.{ts,tsx}"],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        ecmaFeatures: { jsx: true },
      },
      globals: { ...globals.browser },
    },
    plugins: { computis },
    // Deliberately minimal. This config exists for ONE job: keep raw palette
    // literals from accruing. Broad style rules would bury that signal in noise
    // and are not part of the agreed scope.
    rules: {
      "computis/no-raw-palette": "error",
    },
  },
];

// Keep the recommended sets importable for a later phase without enabling them now.
export const available = { js, tseslint };
