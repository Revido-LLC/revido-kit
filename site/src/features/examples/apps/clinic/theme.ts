import {createTheme} from '@revido/kit/tokens';

/** Forest green, round corners and roomy rows. The font is Figtree: npm install @fontsource-variable/figtree */
export const theme = createTheme({
  name: 'willow',
  colors: {brand: '#12715B', gray: '#DCE6DC'},
  font: {sans: '"Figtree Variable", ui-sans-serif, system-ui, sans-serif', features: 'normal'},
  radius: {control: 14, card: 24, dialog: 28, button: 9999},
  density: 'comfortable',
  avatar: {color: 'auto'},
  sidebar: {current: 'brand'},
});
