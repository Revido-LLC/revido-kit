import {createKitThemeSnapshot, createTheme, type Theme, type Mode} from '@revido/kit/tokens';
import {theme as clinic} from './apps/clinic/theme';
import {theme as delivery} from './apps/delivery/theme';
import {theme as events} from './apps/event-explorer/theme';
import {theme as finance} from './apps/finance/theme';
import {theme as inbox} from './apps/inbox/theme';
import {theme as invoices} from './apps/invoice-review/theme';
import {theme as monitors} from './apps/monitor-settings/theme';
import {theme as projects} from './apps/projects/theme';
import {theme as settings} from './apps/settings/theme';
import {theme as support} from './apps/support/theme';
import type {WorkflowSlug} from './workflow-examples';

const THEMES: Record<WorkflowSlug, Theme> = {
  projects, clinic, finance, support, inbox, settings, delivery, 'invoice-review': invoices, 'event-explorer': events, 'monitor-settings': monitors,
};
/** The apps whose own look is dark. */
const DARK: readonly WorkflowSlug[] = ['finance', 'event-explorer'];
export const ownMode = (slug: WorkflowSlug): Mode => DARK.includes(slug) ? 'dark' : 'light';

/** `own` is the look of the app, `kit` the Kit without a theme, `other` the own look with light and dark swapped. */
export const LOOKS = ['own', 'kit', 'other'] as const;
export type Look = typeof LOOKS[number];
export const isLook = (value: unknown): value is Look => LOOKS.some(look => look === value);

export function themeOf(slug: WorkflowSlug, look: Look = 'own') {
  const mode = ownMode(slug);
  return createKitThemeSnapshot(look === 'kit' ? createTheme({name: 'kit'}) : THEMES[slug], look === 'other' ? mode === 'light' ? 'dark' : 'light' : look === 'kit' ? 'light' : mode);
}
