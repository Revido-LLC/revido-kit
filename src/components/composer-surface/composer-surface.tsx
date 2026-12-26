"use client";

import { Fragment, type CSSProperties, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "../../lib/cn";
import { touchText } from "../../lib/control-styles";
import { ScrollRegion } from "../../lib/scroll-region";
import { richTextClassName } from "../../lib/rich-text-styles";
import { composerStyle as look } from "../../lib/thread-styles";

export interface ComposerSurfaceProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  ref?: Ref<HTMLDivElement>;
  /** The text. A string becomes paragraphs at each empty line, as in the editor. */
  children: ReactNode;
  /** `raised` floats below a thread or on a page. @default "flat" */
  elevation?: "flat" | "raised";
  /** Above the text: a status line, then up to three rows such as recipients. Rows bring their own lines. */
  header?: ReactNode;
  /** Quiet tools at the start and actions, such as Edit and Send, at the end. */
  footer?: { left?: ReactNode; right?: ReactNode };
  /** Minimum text height in CSS pixels. Give EditorComposer the same. @default 64 */
  minHeight?: number;
  /**
   * Maximum text height; longer text scrolls. CSS pixels, or a CSS length such as `"36dvh"`. Give EditorComposer the
   * same. @default 480 pixels, and at most 40% of the window's height
   */
  maxHeight?: number | string;
}

interface ComposerShellProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  ref?: Ref<HTMLDivElement>;
  "data-slot": string;
  elevation: "flat" | "raised";
  isCompact?: boolean;
  /** Overlays on the sheet: the resize grip and the drop message. */
  overlays?: ReactNode;
  header?: ReactNode;
  /** Keeps the header, and what was typed in it, while it is out of sight. */
  isHeaderHidden?: boolean;
  /** The text region, with anything that belongs right above it. */
  children: ReactNode;
  footer?: { left?: ReactNode; right?: ReactNode };
}

/** The sheet itself, shared by ComposerSurface and EditorComposer. Internal. */
export function ComposerShell({ "data-slot": slot, elevation, isCompact = false, overlays, header, isHeaderHidden, children, footer, className, ref, ...props }: ComposerShellProps) {
  const raised = elevation === "raised";
  return (
    <div {...props} ref={ref} data-slot={slot} data-elevation={elevation} className={cn(look.shell, isCompact ? look.compact : look.roomy, raised ? look.raised : look.flat, className)}>
      {overlays}
      {header != null ? (
        <div data-slot={`${slot}-header`} hidden={isHeaderHidden} className="min-w-0 pb-2">
          {/* Rows wrap and grow; past this height they scroll, so the text below stays in reach on a phone. */}
          {/* The fade is a mask, which also cuts off a focus ring, so the ring is drawn around it. */}
          <div className="rounded-sm has-[>:focus-visible]:ring-2 has-[>:focus-visible]:ring-ring">
            <ScrollRegion skipWhenTabbable className={cn("flex max-h-[min(12rem,30dvh)] flex-col gap-2 overflow-y-auto scrollbar-subtle scroll-fade-y focus-visible:ring-0", raised && look.inset)}>{header}</ScrollRegion>
          </div>
        </div>
      ) : null}
      {children}
      {footer ? (
        <div data-slot={`${slot}-footer`} className={cn("flex flex-wrap items-center gap-1", raised && look.footer)}>
          {/* Tools and actions with no room side by side stand on two rows. */}
          <div className="flex min-w-0 flex-wrap items-center gap-1">{footer.left}</div>
          <div className="flex min-w-0 grow flex-wrap items-center justify-end gap-1">{footer.right}</div>
        </div>
      ) : null}
    </div>
  );
}

/** Leaves room for the conversation above it on a phone and a low window. Internal. */
export const COMPOSER_MAX_HEIGHT = "min(480px, 40dvh)";

/** Height of the text region: it grows with its text between these two. */
export function composerTextHeight(minHeight: number, maxHeight: number | string): CSSProperties {
  return { minHeight, maxHeight };
}

/** Text as the editor lays it out: a paragraph at each empty line, a break at each new line. */
function Paragraphs({ text }: { text: string }) {
  return text.split(/\n{2,}/).map((paragraph, index) => (
    <p key={index} className="m-0 whitespace-break-spaces">{paragraph.split("\n").map((line, at) => <Fragment key={at}>{at > 0 ? <br /> : null}{line}</Fragment>)}</p>
  ));
}

/**
 * The composer's sheet without an editor: a prepared reply as plain text, with Edit and Send. Put an
 * `EditorComposer` with the same `elevation`, `header` and heights in its place to edit it; with
 * `elevation="raised"` nothing moves. It never loads the editor.
 */
export function ComposerSurface({ children, elevation = "flat", header, footer, minHeight = 64, maxHeight = COMPOSER_MAX_HEIGHT, ...props }: ComposerSurfaceProps) {
  const raised = elevation === "raised";
  return (
    <ComposerShell {...props} data-slot="composer-surface" elevation={elevation} header={header} footer={footer}>
      <ScrollRegion skipWhenTabbable data-slot="composer-surface-text" className={cn("overflow-y-auto rounded-sm scrollbar-subtle", raised && look.inset)} style={composerTextHeight(minHeight, maxHeight)}>
        <div dir="auto" className={cn(richTextClassName, touchText, raised && look.readingText)}>{typeof children === "string" ? <Paragraphs text={children} /> : children}</div>
      </ScrollRegion>
    </ComposerShell>
  );
}
