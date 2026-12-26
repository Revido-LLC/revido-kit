"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ArrowUpRight, Sparkles, type LucideIcon } from "lucide-react";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../button/button";
import { iconRegistry, type IconName } from "../icon/icon-registry";

export interface ConversationSuggestion {
  /** Stable key; defaults to the label. */
  id?: string;
  /** The prompt text, shown on the button and passed back on press. */
  label: string;
  /** Leading icon. @default an up-right arrow */
  icon?: LucideIcon | IconName;
}

export interface ConversationEmptyProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** Ref to the section element. */
  ref?: Ref<HTMLElement>;
  /** Mark above the title. @default the sparkles icon */
  icon?: LucideIcon | IconName;
  /** Greeting or question, one line. */
  title: ReactNode;
  /** One supporting sentence. */
  description?: ReactNode;
  /** Starter prompts; show at most four. */
  suggestions?: readonly ConversationSuggestion[];
  /** Called with the pressed suggestion. The list renders only when this is set and there is at least one suggestion. */
  onSuggestion?: (suggestion: ConversationSuggestion) => void;
  /** Accessible name of the suggestion list. Pass a translation for non-English UIs. @default "Suggestions" */
  suggestionsLabel?: string;
  /** `start` reads like the top of a document; `center` suits a small panel. @default "start" */
  align?: "start" | "center";
}

/**
 * Greeting and starter prompts at the beginning of a conversation. Use before
 * any messages exist; use EmptyState for an empty list or search result.
 */
export function ConversationEmpty({
  icon,
  title,
  description,
  suggestions,
  onSuggestion,
  suggestionsLabel: suggestionsLabelOverride,
  align = "start",
  className,
  ref,
  ...props
}: ConversationEmptyProps) {
  const t = useKitMessages();
  const suggestionsLabel = suggestionsLabelOverride ?? t("Suggestions");
  const Icon = icon == null ? Sparkles : typeof icon === "string" ? Object.hasOwn(iconRegistry, icon) ? iconRegistry[icon] : undefined : icon;
  const visibleSuggestions = suggestions?.slice(0, 4) ?? [];
  const showSuggestions = Boolean(onSuggestion && visibleSuggestions.length);

  return (
    <section ref={ref} data-slot="conversation-empty" data-align={align} className={cn("flex max-w-xl self-center flex-col justify-center gap-4 py-12", align === "center" && "items-center text-center", className)} {...props}>
      {Icon ? <Icon aria-hidden className="size-(--size-step-6) text-foreground-tertiary" strokeWidth={1.5} /> : null}
      <div className="flex flex-col gap-2">
        <h2 className="m-0 text-lg font-semibold tracking-tight text-foreground">{title}</h2>
        {description != null ? <p className="m-0 text-sm leading-relaxed text-foreground-secondary">{description}</p> : null}
      </div>
      {showSuggestions ? (
        <ul aria-label={suggestionsLabel} className={cn("m-0 flex flex-col gap-1", align === "center" ? "items-center" : "items-start")}>
          {visibleSuggestions.map((suggestion) => {
            const SuggestionIcon = suggestion.icon == null ? ArrowUpRight : typeof suggestion.icon === "string" ? Object.hasOwn(iconRegistry, suggestion.icon) ? iconRegistry[suggestion.icon] : undefined : suggestion.icon;
            return <li key={suggestion.id ?? suggestion.label} className="max-w-full">
              <Button variant="ghost" className="h-auto max-w-full justify-start whitespace-normal py-1.5 text-start" onPress={() => onSuggestion?.(suggestion)}>
                {SuggestionIcon ? <SuggestionIcon aria-hidden /> : null}{suggestion.label}
              </Button>
            </li>;
          })}
        </ul>
      ) : null}
    </section>
  );
}
