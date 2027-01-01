import {createTheme} from '@revido/kit/tokens';

/** Black and white, so the work brings the color. The font is Geist: npm install @fontsource-variable/geist */
export const theme = createTheme({
  name: 'petal-stem-settings',
  colors: {brand: '#1C1A18', gray: '#83807B'},
  font: {sans: '"Geist Variable", ui-sans-serif, system-ui, sans-serif', features: 'normal'},
  radius: {control: 8, card: 12, dialog: 16, button: 8},
  avatar: {color: 'auto'},
});
