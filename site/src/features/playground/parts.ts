/** Names a person would use where the component's own name is not one, and parts that are not components themselves. */
const NAMES: Record<string, string> = {
  'app-frame': 'App shell', 'app-frame-content': 'Page', 'stage-page': 'Page', 'conversation-row': 'Conversation', conversation: 'Open conversation', 'thread-header': 'Conversation header',
  'composer-surface': 'Reply box', 'chat-composer-shell': 'Reply box', 'editor-composer': 'Reply box', 'count-chip': 'Counter', 'sidebar-item': 'Menu item', 'chat-thread': 'Messages', 'chat-thread-frame': 'Messages',
  'chat-day-separator': 'Day', 'list-view': 'List', 'data-table': 'Table', 'input-group': 'Field', input: 'Field', textarea: 'Field', 'search-field': 'Search field', 'select-trigger': 'Select',
  combobox: 'Field', 'multi-combobox': 'Field', 'date-control': 'Date field', 'time-field-control': 'Time field', 'sidebar-panel': 'Sidebar', 'sheet-panel': 'Side panel', sheet: 'Side panel', peek: 'Side panel', popover: 'Popover', 'menu-popover': 'Menu', 'table-row': 'Table row', 'table-head': 'Table heading', tab: 'Tab', kbd: 'Key',
  'segmented-control': 'Tabs', 'segmented-control-option': 'Tab', 'one-time-code-box': 'Code box', 'calendar-cell': 'Day', 'switch-track': 'Switch', 'filter-chip': 'Filter', 'stat-card': 'Number card', 'icon-tile': 'Icon', 'email-message': 'Email',
};
/** Components that are never what someone means to style: they only place or label other things. */
const PASSED = new Set(['icon', 'icon-badge', 'kit-provider', 'kit-theme-scope', 'kit-viewport-scope', 'slot', 'overlay-host', 'link', 'label', 'field-label', 'page-provider', 'sidebar-provider', 'sidebar-content', 'sidebar-group', 'option', 'option-item-content', 'option-leading-content', 'checkbox-indicator', 'spinner']);
/** The pieces a component is built from. Someone means the card, not its header. */
const PIECE = /-(header|title|description|body|content|footer|action|actions|group|section|separator|trigger|provider|image|fallback|label|icon|end|close)$/;
const PARTS = new Set(Object.keys(NAMES));
/** The page hands over the names of the Kit's components: the registry they come from is 1.5 MB, too much for a browser. */
export function addParts(slugs: Iterable<string>) {
  for (const slug of slugs) if (!PASSED.has(slug) && !PIECE.test(slug)) PARTS.add(slug);
}

const VARIANTS = new Set(['primary', 'secondary', 'outline', 'ghost', 'quiet', 'destructive', 'link']);
const sentence = (words: string) => words[0]!.toUpperCase() + words.slice(1).replaceAll('-', ' ');

/** Whether an element is something a person can choose. */
export const isPart = (element: Element): boolean => PARTS.has(element.getAttribute('data-slot') ?? '');

export function partName(element: Element): string {
  const slot = element.getAttribute('data-slot') ?? '';
  const variant = element.getAttribute('data-variant') ?? '';
  if (slot === 'button') return VARIANTS.has(variant) ? `${sentence(variant)} button` : 'Button';
  if (slot === 'chat-bubble') return element.getAttribute('data-bubble') === 'in' ? 'Received message' : 'Sent message';
  return NAMES[slot] ?? sentence(slot);
}
