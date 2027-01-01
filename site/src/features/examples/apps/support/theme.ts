import {createTheme} from '@revido/kit/tokens';

/** Raspberry and soft corners. The font is DM Sans: npm install @fontsource-variable/dm-sans */
export const theme = createTheme({
  name: 'petal',
  colors: {brand: '#B3264F', gray: '#F0DFD9'},
  font: {sans: '"DM Sans Variable", ui-sans-serif, system-ui, sans-serif', features: 'normal'},
  radius: {control: 10, card: 16, dialog: 20, button: 9999},
  avatar: {color: 'auto'},
  chat: {outgoing: 'brand'},
});
