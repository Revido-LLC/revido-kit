/** Shared token-only prose treatment for editing and reading, in either theme. */
export const richTextClassName = [
  "flex flex-col gap-2 text-body leading-relaxed text-foreground outline-none break-words",
  "[&_h1]:pt-4 [&_h1]:text-2xl [&_h1]:font-semibold [&_h1]:tracking-tight",
  "[&_h2]:pt-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight",
  "[&_h3]:pt-2 [&_h3]:text-lg [&_h3]:font-semibold",
  "[&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:flex [&_ol]:flex-col [&_ol]:gap-1 [&_ol]:list-decimal [&_ol]:pl-5",
  "[&_ul[data-type=taskList]]:list-none [&_ul[data-type=taskList]]:pl-0 [&_li[data-type=taskItem]]:flex [&_li[data-type=taskItem]]:items-start [&_li[data-type=taskItem]]:gap-2 [&_li[data-type=taskItem]>div]:min-w-0 [&_li[data-type=taskItem]>div]:flex-1",
  "[&_li[data-type=taskItem]>label]:flex [&_li[data-type=taskItem]>label]:h-[1lh] [&_li[data-type=taskItem]>label]:shrink-0 [&_li[data-type=taskItem]>label]:items-center [&_li[data-type=taskItem]_input]:size-4 [&_li[data-type=taskItem]_input]:accent-primary",
  "[&_blockquote]:py-1 [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-4 [&_blockquote]:text-foreground-secondary",
  "[&_pre]:overflow-x-auto [&_pre]:rounded-card [&_pre]:bg-background-sunken [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-xs",
  "[&_code]:rounded-sm [&_code]:bg-background-sunken [&_code]:px-1 [&_code]:font-mono [&_code]:text-xs [&_pre_code]:bg-transparent [&_pre_code]:p-0",
  "[&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-border [&_td]:p-2 [&_th]:border [&_th]:border-border [&_th]:bg-background-sunken [&_th]:p-2 [&_th]:text-left [&_th]:font-medium",
  "[&_a]:text-primary-text [&_a]:underline [&_a]:underline-offset-2 [&_img]:max-w-full [&_img]:rounded-card [&_hr]:py-2 [&_hr]:border-border",
  "[&_mark]:rounded-sm [&_mark]:bg-warning-subtle [&_mark]:text-foreground",
  "[&_.is-editor-empty:first-child::before]:pointer-events-none [&_.is-editor-empty:first-child::before]:float-left [&_.is-editor-empty:first-child::before]:h-0 [&_.is-editor-empty:first-child::before]:text-foreground-tertiary [&_.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]",
].join(" ");
