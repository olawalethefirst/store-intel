import js from "@eslint/js";
import tseslint from "typescript-eslint";

export const webConfig = [
  {
    ignores: [".next/**", "coverage/**"]
  },
  js.configs.recommended,
  ...tseslint.configs.recommended
];

