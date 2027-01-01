import {createKitThemeSnapshot, createTheme, type Mode} from '@revido/kit/tokens';
import {fontTheme} from '../../playground/fonts';

type Options = Parameters<typeof createTheme>[0];
const look = (mode: Mode, font: string | null, options: Options) => createKitThemeSnapshot(createTheme({...options, ...(font ? {font: fontTheme(font)} : {})}), mode);

/** The sample apps at the top of the home page: the same components, each with a theme of its own. */
export const APPS = [
  {
    id: 'projects', label: 'Projects', stage: '#3448D8', ink: '#FFFFFF',
    facts: ['Revido blue', 'Inter', 'Small corners', 'Light'],
    theme: look('light', null, {name: 'trailhead', frame: {inset: 8, radius: 12}, sidebar: {current: 'raised'}, avatar: {color: 'auto'}}),
  },
  {
    id: 'clinic', label: 'Clinic', stage: '#B9E2C4', ink: '#0B3B30',
    facts: ['Forest green', 'Figtree', 'Round corners', 'Roomy'],
    theme: look('light', 'figtree', {name: 'willow', colors: {brand: '#12715B', gray: '#DCE6DC'}, radius: {control: 14, card: 24, dialog: 28, button: 9999}, density: 'comfortable', avatar: {color: 'auto'}, sidebar: {current: 'brand'}}),
  },
  {
    id: 'finance', label: 'Finance', stage: '#CDF25A', ink: '#1B2203',
    facts: ['Lime on black', 'IBM Plex Sans', 'Sharp corners', 'Compact'],
    theme: look('dark', 'ibm-plex-sans', {name: 'tally', colors: {brand: '#C3EC4B', gray: '#8E938A'}, radius: {control: 3, card: 4, dialog: 6, button: 3, badge: 3}, density: 'compact'}),
  },
  {
    id: 'support', label: 'Support', stage: '#FFB79B', ink: '#4A1410',
    facts: ['Raspberry', 'DM Sans', 'Soft corners', 'Light'],
    theme: look('light', 'dm-sans', {name: 'petal', colors: {brand: '#B3264F', gray: '#F0DFD9'}, radius: {control: 10, card: 16, dialog: 20, button: 9999}, avatar: {color: 'auto'}, chat: {outgoing: 'brand'}}),
  },
] as const;
export type AppId = typeof APPS[number]['id'];
