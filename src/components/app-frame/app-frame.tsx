import type { HTMLAttributes, ReactNode, Ref } from "react";
import { useViewportClass } from "../../lib/viewport-scope";
import { cn } from "../../lib/cn";
import { PageGutterRoot } from "../../lib/page-gutter";

export interface AppFrameProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  /** App navigation at the starting side, normally a `Sidebar`. */
  sidebar?: ReactNode;
  /** The page. It scrolls here, unless a child such as PageContent scrolls itself. */
  children: ReactNode;
  /** `div` inside a page that already has a main landmark. */
  contentAs?: "main" | "div";
  /** Ref of the scrolling content. */
  contentRef?: Ref<HTMLElement>;
  /** The content's `id`, for a skip link. */
  contentId?: string;
}

/**
 * The outer layout of an app: navigation beside the content. The theme's `frame` value sets the look. By default
 * the content is edge to edge; with an `inset` it is one raised sheet on the frame background, with its own
 * corners, a soft ring and a shadow. Below `md` the content always fills the screen. Inside a `KitViewportScope` `md` is
 * the width of that region.
 *
 * It fills a flex parent that has a height (`<div className="flex h-dvh">`), inside `SidebarProvider`. It adds no
 * header or padding of its own. The content scrolls inside the sheet, so sticky headers stick to its top. Use it once per app; not for a panel inside a page (use Card).
 */
export function AppFrame({ sidebar, children, contentAs: Content = "main", contentRef, contentId, className, ref, ...props }: AppFrameProps) {
  const headerInset = useViewportClass("md:[&>[data-slot=sidebar]>[data-slot=sidebar-panel]]:pt-(--frame-inset)", "at-md:[&>[data-slot=sidebar]>[data-slot=sidebar-panel]]:pt-(--frame-inset)");
  const inset = useViewportClass("md:py-(--frame-inset) md:pe-(--frame-inset)", "at-md:py-(--frame-inset) at-md:pe-(--frame-inset)");
  const startInset = useViewportClass("md:ps-(--frame-inset)", "at-md:ps-(--frame-inset)");
  const sheet = useViewportClass("md:rounded-frame md:shadow-frame", "at-md:rounded-frame at-md:shadow-frame");
  return (
    <div
      ref={ref}
      data-slot="app-frame"
      className={cn(
        // The navigation's own background, so it sits on the frame without a seam.
        "flex min-h-0 min-w-0 flex-1 self-stretch bg-sidebar text-foreground",
        // Lines the sidebar's header up with the top of the sheet; inside the panel, so a peeking sidebar keeps its full height.
        headerInset,
        className,
      )}
      {...props}
    >
      {sidebar}
      <div className={cn("flex min-h-0 min-w-0 flex-1 flex-col", inset, !sidebar && startInset)}>
        <Content
          id={contentId}
          ref={contentRef as Ref<HTMLDivElement>}
          data-slot="app-frame-content"
          className={cn(
            // relative: absolutely positioned descendants (visually hidden inputs) scroll with the content.
            "relative flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto bg-background",
            sheet,
            // Browsers make a scroll container with nothing focusable in it a Tab stop.
            "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
          )}
        >
          <PageGutterRoot>{children}</PageGutterRoot>
        </Content>
      </div>
    </div>
  );
}
