import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {RegistryText} from './registry-text';

const html = (text: string, links?: boolean) => renderToStaticMarkup(createElement(RegistryText, {links, children: text}));

describe('registry text', () => {
  it('renders code ticks as code and leaves plain text alone', () => {
    expect(html('Set `size="sm"` in a `<form>`.')).toBe('Set <code>size=&quot;sm&quot;</code> in a <code>&lt;form&gt;</code>.');
    expect(html('Nothing special.')).toBe('Nothing special.');
  });
  it('keeps an unmatched tick and never interprets HTML', () => {
    expect(html('A ` alone <b>x</b>')).toBe('A ` alone &lt;b&gt;x&lt;/b&gt;');
  });
  it('renders bold text and web links, but only the label inside another link', () => {
    expect(html('The **Filter** trigger')).toBe('The <strong>Filter</strong> trigger');
    expect(html('See [MDN](https://example.com/a#b).')).toMatch(/^See <a [^>]*href="https:\/\/example\.com\/a#b"[^>]*>MDN.*<\/a>\.$/);
    expect(html('See [MDN](https://example.com/a#b).', false)).toBe('See MDN.');
  });
  it('does not turn a script address into a link', () => {
    expect(html('[x](javascript:alert)')).toBe('[x](javascript:alert)');
  });
});
