import tsParser from '@typescript-eslint/parser';
import { kitEslint } from '@revido-llc/kit/eslint';

// The site is a consumer of the kit, so it lints with the kit's own
// guardrails: no restyling kit components, no forbidden imports, and the
// Tailwind token restrictions (semantic tokens, not raw scales).
export default [
  { ignores: ['.next/**', 'out/**', 'node_modules/**', 'next-env.d.ts'] },
  {
    languageOptions: {
      parser: tsParser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  ...kitEslint({ tailwindEntry: 'src/app/globals.css', restyle: 'error' }),
];
