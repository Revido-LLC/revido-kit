import type { ComponentProps, ReactNode } from "react";
import { cn } from "../../lib/cn";

export interface AuthLayoutProps extends Omit<ComponentProps<"main">, "title"> {
  /** Page heading: the page's single h1, unless `headingLevel` says otherwise. */
  title: ReactNode;
  /** Title level. Use 2–6 when embedding the layout inside another page. An embedded layout is a plain div; keep it inside that page's main. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Short context above the heading, such as “Get started”. */
  eyebrow?: ReactNode;
  /** Explain the current step, rather than repeating general product copy. */
  description?: ReactNode;
  /** Product identity and utilities, such as a theme switch. */
  header?: ReactNode;
  /**
   * `split` (default) puts the title beside the content on wide screens. `centered` keeps both in one column in the middle
   * at every width, for a short form without an `aside`.
   */
  layout?: "split" | "centered";
  /** Where the title and content stand when the layout is higher than they are, as with `className="min-h-dvh"`. @default "center" */
  verticalAlign?: "center" | "top";
  /** Optional supporting content, visible beside the form on wide screens. Only with the `split` layout. */
  aside?: ReactNode;
  /** Optional reassurance or legal links below the content. Stays at the bottom of a layout that is as high as the screen: `className="min-h-dvh"`. */
  footer?: ReactNode;
}

/**
 * Responsive frame for sign-in, recovery and workspace setup outside an app
 * shell. Owns readable widths, heading hierarchy and the gap between form
 * panels, including conditional error/choice panels. Keep product copy and
 * authentication in the app. Use Page inside an authenticated app shell.
 */
export function AuthLayout({
  title,
  headingLevel = 1,
  eyebrow,
  description,
  header,
  layout = "split",
  verticalAlign = "center",
  aside,
  footer,
  children,
  className,
  ...props
}: AuthLayoutProps) {
  const Heading = `h${headingLevel}` as const;
  // Both take the same props; the cast keeps the ref typed as it is for <main>.
  const Root = (headingLevel === 1 ? "main" : "div") as "main";
  const isSplit = layout === "split";
  return (
    <Root
      {...props}
      data-slot="auth-layout"
      data-layout={layout}
      className={cn(
        "flex min-w-0 flex-col bg-background-canvas p-4 text-foreground sm:p-6",
        className,
      )}
    >
      {header ? (
        <header
          data-slot="auth-layout-header"
          className="flex min-w-0 items-center justify-between gap-4"
        >
          {header}
        </header>
      ) : null}
      <div
        data-slot="auth-layout-body"
        className={cn("grid w-full min-w-0 max-w-5xl flex-1 self-center justify-items-center gap-8 py-8 sm:py-12", verticalAlign === "top" ? "content-start" : "content-center", isSplit && "lg:grid-cols-2 lg:gap-16", isSplit && verticalAlign === "center" && "lg:items-center")}
      >
        <div
          data-slot="auth-layout-intro"
          className="flex w-full min-w-0 max-w-md flex-col gap-3"
        >
          {eyebrow ? (
            <p className="m-0 text-xs font-medium text-primary-text">{eyebrow}</p>
          ) : null}
          <Heading className="m-0 break-words text-2xl font-semibold leading-tight tracking-tight">
            {title}
          </Heading>
          {description ? (
            <div className="text-sm leading-6 text-foreground-secondary">
              {description}
            </div>
          ) : null}
          {aside && isSplit ? (
            <div data-slot="auth-layout-aside" className="hidden pt-4 lg:block">
              {aside}
            </div>
          ) : null}
        </div>
        <div
          data-slot="auth-layout-content"
          className="flex w-full min-w-0 max-w-md flex-col gap-6"
        >
          {children}
        </div>
      </div>
      {footer ? (
        <footer
          data-slot="auth-layout-footer"
          className={cn("w-full min-w-0 self-center text-xs text-foreground-tertiary", isSplit ? "max-w-5xl" : "max-w-md")}
        >
          {footer}
        </footer>
      ) : null}
    </Root>
  );
}
