/**
 * The look of a conversation screen, in one place: the row in the list, its loading placeholder, the
 * header above the thread, the centred column and the raised composer. Change a value here, not in a part.
 */

/** Three 20px lines beside a 40px avatar: two lines stand exactly as tall as the avatar. */
export const conversationRowStyle = {
  list: "flex flex-col gap-0.5",
  row: "flex items-start gap-3 rounded-[calc(var(--radius-card)*1.5)] p-3",
  leading: "flex h-(--size-step-10) shrink-0 items-center",
  line: "h-(--size-step-5)",
  title: "text-sm",
  time: "text-xs text-foreground-tertiary tabular-nums",
  preview: "text-sm",
  reply: "gap-1.5 pt-1 text-body text-foreground-tertiary",
  value: "font-semibold text-foreground tabular-nums",
  noticeTone: { neutral: "", warning: "text-warning", danger: "text-destructive" },
} as const;

/** 64px tall with a 36px avatar. Without room for the name the actions take a second row, and with very large text on a phone the avatar goes. */
export const threadHeaderStyle = {
  root: "border-b border-border-subtle",
  bar: "min-h-(--size-step-16) gap-2 px-4 py-2 md:gap-3 md:px-6",
  avatar: "[&>[data-slot=avatar]]:size-(--size-step-9)",
  line: "h-(--size-step-5)",
  title: "text-reading leading-5 font-semibold text-foreground",
  description: "text-body text-foreground-tertiary",
} as const;

/** A 784px column. Text keeps 32px at each side and the composer 24px, so its edge sits just outside the text. */
export const threadColumn = {
  gutter: "px-4 md:px-8",
  text: "max-w-[calc(49rem-4rem)]",
  footer: "max-w-[calc(49rem-3rem)]",
} as const;

/**
 * The composer's sheet, with and without an editor in it. Raised: icon buttons carry their own inset, so the
 * text sits 8px further in and lines up with the icons.
 */
export const composerStyle = {
  shell: "relative min-w-0 bg-background-raised text-body transition-[box-shadow] duration-(--duration-fast)",
  compact: "px-3 pt-2 pb-1",
  roomy: "px-4 pt-3 pb-2",
  flat: "rounded-dialog border border-border shadow-card focus-within:border-ring focus-within:ring-2 focus-within:ring-ring focus-within:shadow-popover",
  raised: "composer-raised p-3",
  inset: "px-2 pt-1",
  footer: "pt-3 [&>*]:min-h-control-height-md",
  readingText: "text-reading leading-6 composer-glyphs pointer-coarse:text-base pointer-coarse:leading-6",
  /** The same, for the text inside the editor. */
  editorReadingText: "[&_.tiptap]:text-reading [&_.tiptap]:leading-6 [&_.tiptap]:composer-glyphs pointer-coarse:[&_.tiptap]:text-base pointer-coarse:[&_.tiptap]:leading-6",
} as const;
