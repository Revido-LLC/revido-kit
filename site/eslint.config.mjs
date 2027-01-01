import tsParser from '@typescript-eslint/parser';
import { kitEslint } from '@revido/kit/eslint';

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
  ...kitEslint({ tailwindEntry: 'src/app/globals.css', restyle: 'error', margins: 'error', ownParts: 'error', misuse: 'error' }),
  // Share cards are PNGs drawn at build time by next/og, which reads only inline styles and fixed colours: no CSS,
  // no tokens, no themes. The token rules guard the live UI, which this file never renders.
  { files: ['src/features/seo/share-card/render.tsx'], rules: { 'no-restricted-syntax': 'off' } },
];
