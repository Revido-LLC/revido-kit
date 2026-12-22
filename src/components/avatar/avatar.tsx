"use client";

import { useKitMessages } from "../../providers/kit-messages";
import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "../../lib/cn";
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
/** People are circles; companies (clients, organisations) are rounded squares. */
export type AvatarShape = "person" | "company";
export type AvatarImageStatus = "idle" | "loading" | "loaded" | "error";

export const AVATAR_SIZES = ["xs", "sm", "md", "lg", "xl"] as const;

/** 16 · 20 · 24 · 32 · 40 px, with an initials size that fits each. */
const SIZE: Record<AvatarSize, string> = {
  xs: "size-(--size-step-4) text-2xs",
  sm: "size-(--size-step-5) text-2xs",
  md: "size-(--size-step-6) text-2xs",
  lg: "size-(--size-step-8) text-xs",
  xl: "size-(--size-step-10) text-sm",
};
const OVERLAP_WIDTH: Record<AvatarSize, string> = { xs: "w-(--size-step-2-5)", sm: "w-(--size-step-3-5)", md: "w-(--size-step-4-5)", lg: "w-(--size-step-6-5)", xl: "w-(--size-step-8-5)" };

const SHAPE: Record<AvatarShape, Record<AvatarSize, string>> = {
  person: { xs: "rounded-pill", sm: "rounded-pill", md: "rounded-pill", lg: "rounded-pill", xl: "rounded-pill" },
  company: { xs: "rounded-sm", sm: "rounded-sm", md: "rounded-sm", lg: "rounded-control", xl: "rounded-control" },
};

/** Up to two initials from a name or email: "Ada Lovelace" → "AL", "ada@x.io" → "AD". */
export function getInitials(name?: string | null, max = 2): string {
  const source = (name ?? "").trim();
  if (!source) return "?";
  const base = source.includes("@") && !source.includes(" ") ? source.split("@")[0]! : source;
  const words = base.split(/[\s._-]+/).filter(Boolean);
  const letters =
    words.length >= 2 ? words[0]![0]! + words[words.length - 1]![0]! : (words[0] ?? base).slice(0, 2);
  return letters.slice(0, max).toUpperCase();
}

interface AvatarContextValue {
  status: AvatarImageStatus;
  setStatus: (status: AvatarImageStatus) => void;
}
const AvatarContext = createContext<AvatarContextValue | null>(null);

interface AvatarGroupContextValue {
  size?: AvatarSize;
  shape?: AvatarShape;
}
const AvatarGroupContext = createContext<AvatarGroupContextValue>({});

export interface AvatarProps extends ComponentProps<"span"> {
  /** 16 · 20 · 24 · 32 · 40 px. Default `lg` (32px, the old shadcn size) or the AvatarGroup's size. */
  size?: AvatarSize;
  /** `person` (circle, default) or `company` (rounded square). */
  shape?: AvatarShape;
  /** Image URL. With `src`/`name` and no children, the Avatar renders image + initials itself. */
  src?: string | null;
  /** Person or company name: initials fallback, image alt and accessible name. */
  name?: string | null;
}

/**
 * A person's or company's picture with an initials fallback on an opaque neutral
 * tint. People are circles, companies rounded squares (`shape="company"`).
 *
 * Simple form: `<Avatar name="Ada Lovelace" src={url} size="md" />`.
 * Compound form (shadcn-compatible): `<Avatar><AvatarImage src alt />
 * <AvatarFallback>AL</AvatarFallback></Avatar>`. Stack several with
 * AvatarGroup. Not for icons or logos without a fallback — use an icon.
 */
export function Avatar({ size, shape, src, name, className, children, ...props }: AvatarProps) {
  const group = useContext(AvatarGroupContext);
  const [status, setStatus] = useState<AvatarImageStatus>("idle");
  // AvatarGroup always provides a size. Stacked avatars overlap, so they show one initial.
  const inGroup = group.size !== undefined;
  const resolvedSize = size ?? group.size ?? "lg";
  const resolvedShape = shape ?? group.shape ?? "person";
  const simple = children == null && (src != null || name != null);

  return (
    <AvatarContext.Provider value={{ status, setStatus }}>
      <span
        data-slot="avatar"
        data-shape={resolvedShape}
        data-size={resolvedSize}
        role={simple && name ? "img" : undefined}
        aria-label={simple && name ? name : undefined}
        className={cn(
          "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden align-middle font-medium",
          SIZE[resolvedSize],
          SHAPE[resolvedShape][resolvedSize],
          className,
        )}
        {...props}
      >
        {simple ? (
          <>
            {src ? <AvatarImage src={src} alt="" /> : null}
            <AvatarFallback aria-hidden>{getInitials(name, resolvedSize === "xs" || inGroup ? 1 : 2)}</AvatarFallback>
          </>
        ) : (
          children
        )}
      </span>
    </AvatarContext.Provider>
  );
}

