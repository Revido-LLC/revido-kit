import {describe, expect, it} from 'vitest';
import {buildCompositionSkeleton, groupPropsBySource, type PropDoc} from './component-doc-helpers';

const prop = (name: string, source?: string): PropDoc => ({name, ...(source ? {source} : {})});

describe('buildCompositionSkeleton', () => {
  it('renders the root on its own when there are no subcomponents', () => {
    expect(buildCompositionSkeleton('Button', [])).toBe('<Button />');
  });

  it('wraps one line per subcomponent in the root', () => {
    expect(buildCompositionSkeleton('Accordion', ['AccordionItem', 'AccordionTrigger']))
      .toBe('<Accordion>\n  <AccordionItem />\n  <AccordionTrigger />\n</Accordion>');
  });

  it('keeps only JSX element names, once, and never the root itself', () => {
    expect(buildCompositionSkeleton('Sidebar', ['Sidebar', 'useSidebar', 'SidebarSection', 'SidebarSection', 'sidebar-content']))
      .toBe('<Sidebar>\n  <SidebarSection />\n</Sidebar>');
  });

  it('falls back to the root when every subcomponent is filtered out', () => {
    expect(buildCompositionSkeleton('Select', ['useSelect'])).toBe('<Select />');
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
