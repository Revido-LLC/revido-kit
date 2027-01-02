import {createTheme} from '@revido/kit/tokens';

/** Violet on a dark page. The font is Geist: npm install @fontsource-variable/geist */
export const theme = createTheme({
  name: 'trailhead-events',
  colors: {brand: '#7C5CFF', gray: '#7D7A8C'},
  font: {sans: '"Geist Variable", ui-sans-serif, system-ui, sans-serif', features: 'normal'},
  radius: {control: 7, card: 10, dialog: 14, button: 7},
  density: 'compact',
});
