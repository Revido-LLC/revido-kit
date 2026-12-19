"use client";

import { useRouter } from "next/navigation";
import type { KitMessages } from "../lib/messages";
import type { ReactNode } from "react";
import { KitProvider } from "../providers/kit-provider";

/**
 * @revido/kit/next — Next.js App Router adapter.
 *
 * Pre-wires Kit links and `href` buttons to `next/navigation`, so Next apps
 * need no router glue. Everything else in the Kit is framework-agnostic.
 */
export function NextKitProvider({
  children,
  locale,
  messages,
  motion,
}: {
  children: ReactNode;
  locale?: string;
  /** See KitProviderProps.messages. */
  messages?: KitMessages;
  /** See `KitProviderProps.motion`. Default `true`; `false` when the app has its own LazyMotion. */
  motion?: boolean;
}) {
  const router = useRouter();
  return (
    <KitProvider navigate={(href) => router.push(href)} locale={locale} messages={messages} motion={motion}>
      {children}
    </KitProvider>
  );
}

export { NextTopProgressBar, type NextTopProgressBarProps } from "./progress";
export { ThemeScript, getColorModeScript, type ThemeScriptProps } from "./theme-script";
