import type { ComponentProps, HTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";

export interface AppFrameProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  /** App navigation at the starting side, normally a `Sidebar`. */
  sidebar?: ReactNode;
  /** The page, in a column. It scrolls here, unless a `flex-1` child such as PageContent scrolls itself. */
  children: ReactNode;
  /** `main` (default), or `div` inside a page that already has a main landmark. */
  contentAs?: "main" | "div";
  /** Ref of the scrolling content. */
  contentRef?: Ref<HTMLElement>;
  /** Props for the scrolling content, such as an `id` for a skip link. */
  contentProps?: Omit<ComponentProps<"div">, "children" | "ref">;
}

/**
 * The outer layout of an app: navigation beside the content. The theme's `frame` value sets the look. By default
 * the content is edge to edge; with an `inset` it is one raised sheet on the frame background, with its own
 * corners, a soft ring and a shadow. Below `md` the content always fills the screen.
 *
 * Give it a height (`className="h-dvh"`) and put `SidebarProvider` around it. The content scrolls inside the sheet,
 * so sticky headers stick to its top. Use it once per app; not for a panel inside a page (use Card).
 */
export function AppFrame({ sidebar, children, contentAs: Content = "main", contentRef, contentProps, className, ref, ...props }: AppFrameProps) {
  return (
    <div
      ref={ref}
      data-slot="app-frame"
      className={cn(
        // The navigation's own background, so it sits on the frame without a seam.
        "flex min-h-0 min-w-0 flex-1 self-stretch bg-sidebar text-foreground",
        // Lines the sidebar's header up with the top of the sheet; inside the panel, so a peeking sidebar keeps its full height.
        "md:[&>[data-slot=sidebar]>[data-slot=sidebar-panel]]:pt-(--frame-inset)",
        className,
      )}
      {...props}
    >
      {sidebar}
      <div className={cn("flex min-h-0 min-w-0 flex-1 flex-col md:py-(--frame-inset) md:pe-(--frame-inset)", !sidebar && "md:ps-(--frame-inset)")}>
        <Content
          {...contentProps}
          ref={contentRef as Ref<HTMLDivElement>}
          data-slot="app-frame-content"
          className={cn(
            // relative: absolutely positioned descendants (visually hidden inputs) scroll with the content.
            "relative flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto bg-background md:rounded-frame md:shadow-frame",
            // Browsers make a scroll container with nothing focusable in it a Tab stop.
            "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
            contentProps?.className,
          )}
        >
          {children}
        </Content>
      </div>
    </div>
  );
}
