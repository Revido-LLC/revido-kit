"use client";

import { Button as AriaButton } from "react-aria-components";
import { useKitMessages } from "../providers/kit-messages";

/** A failed search with a retry, inside a React Aria combo box. @internal */
export function LoadFailure({ message, isDisabled, onRetry }: { message: string; isDisabled: boolean; onRetry: () => void }) {
  const t = useKitMessages();
  return <div role="alert" className="flex items-center gap-2 text-xs text-destructive">{message}
    <AriaButton slot={null} isDisabled={isDisabled} onPress={onRetry}
      className="rounded-button px-1.5 underline outline-none transition-[background-color] duration-(--duration-fast) ease-standard motion-reduce:transition-none hover:bg-background-hover pressed:bg-background-active focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50">{t("Retry")}</AriaButton>
  </div>;
}
