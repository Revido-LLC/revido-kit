"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useIsSSR } from "react-aria";
import { TopProgressBar, type TopProgressBarProps } from "../components/top-progress-bar/top-progress-bar";

export interface NextTopProgressBarProps extends Omit<TopProgressBarProps, "active"> {
  /**
   * Give up after this many ms if the URL never changes (e.g. a link whose
   * click handler cancelled the navigation). Default 10 000.
   */
  timeout?: number;
}

/** Same-origin, same-tab, plain left click on an `<a href>` that changes path or query. */
function isInAppNavigation(event: MouseEvent): boolean {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  const target = event.target;
  if (!(target instanceof Element)) return false;
  const anchor = target.closest("a[href]");
  if (!(anchor instanceof HTMLAnchorElement)) return false;
  if (anchor.closest("[data-no-progress]")) return false;
  if (anchor.target && anchor.target !== "_self") return false;
  if (anchor.hasAttribute("download")) return false;
  const url = new URL(anchor.href, window.location.href);
  if (url.origin !== window.location.origin) return false;
  // Hash-only jumps and links to the current URL don't navigate.
  return url.pathname !== window.location.pathname || url.search !== window.location.search;
}

function Tracker({ timeout = 10_000, ...props }: NextTopProgressBarProps) {
  const pathname = usePathname();
  const search = useSearchParams()?.toString();
  const [active, setActive] = useState(false);
  const isSSR = useIsSSR();

  // A committed URL change ends the navigation.
  useEffect(() => {
    setActive(false);
  }, [pathname, search]);

  // Capture phase: Next's <Link> (and Kit links) call preventDefault in their
  // own handlers, so we must see the click first.
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (isInAppNavigation(event)) setActive(true);
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => setActive(false), timeout);
    return () => clearTimeout(timer);
  }, [active, timeout]);

  // This boundary hydrates after the page around it. An overlay that is open on
  // load has by then marked everything behind it `inert`, and React reports that
  // attribute as a mismatch. An idle bar shows nothing, so the server sends no
  // element and there is nothing to mark before hydration.
  if (isSSR) return null;

  return <div className="pointer-events-none fixed inset-x-0 top-0 z-toast"><TopProgressBar active={active} {...props} /></div>;
}

/**
 * Next.js App Router progress bar: starts when the user clicks an in-app link
 * (Next `<Link>`, Kit `Link`, `href` Buttons — any same-origin `<a>`) and
 * finishes when `usePathname()`/`useSearchParams()` change. Mount once in the
 * root layout. Links inside an element with `data-no-progress` (e.g. design-system demos whose links don't navigate) are ignored.
 *
 * Programmatic `router.push()` is not detected (Next exposes no hook); render
 * a `<TopProgressBar active>` yourself for those flows.
 */
export function NextTopProgressBar(props: NextTopProgressBarProps) {
  // useSearchParams needs a Suspense boundary to keep static rendering.
  return (
    <Suspense fallback={null}>
      <Tracker {...props} />
    </Suspense>
  );
}
