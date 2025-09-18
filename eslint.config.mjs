import js from "@eslint/js";
import globals from "globals";
import pluginReact from "eslint-plugin-react";
import { defineConfig } from "eslint/config";

export default defineConfig([
  {
    files: ["**/*.{js,mjs,cjs,jsx}"],
    plugins: { js },
    extends: ["js/recommended"],
    languageOptions: { globals: globals.node },
    rules: {
      "prettier/prettier": "error",
      rules: {
        "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
        eqeqeq: ["error", "always"],
        "no-var": "error",
        "prefer-const": "warn",
        "arrow-spacing": ["error", { before: true, after: true }],
        "no-console": "off",

        "react/react-in-jsx-scope": "off",
        "react/jsx-uses-react": "off",
        "react/jsx-uses-vars": "error",
        "react/prop-types": "off",

        "node/no-unsupported-features/es-syntax": "off",
        "node/no-missing-import": "off",
      },
    },
  },
  pluginReact.configs.flat.recommended,
]);
