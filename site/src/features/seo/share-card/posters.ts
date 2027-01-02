/**
 * The four poster colors of the site (globals.css, `--poster-*`) as fixed values. Share cards are pictures without CSS,
 * and the search panel stands outside `.site`, where those variables are not set.
 */
export const POSTERS = {
  cobalt: {ground: '#3448d8', ink: '#ffffff', shade: '#2a3bb8'},
  mint: {ground: '#b9e2c4', ink: '#0b3b30', shade: '#a3d3b0'},
  lime: {ground: '#cdf25a', ink: '#1b2203', shade: '#b9de45'},
  coral: {ground: '#ffb79b', ink: '#4a1410', shade: '#f7a283'},
} as const;
export type PosterName = keyof typeof POSTERS;
