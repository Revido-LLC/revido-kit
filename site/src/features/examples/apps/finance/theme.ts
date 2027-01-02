import {createTheme} from '@revido/kit/tokens';

/** Lime on black, sharp corners and compact rows. The font is IBM Plex Sans: npm install @fontsource-variable/ibm-plex-sans */
export const theme = createTheme({
  name: 'tally',
  colors: {brand: '#C3EC4B', gray: '#8E938A'},
  font: {sans: '"IBM Plex Sans Variable", ui-sans-serif, system-ui, sans-serif', features: 'normal'},
  radius: {control: 3, card: 4, dialog: 6, button: 3, badge: 3},
  density: 'compact',
});
