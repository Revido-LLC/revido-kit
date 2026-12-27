import {clampToSrgb, renderTokensCss} from '@revido/kit/tokens';
import {fontById, fontPackage} from './fonts';
import {themeFromLook, themeValues, type Look} from './model';

/** The theme's name as code: `Spoke Workshop` is `spoke-workshop`. */
export const themeId = (name: string) => name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'my-theme';

/** The `createTheme()` call for a look: what to paste into an app. */
export function themeCode(look: Look, name = ''): string {
  const written = (value: unknown): string => Array.isArray(value) ? `[${value.map(written).join(', ')}]` : typeof value === 'object' && value !== null
    ? `{ ${Object.entries(value).map(([key, entry]) => `${key}: ${written(entry)}`).join(', ')} }`
    // Quotes inside a font list read better in single quotes.
    : typeof value === 'string' && value.includes('"') ? `'${value}'` : JSON.stringify(value);
  const lines = Object.entries(themeValues(look)).map(([group, value]) => `  ${group}: ${written(value)},`);
  return ['createTheme({', `  name: ${JSON.stringify(themeId(name))},`, ...lines, '});'].join('\n');
}

/** What an app needs besides the theme itself, or null. */
function fontStep(look: Look): string | null {
  const id = look['font.sans'];
  const pack = fontPackage(id);
  return pack && `Add its font, ${fontById(id)!.label}: install ${pack} and import it once where the app starts.`;
}

/** Everything an agent needs to use a theme, without a question back. */
export function agentText(look: Look, name: string, link: string): string {
  const font = fontStep(look);
  return [
    'Use this theme for our @revido/kit app.',
    `Look at it first: ${link}`,
    '',
    themeCode(look, name),
    '',
    ...(font ? [font] : []),
    'How to apply it: "Applying a theme" in the Kit\'s theming guide (skills/revido-kit/references/theming.md in the package).',
    'Then check one screen in light and dark.',
  ].join('\n');
}

export function codeText(look: Look, name: string): string {
  const pack = fontPackage(look['font.sans']);
  return ["import { createTheme } from \"@revido/kit/tokens\";", ...(pack ? [`import "${pack}"; // where the app starts`] : []), '', `export const theme = ${themeCode(look, name)}`].join('\n');
}

/** The script that writes a theme to a stylesheet, as in the quickstart. */
export const scriptText = (look: Look, name = '', kit = '@revido/kit') => [
  '// scripts/kit-theme.mjs, run with: node scripts/kit-theme.mjs',
  'import { writeFileSync } from "node:fs";',
  `import { clampToSrgb, createTheme, renderTokensCss } from "${kit}/tokens";`,
  '',
  `const theme = ${themeCode(look, name)}`,
  '// Next to your global stylesheet:',
  'writeFileSync("src/app/kit-theme.css", renderTokensCss([theme], clampToSrgb));',
].join('\n');
export const importText = (kit = '@revido/kit') => `/* src/app/globals.css */\n@import "tailwindcss";\n@import "${kit}/css";\n@import "./kit-theme.css";`;

/** The stylesheet an app imports after `@revido/kit/css`. The link in it opens the theme here again, exactly. */
export function cssText(look: Look, name: string, link: string): string {
  const font = fontStep(look);
  return [`/* Change it: ${link} */`, ...(font ? [`/* ${font} */`] : []), renderTokensCss([themeFromLook(look, themeId(name))], clampToSrgb)].join('\n');
}

/** The theme as data, for app settings: `createTheme()` takes it as it is. */
export const jsonText = (look: Look, name: string) => JSON.stringify({name: themeId(name), ...themeValues(look)}, null, 2);
