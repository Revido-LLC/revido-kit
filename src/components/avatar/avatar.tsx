"use client";

import { Building2, UserRound } from "lucide-react";
import { useKitMessages } from "../../providers/kit-messages";
import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import { cn } from "../../lib/cn";
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect";
import { AVATAR_COLORS, avatarColorFor, type AvatarColorName } from "../../tokens/avatar-colors";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
/** People are circles; companies (clients, organisations) are rounded squares. */
export type AvatarShape = "person" | "company";
export type AvatarImageStatus = "idle" | "loading" | "loaded" | "error";

export const AVATAR_SIZES = ["xs", "sm", "md", "lg", "xl", "2xl"] as const;
/** Gray, a color picked from the name, or one named color. */
export type AvatarColor = "neutral" | "auto" | AvatarColorName;
export { AVATAR_COLORS };

/** 16 · 20 · 24 · 32 · 40 · 64 px, with an initials size that fits each. */
const SIZE: Record<AvatarSize, string> = {
  xs: "size-(--size-step-4) text-2xs",
  sm: "size-(--size-step-5) text-2xs",
  md: "size-(--size-step-6) text-2xs",
  lg: "size-(--size-step-8) text-xs",
  xl: "size-(--size-step-10) text-sm",
  "2xl": "size-(--size-step-16) text-2xl",
};
const OVERLAP_WIDTH: Record<AvatarSize, string> = { xs: "w-(--size-step-3-5)", sm: "w-(--size-step-3-5)", md: "w-(--size-step-4-5)", lg: "w-(--size-step-6-5)", xl: "w-(--size-step-8-5)", "2xl": "w-(--size-step-14)" };
/** Moves the initial of a covered avatar into the part that still shows. From `lg` up it fits beside the next avatar where it is. */
const COVERED_INITIAL: Partial<Record<AvatarSize, string>> = {
  xs: "[&_[data-slot=avatar-fallback]]:pe-(--size-step-0-5)",
  sm: "[&_[data-slot=avatar-fallback]]:pe-(--size-step-1-5)",
  md: "[&_[data-slot=avatar-fallback]]:pe-(--size-step-1-5)",
};

/**
 * The badge at each avatar size, in px: its diameter, how far it reaches past the corner, and the gap cut around it.
 * Its centre is on the edge of the circle, which leaves the most room for the initials.
 */
const BADGE: Record<AvatarSize, readonly [size: number, out: number, gap: number]> = {
  xs: [8, 2, 1],
  sm: [10, 2, 1.5],
  md: [12, 2, 1.5],
  lg: [14, 3, 2],
  xl: [18, 4, 2],
  "2xl": [28, 5, 3],
};
const rem = (px: number) => `${px / 16}rem`;

const SHAPE: Record<AvatarShape, Record<AvatarSize, string>> = {
  person: { xs: "rounded-pill", sm: "rounded-pill", md: "rounded-pill", lg: "rounded-pill", xl: "rounded-pill", "2xl": "rounded-pill" },
  company: { xs: "rounded-sm", sm: "rounded-sm", md: "rounded-sm", lg: "rounded-control", xl: "rounded-control", "2xl": "rounded-card" },
};

/** What a reader sees as one character: an emoji or an accented letter can be several code units. */
const characters = (text: string) => typeof Intl.Segmenter === "function" ? Array.from(new Intl.Segmenter().segment(text), ({ segment }) => segment) : Array.from(text);

const LETTER = /\p{L}/u;
const EMOJI = /\p{Extended_Pictographic}|\p{Regional_Indicator}/u;

/** Up to two initials from a name or email: "Ada Lovelace" → "AL", "ada@x.io" → "AD". An emoji fills the avatar by itself. */
export function getInitials(name?: string | null, max = 2): string {
  const source = (name ?? "").trim();
  if (!source) return "?";
  const base = source.includes("@") && !source.includes(" ") ? source.split("@")[0]! : source;
  const words = base.split(/[\s._-]+/).filter(Boolean);
  const first = characters(words[0] ?? base);
  const letters = words.length >= 2 ? [first[0]!, characters(words[words.length - 1]!)[0]!] : first.slice(0, 2);
  return letters.slice(0, EMOJI.test(letters.join("")) ? 1 : max).join("").toUpperCase();
}

interface AvatarContextValue {
  status: AvatarImageStatus;
  setStatus: (status: AvatarImageStatus) => void;
  /** The gradient of the initials; undefined for the neutral fill. */
  tint?: CSSProperties;
}
const AvatarContext = createContext<AvatarContextValue | null>(null);

interface AvatarGroupContextValue {
  size?: AvatarSize;
  shape?: AvatarShape;
}
const AvatarGroupContext = createContext<AvatarGroupContextValue>({});

