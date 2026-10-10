"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { KitProvider } from "../providers/kit-provider";

/**
 * @revido-llc/kit/next — Next.js App Router adapter.
 *
 * Pre-wires Kit links and `href` buttons to `next/navigation`, so Next apps
 * need no router glue. Everything else in the Kit is framework-agnostic.
 */
export function NextKitProvider({ children, locale }: { children: ReactNode; locale?: string }) {
  const router = useRouter();
  return (
    <KitProvider navigate={(href) => router.push(href)} locale={locale}>
      {children}
    </KitProvider>
  );
}

export { NextTopProgressBar, type NextTopProgressBarProps } from "./progress";
