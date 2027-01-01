import type {ReactNode} from 'react';
import type {JobId} from './component-jobs';

/** A still picture on the stage of a component page, for what the live component cannot show there. */
export interface StagePicture {
  /** `open`: a layer as it looks when it is open, above the real one. `drawing`: in place of a map that needs a key. */
  kind: 'open' | 'drawing';
  /** The gallery group that draws it, or `open` for pictures made for the stage alone, and its name there. */
  from: readonly [group: JobId | 'open', name: string];
  /** Size in pixels, known before the picture loads, so nothing moves. Without a width it takes the whole stage. */
  height: number;
  width?: number;
  /** It fills its box to the edges, so the box cuts its corners round. */
  isFramed?: boolean;
}

const open = (group: JobId | 'open', name: string, width: number, height: number): StagePicture => ({kind: 'open', from: [group, name], width, height});
const framed = (...args: Parameters<typeof open>): StagePicture => ({...open(...args), isFramed: true});
const drawing = (group: JobId, name: string): StagePicture => ({kind: 'drawing', from: [group, name], height: 400, isFramed: true});

const DIALOG = open('layer-on-top', 'dialog', 420, 320);
const SHEET = framed('layer-on-top', 'sheet', 560, 340);
const PEEK = framed('layer-on-top', 'peek', 560, 320);
const MENU = open('layer-on-top', 'menu', 240, 270);
const SELECT = open('collect-input', 'select', 260, 220);
const VIEWER = framed('layer-on-top', 'image-viewer', 480, 280);

/** A part shows the same picture as the component it belongs to: it is easier to find there than on its own. */
const PICTURES: Readonly<Record<string, StagePicture>> = {
  'dialog': DIALOG, 'dialog-body': DIALOG, 'dialog-close': DIALOG, 'dialog-description': DIALOG, 'dialog-footer': DIALOG, 'dialog-header': DIALOG, 'dialog-title': DIALOG, 'dialog-trigger': DIALOG,
  'alert-dialog': open('layer-on-top', 'alert-dialog', 420, 180),
  'sheet': SHEET, 'sheet-body': SHEET, 'sheet-close': SHEET, 'sheet-description': SHEET, 'sheet-footer': SHEET, 'sheet-header': SHEET, 'sheet-title': SHEET,
  'peek': PEEK, 'peek-body': PEEK, 'peek-close': PEEK, 'peek-description': PEEK, 'peek-footer': PEEK, 'peek-header': PEEK, 'peek-title': PEEK,
  'menu': MENU, 'menu-item': MENU, 'menu-section': MENU, 'menu-separator': MENU, 'menu-trigger': MENU, 'submenu-trigger': MENU, 'context-menu': MENU,
  'popover': open('layer-on-top', 'popover', 260, 210), 'popover-trigger': open('layer-on-top', 'popover', 260, 210),
  'hover-card': open('layer-on-top', 'hover-card', 320, 170),
  'tooltip': open('layer-on-top', 'tooltip', 160, 90),
  'attachment-preview': open('chat-and-assistants', 'attachment-preview', 480, 236),
  'image-viewer': VIEWER, 'image-viewer-counter': VIEWER, 'image-viewer-trigger': VIEWER,
  'overlay-host': open('layer-on-top', 'overlay-host', 380, 240),
  'record-peek': framed('layer-on-top', 'record-drawer', 560, 340),
  'file-preview-dialog': open('chat-and-assistants', 'file-preview-dialog', 460, 340),
  'command-dialog': open('navigate', 'command', 480, 330),
  'toaster': open('feedback-and-status', 'toaster', 340, 150),
  'date-picker': open('open', 'date-picker', 300, 410),
  'date-range-picker': open('open', 'date-range-picker', 300, 410),
  'select': SELECT, 'select-item': SELECT, 'select-section': SELECT,
  'combo-box': open('collect-input', 'combo-box', 260, 220),
  'model-picker': open('chat-and-assistants', 'model-picker', 300, 230),

  'map-view': drawing('show-records', 'map-view'),
  'map-marker': drawing('show-records', 'map-marker'),
  'map-route': drawing('show-records', 'map-route'),
  'map-area': drawing('show-records', 'map-area'),
  'map-provider': drawing('show-records', 'map-view'),
  'map-split': drawing('show-records', 'map-split'),
  'map-pin-picker': drawing('collect-input', 'map-pin-picker'),
  'map-area-editor': drawing('collect-input', 'map-area-editor'),
};

export const stagePicture = (slug: string): StagePicture | undefined => Object.hasOwn(PICTURES, slug) ? PICTURES[slug] : undefined;
/** A component that can only be drawn here: its props and examples have nothing live to change. */
export const isDrawnOnly = (slug: string) => stagePicture(slug)?.kind === 'drawing';
export const stagePictureSlugs = Object.keys(PICTURES);

export async function loadStagePicture({from: [group, name]}: StagePicture): Promise<(() => ReactNode) | null> {
  if (group === 'open') return (await import('./showcase/open')).showcase[name] ?? null;
  return (await import('./showcase')).loadShowcase(group, name);
}
