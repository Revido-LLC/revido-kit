import { kitEslint } from "@revido-llc/kit/eslint";

export default [
  {
    files: ["lint-fixture/**/*.tsx"],
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  ...kitEslint({ files: ["lint-fixture/**/*.tsx"], tailwindEntry: "app/globals.css" }),
];
