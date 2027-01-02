import {createTheme} from '@revido/kit/tokens';

/** Rust on warm paper, small corners. The font is Manrope: npm install @fontsource-variable/manrope */
export const theme = createTheme({
  name: 'tally-review',
  colors: {brand: '#A8451F', gray: '#A08F7C'},
  font: {sans: '"Manrope Variable", ui-sans-serif, system-ui, sans-serif', features: 'normal'},
  radius: {control: 5, card: 8, dialog: 10, button: 6, badge: 5},
  shadow: {card: 0, button: 0, control: 0},
});
