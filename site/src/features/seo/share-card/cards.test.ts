import registry from '@revido/kit/registry.json';
import {describe, expect, it} from 'vitest';
import {workflowExamples} from '../../examples/workflow-examples';
import coverage from './fonts/coverage.json';
import {cardText, importLines, shareCardAlt, shareCardPath, shareCards} from './cards';
import {codeSize, titleSize} from './render';
import {generateStaticParams} from '../../../app/og/[card]/route';

describe('share cards', () => {
  const cards = shareCards();

  it('gives every component page and every example page its own card', () => {
    const ids = new Set(cards.map(card => card.id));
    for (const component of registry.components) expect(ids.has(`components-${component.slug}`), component.slug).toBe(true);
    for (const example of workflowExamples) expect(ids.has(`examples-${example.slug}`), example.slug).toBe(true);
    for (const page of ['components', 'examples', 'docs', 'build']) expect(ids.has(page), page).toBe(true);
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

  it('sizes a title by its longest word so names that cannot wrap still fit the column', () => {
    expect(titleSize('Button')).toBe(112);
    const long = titleSize('ConversationOutlineButton');
    expect(long * 0.5 * 'ConversationOutlineButton'.length).toBeLessThanOrEqual(720);
    for (const card of cards) {
      const longestWord = Math.max(...card.title.split(/\s+/).map(word => word.length));
      expect(titleSize(card.title) * 0.5 * longestWord, card.id).toBeLessThanOrEqual(720);
    }
  });

  it('prints imports the way Prettier does and shrinks code text for long names', () => {
    const text = (name: string) => importLines(name).map(line => line.map(token => token.text).join(''));
    expect(text('Button')).toEqual(['import { Button }', 'from "@revido/kit"']);
    expect(text('ConversationOutlineButton')).toEqual(['import {', '  ConversationOutlineButton', '} from "@revido/kit"']);
    expect(codeSize(importLines('Button'))).toBe(19);
    expect(codeSize(importLines('ConversationOutlineButton'))).toBeLessThan(19);
  });

  it('only uses characters the card fonts can draw, so the build never fetches fonts over the network', () => {
    const covered = (font: keyof typeof coverage) => new Set(coverage[font]);
    const inter = [covered('inter-500'), covered('inter-640')];
    const bricolage = covered('bricolage-760');
    const missing = (text: string, fonts: Set<number>[]) => [...text].filter(ch => fonts.some(font => !font.has(ch.codePointAt(0)!)));
    for (const card of cards) {
      expect(missing([card.eyebrow, card.description, ...card.code.flat().map(token => token.text)].join(''), inter), card.id).toEqual([]);
      expect(missing(card.title + (card.kicker ?? ''), [bricolage]), card.id).toEqual([]);
    }
    expect(cardText('Open the \u22ef menu')).toBe('Open the \u00b7\u00b7\u00b7 menu');
  });
});
