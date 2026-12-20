"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { Lock } from "lucide-react";
import { useId } from "react";
import { Button } from "react-aria-components";
import { interactiveMotion } from "../../lib/surface-styles";
import { Tooltip } from "../tooltip/tooltip";

export interface CommentVisibilityBadgeProps {
  /** Controls whether the comment visibility badge internal is shown or enabled; set it when that state applies. */
  isInternal: boolean;
  /** Replies inherit their internal parent's visibility and cannot change it. */
  inherited?: boolean;
  /** Handle press from the comment visibility badge; provide it when the application needs to respond to that interaction. */
  onPress?: () => void;
  /** Disable interaction with the comment visibility badge; use it when the action is unavailable. */
  isDisabled?: boolean;
}

/** One visibility treatment for comments and replies. Only authors receive the optional toggle; shared static comments need no badge. */
export function CommentVisibilityBadge({ isInternal, inherited = false, onPress, isDisabled }: CommentVisibilityBadgeProps) {
  const t = useKitMessages();
  const hintId = useId();
  const interactive = Boolean(onPress) && !inherited;
  if (!isInternal && !interactive) return null;
  const label = isInternal ? t("Internal") : t("Shared");
  const hint = inherited ? t("Internal because the parent comment is internal") : interactive
    ? isInternal ? t("Internal — click to share with the client") : t("Shared — click to make internal")
    : t("Internal — only the team can see this comment");
  const classes = "inline-flex h-(--size-step-5) shrink-0 items-center gap-1 rounded-pill px-1.5 text-2xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/35";
  const tone = isInternal ? "bg-warning-subtle text-warning" : "text-foreground-tertiary";
  const content = <><Lock aria-hidden className="size-(--size-step-3)" />{label}</>;
  if (!interactive) return <span data-slot="comment-visibility-badge" tabIndex={0} title={hint} className={`${classes} ${tone}`}>{content}</span>;
  return <><Tooltip content={hint}>
    <Button data-slot="comment-visibility-badge" aria-pressed={isInternal} aria-describedby={hintId} isDisabled={isDisabled} onPress={onPress}
      className={`${classes} ${tone} ${interactiveMotion} cursor-pointer hover:ring-1 hover:ring-warning/20 active:ring-1 active:ring-warning/35 pressed:ring-1 pressed:ring-warning/35 ${isInternal ? "hover:bg-warning-subtle aria-pressed:bg-warning-subtle aria-pressed:text-warning focus-visible:bg-warning-subtle" : "aria-pressed:text-foreground-tertiary"}`}>
      {content}
    </Button>
  </Tooltip><span id={hintId} className="sr-only">{hint}</span></>;
}
