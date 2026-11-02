/**
 * Motion presets for `motion/react` springs (panels, dialogs, peek).
 * CSS transitions use the duration/ease tokens instead.
 */
export const springs = {
  /** Peek panel and sheets sliding in. */
  panel: { type: "spring", visualDuration: 0.28, bounce: 0.12 },
  /** Dialogs scaling in. */
  dialog: { type: "spring", visualDuration: 0.22, bounce: 0.08 },
  /** Small elements: indicators, chips. */
  snappy: { type: "spring", visualDuration: 0.16, bounce: 0.1 },
} as const;

export type SpringName = keyof typeof springs;
