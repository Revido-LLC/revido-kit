import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import registry from '@revido/kit/registry.json';
import {describe, expect, it} from 'vitest';
import {workflowExamples} from '../../examples/workflow-examples';
import coverage from './fonts/coverage.json';
import {cardText, shareCardAlt, shareCardPath, shareCards} from './cards';
import {POSTERS} from './posters';
import {titleSize} from './render';
import {generateStaticParams} from '../../../app/og/[card]/route';

describe('share cards', () => {
  const cards = shareCards();

  it('gives every component page and every example page its own card', () => {
    const ids = new Set(cards.map(card => card.id));
    for (const component of registry.components) expect(ids.has(`components-${component.slug}`), component.slug).toBe(true);
    for (const example of workflowExamples) expect(ids.has(`examples-${example.slug}`), example.slug).toBe(true);
    for (const page of ['home', 'colors', 'components', 'examples', 'docs', 'build']) expect(ids.has(page), page).toBe(true);
  });

  it('uses unique, URL-safe ids that the static route writes as .png files', () => {
    const ids = cards.map(card => card.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/);
    expect(generateStaticParams()).toEqual(ids.map(id => ({card: `${id}.png`})));
    expect(shareCardPath('components-button')).toBe('/og/components-button.png');
  });

  it('keeps descriptions short enough for three lines and alt text that names the site', () => {
    for (const card of cards) {
      expect(card.description.length, card.id).toBeLessThanOrEqual(150);
      expect(shareCardAlt(card)).toContain(card.title);
      expect(shareCardAlt(card)).toMatch(/kit\.revido\.co$/);
    }
  });

  it('draws every title as large as it fits: a short name fills the card, a long one is never cut off', () => {
    expect(titleSize('Button')).toBe(208);
    for (const card of cards) {
      const size = titleSize(card.title, card.lines);
      const longest = Math.max(...(card.lines ?? card.title.split(/\s+/)).map(text => text.length));
      // 1200 minus the edges. Half the font size is the measured average width of a letter.
      expect(size * 0.5 * longest, card.id).toBeLessThanOrEqual(1072);
      // Shown 360px wide in a chat, a title is still at least as large as body text.
      expect(size * 0.3, card.id).toBeGreaterThanOrEqual(20);
      if (card.lines) expect(card.lines.join(' '), card.id).toBe(card.title);
    }
  });

  it('uses poster colors whose ink is readable on them, and the same values as the site', () => {
    const css = readFileSync(fileURLToPath(new URL('../../../app/globals.css', import.meta.url)), 'utf8');
    const luminance = (hex: string) => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16) / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4).reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index]!, 0);
    for (const [name, {ground, ink, shade}] of Object.entries(POSTERS)) {
      expect(css).toContain(`--poster-${name}: ${ground}; --poster-${name}-ink: ${ink};`);
      for (const back of [ground, shade]) {
        const [light, dark] = [luminance(back), luminance(ink)].sort((a, b) => b - a) as [number, number];
        expect((light + .05) / (dark + .05), `${name} on ${back}`).toBeGreaterThan(4.5);
      }
    }
  });

  it('only uses characters the card fonts can draw, so the build never fetches fonts over the network', () => {
    const covered = (font: keyof typeof coverage) => new Set(coverage[font]);
    const inter = [covered('inter-500'), covered('inter-640')];
    const bricolage = covered('bricolage-760');
    const missing = (text: string, fonts: Set<number>[]) => [...text].filter(ch => fonts.some(font => !font.has(ch.codePointAt(0)!)));
    for (const card of cards) {
      expect(missing(card.kicker + card.description, inter), card.id).toEqual([]);
      expect(missing(card.title, [bricolage]), card.id).toEqual([]);
    }
    expect(cardText('Open the \u22ef menu')).toBe('Open the \u00b7\u00b7\u00b7 menu');
  });
});
