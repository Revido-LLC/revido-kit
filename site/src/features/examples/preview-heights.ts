import type {CSSProperties} from 'react';

/**
 * Height in px, without the padding around it, of each live preview taller than the box every preview gets. A preview
 * loads after the page, so the page keeps this much room free and what stands below does not move. Two numbers are the
 * height on a wide screen and on a phone, for a preview that stacks its parts there.
 * `site/e2e/component-preview.spec.ts` names a component whose preview has outgrown its room, with the height it needs.
 */
const PREVIEW_HEIGHTS: Record<string, number | readonly [wide: number, phone: number]> = {
  accordion: 148,
  'address-fields': 252,
  'app-frame': 384,
  'auth-layout': 165,
  'bar-chart': 209,
  'bulk-action-bar': 169,
  calendar: 277,
  card: 143,
  'chat-thread': 146,
  'checkbox-group': 153,
  'collapsible-card': 171,
  'combo-chart': 245,
  conversation: 161,
  'conversation-empty': 279,
  'data-grid': 256,
  'data-table': 268,
  editor: 147,
  'editor-composer': 118,
  'editor-provider': 200,
  'email-message': 130,
  'email-thread': 202,
  'empty-state': 133,
  'file-drop-zone': 211,
  'file-preview': 257,
  'grouped-bar-chart': 241,
  'kit-viewport-scope': 123,
  'map-area': 385,
  'map-area-editor': 513,
  'map-marker': 321,
  'map-pin-picker': 481,
  'map-provider': 321,
  'map-route': 513,
  'map-split': 641,
  'map-view': 321,
  'radio-card': 233,
  'review-row': 145,
  'setup-checklist': 398,
  'stacked-bar-chart': 241,
  'stat-card': 147,
  'time-slot-picker': 200,
  'weekly-hours-editor': [382, 582],
};

/** The style that keeps the room free. */
export function previewHeight(slug: string): CSSProperties | undefined {
  const height = PREVIEW_HEIGHTS[slug];
  if (!height) return undefined;
  const [wide, phone] = typeof height === 'number' ? [height, height] : height;
  return {'--preview-height-wide': `${wide}px`, '--preview-height-phone': `${phone}px`} as CSSProperties;
}
