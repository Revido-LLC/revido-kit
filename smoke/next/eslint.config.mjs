import { kitEslint } from "@revido/kit/eslint";

export default [
  {
    files: ["lint-fixture/**/*.tsx"],
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  ...kitEslint({ files: ["lint-fixture/**/*.tsx"], tailwindEntry: "app/globals.css" }),
];
