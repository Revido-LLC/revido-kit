import { useKitMessages } from "../../providers/kit-messages";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";
import { MessageMark } from "../message/message";

export interface TypingIndicatorProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  /** Status text read by screen readers. Pass a translation for non-English UIs. @default "Assistant is responding" */
  label?: string;
  /** Leading mark; lines up with `Message`'s avatar column. @default `<MessageMark />`. `null` omits it. */
  avatar?: ReactNode;
  /** Use the busy brand mark until first words arrive. @default false */
  busy?: boolean;
  /** Show the status as a compact, visible line within a thread. @default "default" */
  variant?: "default" | "inline";
}

/**
 * The quiet wait before an assistant's first words. Use while awaiting a reply;
 * use WorkSteps once the assistant reports what it is doing.
 */
export function TypingIndicator({ label: labelOverride, avatar, busy = false, variant = "default", className, ref, ...props }: TypingIndicatorProps) {
  const t = useKitMessages();
  const label = labelOverride ?? t("Assistant is responding");
  if (variant === "inline") {
    return (
      <div ref={ref} role="status" aria-live="polite" data-slot="typing-indicator" data-variant="inline" className={cn("flex items-center gap-2 text-body text-foreground-secondary", className)} {...props}>
        {avatar !== null ? <span aria-hidden className="shrink-0">{avatar ?? <MessageMark inline tone="brand" busy={busy} />}</span> : null}
        <span aria-hidden className="flex shrink-0 items-center gap-1">
          {[0, 160, 320].map((delay) => (
            <span key={delay} className="size-(--size-step-1) rounded-pill bg-foreground-tertiary forced-mark animate-bounce motion-reduce:animate-none" style={{ animationDelay: `${delay}ms` }} />
          ))}
        </span>
        <span>{label}</span>
      </div>
    );
  }
  return (
    <div ref={ref} role="status" aria-label={label} data-slot="typing-indicator" className={cn("flex items-center gap-3", className)} {...props}>
      {avatar !== null ? <span className="hidden shrink-0 md:block">{avatar ?? <MessageMark tone={busy ? "brand" : "neutral"} busy={busy} />}</span> : null}
      <span aria-hidden className="flex items-center gap-1 rounded-pill bg-muted px-3 py-2.5">
        {[0, 160, 320].map((delay) => (
          <span key={delay} className="size-(--size-step-1-5) rounded-pill bg-foreground-tertiary forced-mark animate-bounce motion-reduce:animate-none" style={{ animationDelay: `${delay}ms` }} />
        ))}
      </span>
    </div>
  );
}