/** The variables `avatar-tint` paints with. Without a color of its own an avatar takes the theme's share of the name's color. */
function tintFor(color: AvatarColor | undefined, name: string | null | undefined): CSSProperties | undefined {
  if (color === "neutral") return undefined;
  const picked = color && color !== "auto" ? color : name?.trim() ? avatarColorFor(name) : undefined;
  if (!picked) return undefined;
  return {
    "--avatar-start": `var(--avatar-${picked})`,
    "--avatar-end": `var(--avatar-${picked}-end)`,
    "--avatar-text": `var(--avatar-${picked}-foreground)`,
    "--avatar-share": color ? "100%" : "var(--avatar-tint)",
  } as CSSProperties;
}

export interface AvatarProps extends Omit<ComponentProps<"span">, "color"> {
  /** 16 · 20 · 24 · 32 · 40 · 64 px. Default `lg` or the group's size. */
  size?: AvatarSize;
  /** `person` (circle, default) or `company` (rounded square). */
  shape?: AvatarShape;
  /** Image URL. The initials show without it. */
  src?: string | null;
  /** Person or company: the initials and the accessible name. A name without letters, such as a phone number, shows an icon. */
  name?: string | null;
  /** The name stands beside it, so a screen reader skips the picture. A `badgeLabel` is still read. */
  isDecorative?: boolean;
  /** Color of the initials; `auto` is always the same for a name. Default: the theme's `avatar.color`. */
  color?: AvatarColor;
  /** Small mark at the bottom end corner. Not shown in an AvatarGroup. */
  badge?: ReactNode;
  /** What the badge says; without it the badge is decorative. */
  badgeLabel?: string;
}

/**
 * A person's or company's picture with an initials fallback on an opaque neutral
 * tint or a color picked from the name. People are circles, companies rounded
 * squares (`shape="company"`).
 *
 * Simple form: `<Avatar name="Ada Lovelace" src={url} size="md" />`.
 * Compound form (shadcn-compatible): `<Avatar><AvatarImage src alt />
 * <AvatarFallback>AL</AvatarFallback></Avatar>`. Stack several with
 * AvatarGroup. `badge` cuts its own gap out of the picture, so it fits any
 * background. Not for icons or logos without a fallback — use an icon.
 */
export function Avatar({ size, shape, src, name, isDecorative = false, color, badge, badgeLabel, className, children, ...props }: AvatarProps) {
  const group = useContext(AvatarGroupContext);
  const [status, setStatus] = useState<AvatarImageStatus>("idle");
  // AvatarGroup always provides a size. Stacked avatars overlap, so they show one initial and no badge.
  const inGroup = group.size !== undefined;
  const resolvedSize = size ?? group.size ?? "lg";
  const resolvedShape = shape ?? group.shape ?? "person";
  const simple = children == null;
  const hasBadge = badge != null && badge !== false && !inGroup;
  // One letter where a second would not fit: in the smallest size, under the next avatar, or beside a badge on a small one.
  const oneInitial = resolvedSize === "xs" || inGroup || (hasBadge && (resolvedSize === "sm" || resolvedSize === "md"));
  const initials = getInitials(name, oneInitial ? 1 : 2);
  const Nameless = resolvedShape === "company" ? Building2 : UserRound;
  const content = simple ? (
    <>
      {src ? <AvatarImage src={src} alt="" /> : null}
      <AvatarFallback aria-hidden>{LETTER.test(initials) || EMOJI.test(initials) ? initials : <Nameless className="h-3/5 w-auto shrink-0" />}</AvatarFallback>
    </>
  ) : (
    children
  );
  const { role = simple && name ? "img" : undefined, "aria-label": label = simple && name ? name : undefined, ...rest } = props;
  const picture = isDecorative ? { "aria-hidden": true } : { role, "aria-label": label };
  const [badgeSize, badgeOut, badgeGap] = BADGE[resolvedSize];

  return (
    <AvatarContext.Provider value={{ status, setStatus, tint: tintFor(color, name) }}>
      <span
        data-slot="avatar"
        data-shape={resolvedShape}
        data-size={resolvedSize}
        {...(hasBadge ? null : picture)}
        className={cn(
          "relative inline-flex shrink-0 select-none items-center justify-center align-middle font-medium",
          !hasBadge && "overflow-hidden",
          SIZE[resolvedSize],
          SHAPE[resolvedShape][resolvedSize],
          className,
        )}
        {...rest}
      >
        {hasBadge ? (
          <>
            {/* The picture is its own image, so the badge beside it can have a name too. */}
            <span
              {...picture}
              data-slot="avatar-picture"
              className="inline-flex size-full items-center justify-center overflow-hidden rounded-[inherit] avatar-cutout"
              style={{ "--avatar-badge-at": rem(badgeSize / 2 - badgeOut), "--avatar-badge-cut": rem(badgeSize / 2 + badgeGap) } as CSSProperties}
            >
              {content}
            </span>
            <span
              data-slot="avatar-badge"
              role={badgeLabel ? "img" : undefined}
              aria-label={badgeLabel}
              aria-hidden={badgeLabel ? undefined : true}
              className={cn(
                // position-exception: the badge overlays the avatar's corner, centred in the gap cut out for it
                "absolute inline-flex size-(--avatar-badge-size) items-center justify-center overflow-hidden rounded-pill text-foreground-secondary",
                "[&>img]:size-full [&>img]:object-cover [&>svg]:size-full [&>*>svg]:size-2/3",
              )}
              style={{ "--avatar-badge-size": rem(badgeSize), bottom: rem(-badgeOut), insetInlineEnd: rem(-badgeOut) } as CSSProperties}
            >
              {badge}
            </span>
          </>
        ) : (
          content
        )}
      </span>
    </AvatarContext.Provider>
  );
}

