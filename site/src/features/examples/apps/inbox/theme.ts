import {createTheme} from '@revido/kit/tokens';

/** Deep teal with a raised sheet. The font is Instrument Sans: npm install @fontsource-variable/instrument-sans */
export const theme = createTheme({
  name: 'trailhead-inbox',
  colors: {brand: '#0F6E78', gray: '#7A868D'},
  font: {sans: '"Instrument Sans Variable", ui-sans-serif, system-ui, sans-serif', features: 'normal'},
  radius: {control: 9, card: 14, dialog: 18, button: 10},
  frame: {inset: 8, radius: 14},
  sidebar: {current: 'raised'},
  avatar: {color: 'auto'},
});
