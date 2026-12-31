"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { useKitMessages } from "../../providers/kit-messages";
import { Avatar, type AvatarProps } from "../avatar/avatar";

export const PERSON_NAME_SIZES = ["sm", "md", "lg"] as const;
export type PersonNameSize = (typeof PERSON_NAME_SIZES)[number];

/** The picture is as high as the text beside it needs: one line, or two with a description. */
const SIZE: Record<PersonNameSize, { avatar: AvatarProps["size"]; withDescription: AvatarProps["size"]; gap: string; text: string }> = {
  sm: { avatar: "xs", withDescription: "md", gap: "gap-1.5", text: "text-xs" },
  md: { avatar: "sm", withDescription: "lg", gap: "gap-2", text: "text-body" },
  lg: { avatar: "lg", withDescription: "xl", gap: "gap-3", text: "text-base" },
};

export interface PersonNameProps extends Omit<ComponentProps<"span">, "children"> {
  /** The person's or company's name. Without one, `fallback` shows. */
  name: string | null | undefined;
  /** Picture; the initials show without it. */
  src?: string | null;
  /** Size of the text and the picture: `sm` in a dense list, `lg` at the top of a record. @default "md" */
  size?: PersonNameSize;
  /** `person` (round) or `company` (rounded square). @default "person" */
  shape?: AvatarProps["shape"];
  /** Color of the initials. @default the theme's `avatar.color` */
  color?: AvatarProps["color"];
  /** Role, email or company, on a second line. */
  description?: ReactNode;
  /** Shown when there is nobody. @default "Unassigned" */
  fallback?: ReactNode;
}

/**
 * A person with their picture and name, for an assignee, an author or a client in a table, list or record. A long name
 * ends in "…". To choose a person use PropertySelect with `personOption`; for several people use AvatarGroup.
 */
export function PersonName({ name, src, size = "md", shape, color, description, fallback, className, ...props }: PersonNameProps) {
  const t = useKitMessages();
  const look = SIZE[size];
  const known = name?.trim();
  if (!known) return <span {...props} data-slot="person-name" data-empty="" className={cn("min-w-0 truncate text-foreground-tertiary", look.text, className)}>{fallback ?? t("Unassigned")}</span>;
  const hasDescription = description != null && description !== false && description !== "";
  return (
    <span {...props} data-slot="person-name" className={cn("flex min-w-0 items-center text-foreground", look.gap, look.text, className)}>
      <Avatar name={known} src={src} shape={shape} color={color} size={hasDescription ? look.withDescription : look.avatar} isDecorative />
      <span className="flex min-w-0 flex-col">
        <span data-slot="person-name-text" title={known} className={cn("truncate", hasDescription && "font-medium")}>{known}</span>
        {hasDescription ? <span data-slot="person-name-description" className="truncate text-xs text-foreground-tertiary">{description}</span> : null}
      </span>
    </span>
  );
}