export interface AvatarImageProps extends ComponentProps<"img"> {
  /** Image URL. The fallback shows while it loads or if it fails. */
  src?: string;
  /** Called as the image moves through loading → loaded/error (Radix-compatible). */
  onLoadingStatusChange?: (status: AvatarImageStatus) => void;
}

/**
 * The Avatar's image. The fallback shows until it has loaded, and when it fails. It loads when it comes near the
 * screen, so a long list asks for few pictures at once; `loading="eager"` loads it at once.
 */
export function AvatarImage({ src, className, onLoadingStatusChange, onLoad, onError, loading = "lazy", alt = "", ...props }: AvatarImageProps) {
  const context = useContext(AvatarContext);
  const [status, setLocalStatus] = useState<AvatarImageStatus>("idle");

  const ref = useRef<HTMLImageElement>(null);

  useIsomorphicLayoutEffect(() => {
    const image = ref.current;
    // A picture from the server page can be ready, or broken, before React listens to it.
    setLocalStatus(!src ? "error" : image?.complete ? (image.naturalWidth > 0 ? "loaded" : "error") : "loading");
  }, [src]);

  const setContextStatus = context?.setStatus;
  useIsomorphicLayoutEffect(() => {
    if (status === "idle") return;
    setContextStatus?.(status);
    onLoadingStatusChange?.(status);
  }, [status, setContextStatus]);

  if (!src || status === "error") return null;
  const isLoaded = status === "loaded";
  return (
    <img
      ref={ref}
      data-slot="avatar-image"
      // Before `src`: a browser that sees `src` first starts loading at once.
      loading={loading}
      alt={isLoaded ? alt : ""}
      aria-hidden={isLoaded ? undefined : true}
      className={cn(
        "aspect-square size-full object-cover",
        isLoaded ? undefined :
        // position-exception: takes its place behind the fallback until it has loaded, so the browser knows where it is
        "absolute inset-0 opacity-0",
        className,
      )}
      {...props}
      src={src}
      onLoad={(event) => { setLocalStatus("loaded"); onLoad?.(event); }}
      onError={(event) => { setLocalStatus("error"); onError?.(event); }}
    />
  );
}

export interface AvatarFallbackProps extends ComponentProps<"span"> {
  /** Wait this long before showing the fallback, to avoid a flash. */
  delayMs?: number;
}

/** Initials (or an icon) shown while the image loads, or when there is none. */
export function AvatarFallback({ delayMs, className, style, ...props }: AvatarFallbackProps) {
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
        "flex size-full items-center justify-center bg-secondary leading-none",
        context?.tint ? "avatar-tint" : "text-foreground-secondary",
        className,
      )}
      style={context?.tint ? { ...context.tint, ...style } : style}
      {...props}
    />
  );
}

export interface AvatarGroupProps extends ComponentProps<"div"> {
  /** Show at most this many avatars, then a "+N" chip. */
  max?: number;
  /** Size for every Avatar in the group (an Avatar's own `size` wins). Default `md`. */
  size?: AvatarSize;
  /** `person` for circles, `company` for rounded squares. */
  shape?: AvatarShape;
  /** The `Avatar`s. */
  children: ReactNode;
}

/**
 * Overlapping stack of Avatars with a `+N` overflow chip. Each avatar gets a
 * ring in the page background so the overlap reads; on a card, pass
 * `className="[&_[data-slot=avatar]]:ring-card [&_[data-slot=avatar-overflow]]:ring-card"`.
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
          return <span key={isValidElement(child) ? child.key ?? index : index} className={cn("relative inline-flex shrink-0", (index < visible.length - 1 || overflow > 0) && [OVERLAP_WIDTH[childSize], COVERED_INITIAL[childSize]])}>{child}</span>;
        })}
        {overflow > 0 && (
          <span
            data-slot="avatar-overflow"
            className={cn(
              "relative inline-flex shrink-0 items-center justify-center bg-secondary font-medium tabular-nums text-foreground-secondary",
              SIZE[size],
              // A long count makes the chip wider; the text would cover its neighbours.
              overflow > 99 && "w-auto px-1",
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
