import type { ComponentProps, ReactNode } from "react";
import { cn } from "../../lib/cn";

export interface AuthSplitLayoutProps extends Omit<ComponentProps<"div">, "title"> {
  /** Page heading on the form side. The layout renders the page's single h1. */
  title: ReactNode;
  /** One line under the heading that explains the current step. */
  description?: ReactNode;
  /** Logo or product/tenant mark. Shown in the brand panel on wide screens and in the top band on phones. */
  brand: ReactNode;
  /** The panel's message (a tagline and a short paragraph). Wide screens only. */
  tagline?: ReactNode;
  /** Small print at the bottom of the brand panel (copyright). Wide screens only. */
  brandFooter?: ReactNode;
  /**
   * Utilities such as a language or theme switch. On phones they sit in the brand band next to
   * the logo; from `lg` they sit at the top of the form side. Rendered once per placement.
   */
  utilities?: ReactNode;
  /** A notice above everything on the form side (a preview or impersonation mode). */
  notice?: ReactNode;
  /** Links and small print under the form, centred ("No account yet? Create account", terms). */
  footer?: ReactNode;
  /** `primary` (default): the brand colour. `muted`: a quiet surface while the brand is unknown or loading. */
  brandTone?: "primary" | "muted";
  /** `form` (default): a narrow form column. `reading`: a wider column for legal or long text. */
  width?: "form" | "reading";
}

/**
 * Split sign-in frame for branded and white-label apps: a brand panel (logo, tagline, small
 * print) on the brand colour beside the form. On wide screens the panel is a column as high as
 * the viewport, and its content stays in view while a long form scrolls the page. On phones it
 * collapses to a compact top band with the logo and the utilities (language switch). The form
 * side owns the h1, a readable column width and the spacing between title, form and footer.
 *
 * Use for sign-in, sign-up and recovery when the product or tenant brand should lead. For a
 * quiet, unbranded frame use `AuthLayout`; inside an authenticated shell use `Page`.
 */
export function AuthSplitLayout({
  title,
  description,
  brand,
  tagline,
  brandFooter,
  utilities,
  notice,
  footer,
  brandTone = "primary",
  width = "form",
  children,
  className,
  ...props
}: AuthSplitLayoutProps) {
  return (
    <div
      {...props}
      data-slot="auth-split-layout"
      className={cn("flex min-h-dvh min-w-0 flex-col bg-background text-foreground lg:flex-row", className)}
    >
      <aside
        data-slot="auth-split-layout-brand"
        data-tone={brandTone}
        className={cn(
          "shrink-0 lg:w-5/12",
          brandTone === "primary" ? "bg-primary text-primary-foreground" : "bg-background-sunken text-foreground",
        )}
      >
        <div className="flex min-w-0 items-center justify-between gap-4 px-6 py-4 lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:gap-12 lg:p-12">
          <div data-slot="auth-split-layout-logo" className="flex min-w-0 items-center">
            {brand}
          </div>
          {utilities ? (
            <div data-slot="auth-split-layout-utilities" data-placement="band" className="shrink-0 lg:hidden">
              {utilities}
            </div>
          ) : null}
          {tagline ? (
            <div data-slot="auth-split-layout-tagline" className="hidden flex-col gap-4 text-2xl font-semibold leading-tight tracking-tight lg:flex">
              {tagline}
            </div>
          ) : null}
          {brandFooter ? (
            <div data-slot="auth-split-layout-brand-footer" className="hidden text-xs lg:block">
              {brandFooter}
            </div>
          ) : null}
        </div>
      </aside>
      <main data-slot="auth-split-layout-main" className="flex min-w-0 flex-1 flex-col gap-4 px-6 pt-6 pb-5 sm:px-10 lg:px-16 lg:py-8">
        {notice ? <div data-slot="auth-split-layout-notice" className="shrink-0">{notice}</div> : null}
        {utilities ? (
          <div data-slot="auth-split-layout-utilities" data-placement="form" className="hidden shrink-0 items-center justify-end lg:flex">
            {utilities}
          </div>
        ) : null}
        <div className="flex flex-1 items-start justify-center lg:items-center">
          <div
            data-slot="auth-split-layout-column"
            data-width={width}
            className={cn("flex w-full min-w-0 flex-col gap-6", width === "reading" ? "max-w-2xl" : "max-w-md")}
          >
            <div className="flex flex-col gap-2">
              <h1 className="break-words text-2xl font-semibold leading-tight tracking-tight">{title}</h1>
              {description ? <div className="text-sm leading-6 text-foreground-secondary">{description}</div> : null}
            </div>
            <div data-slot="auth-split-layout-content" className="flex min-w-0 flex-col gap-6">
              {children}
            </div>
            {footer ? (
              <footer data-slot="auth-split-layout-footer" className="flex flex-col items-center gap-2 text-center text-sm text-foreground-secondary">
                {footer}
              </footer>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  );
}
