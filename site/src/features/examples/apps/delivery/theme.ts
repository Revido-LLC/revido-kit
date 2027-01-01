import {createTheme} from '@revido/kit/tokens';

/** Strong orange and large controls, for use outside. The font is Atkinson Hyperlegible: npm install @fontsource-variable/atkinson-hyperlegible-next */
export const theme = createTheme({
  name: 'petal-stem-delivery',
  colors: {brand: '#C2410C', gray: '#8A8480'},
  font: {sans: '"Atkinson Hyperlegible Next Variable", ui-sans-serif, system-ui, sans-serif', features: 'normal'},
  radius: {control: 12, card: 18, dialog: 24, button: 14},
  density: 'comfortable',
  avatar: {color: 'auto'},
});
