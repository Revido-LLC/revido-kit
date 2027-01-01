import {createTheme} from '@revido/kit/tokens';

/** A clear green and flat cards. The font is Plus Jakarta Sans: npm install @fontsource-variable/plus-jakarta-sans */
export const theme = createTheme({
  name: 'trailhead-monitors',
  colors: {brand: '#157A3C', gray: '#808A84'},
  font: {sans: '"Plus Jakarta Sans Variable", ui-sans-serif, system-ui, sans-serif', features: 'normal'},
  radius: {control: 8, card: 14, dialog: 16, button: 9999},
  shadow: {card: 0},
});
