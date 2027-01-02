import {describe, expect, it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {elementParts, goodToKnow, groupPropsBySource, importStatement, keyboardRows, leadSentence, splitSentence, withImports, type PropDoc} from './component-doc-helpers';

const prop = (name: string, source?: string): PropDoc => ({name, ...(source ? {source} : {})});

describe('elementParts', () => {
  it('keeps only names that can be an element, once, and never the component itself', () => {
    expect(elementParts('Sidebar', ['Sidebar', 'useSidebar', 'SidebarSection', 'SidebarSection', 'sidebar-content'])).toEqual(['SidebarSection']);
    expect(elementParts('Select', ['useSelect'])).toEqual([]);
  });
});

describe('importStatement', () => {
  it('stays on one line while it is short', () => {
    expect(importStatement(['Button', 'HoldToConfirmButton'], '@revido/kit')).toBe("import { Button, HoldToConfirmButton } from '@revido/kit';");
  });
  it('fills the lines once it gets long', () => {
    const names = ['Dialog', 'DialogTrigger', 'DialogHeader', 'DialogTitle', 'DialogDescription', 'DialogBody', 'DialogFooter', 'DialogClose'];
    const statement = importStatement(names, '@revido/kit');
    expect(statement).toBe("import {\n  Dialog, DialogTrigger, DialogHeader, DialogTitle, DialogDescription,\n  DialogBody, DialogFooter, DialogClose,\n} from '@revido/kit';");
  });
});

describe('withImports', () => {
  const paths = {Button: '@revido/kit', Dialog: '@revido/kit', Editor: '@revido/kit/editor', createDataTableColumnHelper: '@revido/kit'};
  it('imports the Kit names a sample uses, each path once, and leaves the app its own', () => {
    expect(withImports('<Dialog><Button><Trash2 /></Button><Editor /></Dialog>', paths, 'unused'))
      .toBe("import { Dialog, Button } from '@revido/kit';\nimport { Editor } from '@revido/kit/editor';\n\n<Dialog><Button><Trash2 /></Button><Editor /></Dialog>");
    expect(withImports('const helper = createDataTableColumnHelper<Person>();', paths, 'unused')).toMatch(/^import { createDataTableColumnHelper } from/);
  });
  it('falls back to the import of the component, and never adds a second import block', () => {
    expect(withImports('const option = {};', paths, "import type { Option } from '@revido/kit';")).toBe("import type { Option } from '@revido/kit';\n\nconst option = {};");
    expect(withImports('import { Editor } from "x";\n<Editor />', paths, 'unused')).toBe('import { Editor } from "x";\n<Editor />');
  });
});

describe('what the page says about a component', () => {
  it('splits after the first sentence, not after a number or a code name', () => {
    expect(splitSentence('Follows radius.button, 1.5 wide. `Link` is next.')).toEqual({first: 'Follows radius.button, 1.5 wide.', rest: '`Link` is next.'});
  });
  it('cuts a long first sentence at a pause outside brackets', () => {
    expect(leadSentence('A short one. And more.')).toBe('A short one.');
    expect(leadSentence(`Action or styled navigation: bind onPress for actions${', and more'.repeat(10)}.`)).toBe('Action or styled navigation.');
    const open = `Names the page (title: count${', and more'.repeat(10)}).`;
    expect(leadSentence(open)).toBe(open);
  });
  it('tells the rest once: neither the lead nor the description comes back', () => {
    expect(goodToKnow('A data grid. Pass rows.')).toEqual(['Pass rows.']);
    expect(goodToKnow('A data grid. Pass rows.', 'A data grid. Pass\nrows.\n\nMore.')).toEqual(['Pass rows.', 'More.']);
    expect(goodToKnow('A data grid.')).toEqual([]);
  });
  it('keeps every word of every description somewhere on the page', () => {
    for (const component of registry.components) {
      const page = `${leadSentence(component.description)} ${goodToKnow(component.description, 'docs' in component ? component.docs : undefined).join(' ')}`;
      for (const word of component.description.split(/\s+/)) expect(page, component.slug).toContain(word);
    }
  });
});

describe('keyboardRows', () => {
  it('reads keys before a dash', () => {
    expect(keyboardRows(['Enter / Space — activate'])).toEqual([{keys: [{key: 'Enter'}, {text: 'or'}, {key: 'Space'}], action: 'Activate'}]);
  });
  it('reads keys at the start of a sentence', () => {
    expect(keyboardRows(['Escape closes the dialog.', 'Arrow keys: move the corner'])).toEqual([
      {keys: [{key: 'Escape'}], action: 'Closes the dialog.'}, {keys: [{key: 'Arrow keys'}], action: 'Move the corner'},
    ]);
  });
  it('splits two shortcuts in one note and keeps a plain sentence whole', () => {
    expect(keyboardRows(['Tab — move; Enter — open']).map(row => row.action)).toEqual(['Move', 'Open']);
    expect(keyboardRows(['Adds no focus stop.'])).toEqual([{keys: null, action: 'Adds no focus stop.'}]);
  });
});

describe('groupPropsBySource', () => {
  it('splits Kit, React Aria and DOM props, preserving the order inside each group', () => {
    const grouped = groupPropsBySource([
      prop('variant', 'kit'),
      prop('isDisabled', 'react-aria'),
      prop('id', 'dom'),
      prop('size', 'kit'),
      prop('onPress', 'react-aria'),
      prop('className', 'dom'),
    ]);
    expect(grouped.kit.map(item => item.name)).toEqual(['variant', 'size']);
    expect(grouped.reactAria.map(item => item.name)).toEqual(['isDisabled', 'onPress']);
    expect(grouped.dom.map(item => item.name)).toEqual(['id', 'className']);
  });

  it('keeps every group, even when it is empty', () => {
    expect(groupPropsBySource([prop('variant', 'kit')])).toEqual({kit: [prop('variant', 'kit')], reactAria: [], dom: []});
    expect(groupPropsBySource([])).toEqual({kit: [], reactAria: [], dom: []});
  });

  it('treats an unknown or missing source as a Kit prop so nothing is dropped', () => {
    const grouped = groupPropsBySource([prop('mystery', 'somewhere'), prop('plain')]);
    expect(grouped.kit.map(item => item.name)).toEqual(['mystery', 'plain']);
    expect(grouped.reactAria).toEqual([]);
    expect(grouped.dom).toEqual([]);
  });
});

describe('keyboard rows for plain directions', () => {
  it('shows Up and Down as keys', () => {
    expect(keyboardRows(['Up/Down — previous/next message'])[0]?.keys).toEqual([{key: 'Up'}, {text: 'or'}, {key: 'Down'}]);
  });
});
