import {describe, expect, it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {highlight, wrapLongElements, type TokenKind} from './highlight';

const of = (source: string, kind: TokenKind) => highlight(source).filter(token => token.kind === kind).map(token => token.text);

describe('highlight', () => {
  it('colors elements, attributes, strings and keywords', () => {
    const source = 'const [open, setOpen] = useState(false);\n<Button size="sm" onPress={() => setOpen(true)}>Save</Button>';
    expect(of(source, 'tag')).toEqual(['Button', 'Button']);
    expect(of(source, 'attribute')).toEqual(['size', 'onPress']);
    expect(of(source, 'string')).toEqual(['"sm"']);
    expect(of(source, 'keyword')).toEqual(['const', 'false', 'true']);
  });
  it('treats words inside an element as text, apostrophes and keywords included', () => {
    const source = '<p>It\'s for you, don\'t return</p>\n<Kbd />';
    expect(of(source, 'string')).toEqual([]);
    expect(of(source, 'keyword')).toEqual([]);
    expect(of(source, 'tag')).toEqual(['p', 'p', 'Kbd']);
  });
  it('tells a type argument and a comparison from an element', () => {
    expect(of('useState<Person>(a < b)', 'tag')).toEqual([]);
    expect(of('const a = <>{items.map((item) => <Row key={item.id} />)}</>;', 'tag')).toEqual(['Row']);
  });
  it('keeps comments whole', () => {
    expect(of('// app shell, once\n<Page />', 'comment')).toEqual(['// app shell, once']);
  });
  it('gives back the exact source of every example in the registry', () => {
    for (const component of registry.components) for (const example of component.examples) {
      expect(highlight(example.code).map(token => token.text).join(''), `${component.slug}: ${example.name}`).toBe(example.code);
    }
  });
});

describe('wrapLongElements', () => {
  it('gives each attribute of a long element its own line', () => {
    expect(wrapLongElements('<DataTable aria-label="Team members" data={people} columns={columns} pageSize={3} itemLabel="people" stickyFirstColumn />')).toBe(
      '<DataTable\n  aria-label="Team members"\n  data={people}\n  columns={columns}\n  pageSize={3}\n  itemLabel="people"\n  stickyFirstColumn\n/>');
  });
  it('keeps objects and quoted spaces together, and puts the children on their own line', () => {
    expect(wrapLongElements('  <Callout tone="warning" title="Payment is late by two days" action={{ label: "Pay now", onPress }}>Ask for help</Callout>')).toBe(
      '  <Callout\n    tone="warning"\n    title="Payment is late by two days"\n    action={{ label: "Pay now", onPress }}\n  >\n    Ask for help\n  </Callout>');
  });
  it('leaves short lines alone', () => {
    expect(wrapLongElements('<Button size="sm">Save</Button>')).toBe('<Button size="sm">Save</Button>');
  });
});
