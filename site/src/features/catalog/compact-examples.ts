/**
 * Examples small enough to stand two in a row: at most 340px wide and 220px high by themselves, with a neighbour that is
 * too. Measured in the browser. An example that is not here keeps the whole width, so a new one is never squeezed;
 * e2e/component-preview.spec.ts fails when one listed here no longer fits.
 */
const COMPACT: Record<string, readonly string[]> = {
  'alert-dialog': ['Asking from code', 'Destructive', 'Hold to confirm', 'Async confirm', 'Leave without saving', 'App-owned persistence'],
  'amount': ['Signs and tones', 'Money, percent and units'],
  'announcement-badge': ['Variants and links', 'One icon inside the lead pill'],
  'attachment-card': ['PDF link', 'Markdown file', 'Image thumbnail', 'Opening card'],
  'attachment-chip': ['Failed upload', 'Sent file cards'],
  'avatar': ['Image with fallback', 'Badge', 'Group', 'Small project team'],
  'badge': ['Notification counts', 'In a row'],
  'bar-chart': ['Projects by status', 'Zero values and formatting', 'No measurements', 'Open invoices by client'],
  'breadcrumbs': ['Short trail', 'Collapsed'],
  'button': ['Toggle (pressed)', 'States', 'Link button in a tooltip', 'Disabled with a reason', 'Pending without disabling', 'Hold to delete'],
  'button-group': ['Row', 'Attached', 'Vertical', 'Gaps', 'Sizes', 'Icon toolbar'],
  'checkbox': ['States', 'With description', 'Group', 'Select all rows', 'Email preferences', 'Check mark without a control'],
  'color-picker': ['Custom color', 'With presets'],
  'combo-box': ['Filtering', 'Async search', 'Error', 'Project owner'],
  'command': ['Commands while loading', 'Client search dialog'],
  'country-flag': ['Sizes', 'Beside a country name'],
  'country-select': ['Controlled ISO code', 'Restricted list with preferred countries'],
  'currency-field': ['Reports while typing', 'Plain unit and own separators'],
  'date-picker': ['Range', 'Range display formats', 'Compact and invalid', 'Report period'],
  'dialog': ['Controlled', 'Layered preview'],
  'disclosure': ['List with count and add', 'Collapsed empty default', 'Disabled add with reason', 'Expanded empty main'],
  'display-options': ['Dutch localization', 'Layout, grouping, ordering and options'],
  'draft-status': ['Prepared reply', 'Dutch'],
  'empty-state': ['Record section with action', 'Expanded empty rail'],
  'field-label': ['Help text', 'Field anatomy', 'Compact control', 'Label for a custom control', 'Hint for a custom control', 'Message for a missing value'],
  'file-preview-dialog': ['Image spotlight', 'Text spotlight', 'Error state', 'Unsupported type'],
  'filter-bar': ['Filter button for a toolbar', 'Applied filters as chips'],
  'icon': ['Tile sizes', 'Named glyphs'],
  'image-viewer': ['Open at a chosen image', 'Controlled'],
  'inline-add-row': ['Create repeatedly', 'Failed draft', 'Full form only', 'Controlled editor'],
  'inline-rich-text': ['Unsupported markup stays text', 'In-app links'],
  'input': ['TextField', 'Label action', 'Units inside the field', 'Joined addons and copy', 'Bare input', 'Compact'],
  'kanban-board': ['Card built from parts', 'Card actions button'],
  'kbd': ['Shortcuts', 'Single keys'],
  'label': ['Required', 'Tone and size', 'With an input', 'Plain label'],
  'link': ['Variants', 'External'],
  'menu': ['Row actions', 'Icon labels', 'Selection', 'Context menu', 'Actions with a submenu', 'Menu at a set position'],
  'model-picker': ['Model choices', 'Medium trigger', 'Different selection', 'Loading'],
  'multi-combo-box': ['Tones and selections', 'Loading and retry'],
  'notice': ['Separate inline action', 'Review action'],
  'number-field': ['Currency (EUR, nl-NL)', 'Units inside the field', 'Quantity with stepper', 'Percentage and validation'],
  'one-time-code-field': ['States', 'Two-factor sign-in'],
  'option': ['Row anatomy and states', 'Compact values'],
  'peek': ['Full width is modal', 'Client summary'],
  'phone-field': ['Dutch default, foreign numbers welcome', 'Controlled E.164 value'],
  'project-card': ['Project metrics', 'Project context'],
  'property-field': ['Stacked label and property icon', 'Compact row and adornment', 'Optional and empty placeholder', 'Property icon and value avatar', 'Narrow property rail', 'Spanning and explicit control association'],
  'property-grid': ['Tracking grid', 'Single column'],
  'property-link': ['Empty and disabled', 'Branch reference'],
  'property-number': ['Suffix and bounds', 'Decimal comma', 'Empty and zero', 'Property icon in the label', 'Disabled', 'Hours logged'],
  'property-select': ['Assignee avatars and Unassigned', 'Labels with colour swatches', 'Custom icons and tones', 'Project and company avatars', 'Due date with plain text values', 'Empty property and placeholder', 'Disabled with reason', 'Searchable people', 'Grouped people with roles', 'Compact icon controls'],
  'property-toggle': ['Off and on with icons', 'Text only', 'Uncontrolled default pressed', 'Disabled with reason', 'Labelled property rail', 'Share with the client'],
  'property-value': ['Leading precedence', 'Centred icon, text and unit', 'No value yet', 'Plain text value'],
  'radio-group': ['Basic', 'With descriptions', 'Horizontal', 'Card options (RadioGroupItem)'],
  'record-section': ['Collapsed empty default', 'Expanded empty main', 'Expanded empty rail', 'Disabled creation with reason'],
  'section-heading': ['Above a list', 'Sizes'],
  'segmented-control': ['View switcher', 'Sizes', 'Icon only', 'Compact on small screens', 'Text only', 'List or board'],
  'select': ['Status with glyphs and sections', 'Icons and descriptions', 'Hand-written sections', 'Invoice status by stage'],
  'separator': ['Horizontal', 'Vertical in a toolbar'],
  'sheet': ['Decision phone sheet', 'Form drawer', 'Pickers in a drawer', 'Sides', 'Edit record', 'Non-modal (peek)'],
  'spinner': ['Sizes', 'In a button'],
  'split-button': ['Copy page in docs', 'Save and create a deal', 'Export and merge', 'Main action as a link'],
  'status-icon': ['Custom status hue', 'Icon only'],
  'step-dots': ['Variants and framed', 'Named labels'],
  'switch': ['Compact rail settings', 'Settings row'],
  'tabs': ['Secondary navigation', 'With overflow', 'With panels', 'Sizes and icons'],
  'textarea': ['Default', 'Rows'],
  'time-field': ['Labelled time', 'Granularity'],
  'toaster': ['Kinds', 'Undo'],
  'toolbar': ['Filter bar', 'Editor formatting', 'Gantt zoom', 'Actions in two groups'],
  'tooltip': ['Icon buttons', 'What a button will do'],
  'typing-indicator': ['Waiting for a reply', 'Without the mark', 'Custom label', 'Rev working and reduced motion'],
  'work-steps': ['Running', 'Finished', 'Finished with a failed step', 'Thinking'],
};

/** Which examples stand beside another one. A small example without a small neighbour keeps the whole width. */
export function halfWidth(slug: string, names: readonly string[]): boolean[] {
  const compact = new Set(COMPACT[slug]);
  const half = names.map(() => false);
  for (let index = 0; index < names.length - 1; index++) {
    if (compact.has(names[index]!) && compact.has(names[index + 1]!)) {
      half[index] = half[index + 1] = true;
      index++;
    }
  }
  return half;
}
