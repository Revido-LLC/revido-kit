/**
 * The only links the Kit renders or navigates to: an in-app path with one leading
 * slash, or an http(s) URL. Anything else (javascript:, data:, protocol-relative
 * //host, backslash tricks) is treated as no link at all.
 */
export function isSafeHref(href: string | undefined | null): href is string {
  return typeof href === "string" && (/^\/(?![/\\])/.test(href) || /^https?:\/\//i.test(href));
}