export interface AvatarImageProps extends ComponentProps<"img"> {
  /** Address of the picture. While it loads, or if it fails, the fallback shows. */
  src?: string;
  /** Called as the image moves through loading → loaded/error (Radix-compatible). */
  onLoadingStatusChange?: (status: AvatarImageStatus) => void;
}

/** The Avatar's image. Only rendered once it has loaded; until then (or on error) the fallback shows. */
export function AvatarImage({ src, className, onLoadingStatusChange, referrerPolicy, crossOrigin, alt = "", ...props }: AvatarImageProps) {
  const context = useContext(AvatarContext);
  const [status, setLocalStatus] = useState<AvatarImageStatus>("idle");

  useIsomorphicLayoutEffect(() => {
    if (!src || typeof src !== "string") {
      setLocalStatus("error");
      return;
    }
    let active = true;
    const image = new window.Image();
    const update = (next: AvatarImageStatus) => () => {
      if (active) setLocalStatus(next);
    };
    setLocalStatus("loading");
    image.onload = update("loaded");
    image.onerror = update("error");
    if (referrerPolicy) image.referrerPolicy = referrerPolicy;
    if (crossOrigin !== undefined) image.crossOrigin = crossOrigin;
    image.src = src;
    return () => {
      active = false;
    };
  }, [src, referrerPolicy, crossOrigin]);

  const setContextStatus = context?.setStatus;
  useIsomorphicLayoutEffect(() => {
    if (status === "idle") return;
    setContextStatus?.(status);
    onLoadingStatusChange?.(status);
  }, [status, setContextStatus]);

  if (status !== "loaded") return null;
  return (
    <img
      data-slot="avatar-image"
      src={src}
      alt={alt}
      referrerPolicy={referrerPolicy}
      crossOrigin={crossOrigin}
      className={cn("aspect-square size-full object-cover", className)}
      {...props}
    />
  );
}

export interface AvatarFallbackProps extends ComponentProps<"span"> {
  /** Wait this long before showing the fallback, to avoid a flash on fast image loads (Radix-compatible). */
  delayMs?: number;
}

/** Initials (or an icon) shown while the image loads, or when there is none. */
export function AvatarFallback({ delayMs, className, ...props }: AvatarFallbackProps) {
  const context = useContext(AvatarContext);
  const [canRender, setCanRender] = useState(delayMs === undefined);

  useEffect(() => {
    if (delayMs === undefined) return;
    const timer = window.setTimeout(() => setCanRender(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs]);

  if (!canRender || context?.status === "loaded") return null;
  return (
    <span
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center bg-secondary leading-none text-foreground-secondary",
        className,
      )}
      {...props}
    />
  );
}

export interface AvatarGroupProps extends ComponentProps<"div"> {
  /** Show at most this many avatars, then a "+N" chip. */
  max?: number;
  /** Size for every Avatar in the group (an Avatar's own `size` wins). Default `md`. */
  size?: AvatarSize;
  /** Avatar outline shape in avatar group; choose it to match the identity treatment. */
  shape?: AvatarShape;
  /** Content rendered inside the avatar group; provide it when composing its body or slots. */
  children: ReactNode;
}

/**
 * Overlapping stack of Avatars with a `+N` overflow chip. Each avatar gets a
 * ring in the page background so the overlap reads; on a card, pass
 * `className="*:ring-card"`.
 */
export function AvatarGroup({ max, size = "md", shape, className, children, ...props }: AvatarGroupProps) {
  const t = useKitMessages();
  const items = Children.toArray(children);
  const visible = max !== undefined ? items.slice(0, max) : items;
  const overflow = items.length - visible.length;

  return (
    <AvatarGroupContext.Provider value={{ size, shape }}>
      <div
        data-slot="avatar-group"
        className={cn("flex items-center [&_[data-slot=avatar]]:ring-2 [&_[data-slot=avatar]]:ring-background [&_[data-slot=avatar-overflow]]:ring-2 [&_[data-slot=avatar-overflow]]:ring-background", className)}
        {...props}
      >
        {visible.map((child, index) => {
          const childSize = isValidElement<AvatarProps>(child) && child.type === Avatar ? child.props.size ?? size : size;
          return <span key={isValidElement(child) ? child.key ?? index : index} className={cn("relative inline-flex shrink-0", index < visible.length - 1 || overflow > 0 ? OVERLAP_WIDTH[childSize] : undefined)}>{child}</span>;
        })}
        {overflow > 0 && (
          <span
            data-slot="avatar-overflow"
            className={cn(
              "relative inline-flex shrink-0 items-center justify-center bg-secondary font-medium tabular-nums text-foreground-secondary",
              SIZE[size],
              SHAPE[shape ?? "person"][size],
            )}
          >
            <span aria-hidden>+{overflow}</span>
            <span className="sr-only">{t("{count} more", { count: overflow })}</span>
          </span>
        )}
      </div>
    </AvatarGroupContext.Provider>
  );
}
