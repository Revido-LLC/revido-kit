"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { Children, isValidElement, useId, useState, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type HTMLAttributeAnchorTarget, type ReactNode, type Ref } from "react";
import { mergeProps, useButton, useObjectRef, type AriaButtonOptions, type PressEvent } from "react-aria";
import { Link as AriaLink } from "react-aria-components";
import { cn } from "../../lib/cn";
import { actionIconColor, controlHeight, controlIconSize } from "../../lib/control-styles";
import { Slot } from "../../lib/slot";
import { Icon } from "../icon/icon";
import { useKitMessages } from "../../providers/kit-messages";
import { Spinner } from "../spinner/spinner";
import { Tooltip } from "../tooltip/tooltip";

// The package builds without Node types. Consumer bundlers replace `process.env.NODE_ENV`.
declare const process: { env: { NODE_ENV?: string } };

/** Development only. Bundlers replace `process.env.NODE_ENV`; a browser without a bundler has no `process`, so the read is guarded. */
function isDevelopment(): boolean {
  try { return process.env.NODE_ENV !== "production"; } catch { return false; }
}

/**
 * A button whose only content is one icon element and that names itself with `aria-label` is icon-only. Icon-only buttons centre their content and drop the horizontal padding whatever width or `justify-*` a
 * caller forces on them, so a button made narrower than a label's padding can never render its icon off-centre.
 */
function isIconOnlyContent(children: ReactNode): boolean {
  const nodes = Children.toArray(children);
  const node = nodes[0];
  if (nodes.length !== 1 || !isValidElement<{ children?: ReactNode }>(node) || node.props.children != null) return false;
  // An icon: a bare <svg>, the Kit Icon, or an icon-library component (a forwardRef/memo object such as a Lucide icon).
  // Any other component may render text, so it is never assumed to be an icon.
  const type = node.type as unknown;
  return type === "svg" || type === Icon || (typeof type === "object" && type !== null && Boolean((type as { displayName?: string }).displayName));
}

const warnedIconOnly = new Set<string>();
function warnTextSizeIconOnly(size: string) {
  if (!isDevelopment() || warnedIconOnly.has(size)) return;
  warnedIconOnly.add(size);
  console.warn(`Button: an icon-only button should use size="icon-xs", "icon-sm", "icon" or "icon-lg", not size="${size}". It is centred and squared for you, but the icon sizes are the supported way to make an icon button.`);
}

/**
 * Button styles. Exported so non-button elements (e.g. a Next `<Link>`) can
 * look like a button — prefer `<Button asChild>` or `<Button href>` though.
 */
export const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap font-medium",
    "transition-[background-color,border-color,color,box-shadow] duration-(--duration-fast) ease-standard",
    "outline-none focus-visible:ring-3 focus-visible:ring-ring/35",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    // Icon-only (see isIconOnlyContent): always centred and squared; wins over a caller's `justify-*`, `px-*` or width.
    "data-icon-only:justify-center data-icon-only:px-0 data-icon-only:aspect-square",
    actionIconColor,
    "cursor-pointer select-none",
    // Coarse pointers get a 44px hit area through an invisible pseudo-element centred on the button.
    // position-exception: invisible touch-target pseudo-element; the button's own `relative` is its containing block
    "pointer-coarse:after:absolute pointer-coarse:after:inset-[min(0px,calc((100%_-_var(--size-step-11))/2))]",
  ],
  {
    variants: {
      /** Visual action priority; choose primary for the main action, secondary or ghost for quieter actions, and danger for destructive actions. */
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary-hover pressed:bg-primary-hover pressed:brightness-90",
        secondary: "bg-secondary text-secondary-foreground hover:bg-background-active",
        outline: "border border-input bg-background-control text-foreground hover:bg-background-hover pressed:bg-background-active",
        ghost: "text-foreground hover:bg-background-hover pressed:bg-background-active",
        quiet: "text-foreground-tertiary hover:bg-background-hover hover:text-foreground pressed:bg-background-active",
        danger: "bg-destructive-subtle text-destructive hover:bg-destructive/15",
        link: "h-auto rounded-none px-0 text-primary-text underline-offset-4 hover:underline",
      },
      /** Button height and icon treatment; choose a compact size for dense toolbars and an icon size for icon-only controls. */
      size: {
        xs: "h-(--size-step-6) px-2.5 text-xs",
        sm: `${controlHeight.sm} px-3 text-xs ${controlIconSize.sm}`,
        md: `${controlHeight.md} px-3.5 text-body ${controlIconSize.md}`,
        lg: `${controlHeight.lg} px-4 text-sm ${controlIconSize.lg}`,
        "icon-xs": "size-(--size-step-6)",
        "icon-sm": "size-control-height-sm",
        icon: "size-control-height-md",
        "icon-lg": "size-control-height-lg",
      },
      /** Pill by default. Use control to align shape with form and toolbar controls. */
      shape: { pill: "rounded-pill", control: "rounded-control" },
    },
    compoundVariants: [
      { variant: "link", className: "h-auto px-0 rounded-none" },
      // Toggle state: `aria-pressed="true"` holds the hover tint (and primary its hover fill).
      { variant: "primary", className: "aria-pressed:bg-primary-hover" },
      { variant: ["secondary", "outline", "ghost", "quiet"], className: "aria-pressed:bg-background-active aria-pressed:text-foreground" },
    ],
    defaultVariants: { variant: "primary", size: "md", shape: "pill" },
  },
);

type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>;

// A reasoned disabled button still receives hover (for its tooltip) but must not look actionable:
// on hover it keeps its resting fill. Pressed toggles rest on their pressed fill.
const EXPLAINED_DISABLED_HOVER: Record<ButtonVariant, string> = {
  primary: "aria-disabled:hover:bg-primary",
  secondary: "aria-disabled:hover:bg-secondary",
  outline: "aria-disabled:hover:bg-background-control",
  ghost: "aria-disabled:hover:bg-transparent",
  quiet: "aria-disabled:hover:bg-transparent aria-disabled:hover:text-foreground-tertiary",
  danger: "aria-disabled:hover:bg-destructive-subtle",
  link: "aria-disabled:hover:no-underline",
};
const EXPLAINED_DISABLED_PRESSED_HOVER: Partial<Record<ButtonVariant, string>> = {
  primary: "aria-disabled:hover:bg-primary-hover",
  secondary: "aria-disabled:hover:bg-background-active",
  outline: "aria-disabled:hover:bg-background-active",
  ghost: "aria-disabled:hover:bg-background-active",
  quiet: "aria-disabled:hover:bg-background-active",
};

type NativeButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onCopy">;

/** Link attributes a `reloadDocument` Button accepts. Declared once here so Button keeps one new own prop. */
type DocumentLinkAttributes = Pick<AnchorHTMLAttributes<HTMLAnchorElement>, "target" | "rel" | "download">;

export interface ButtonProps extends NativeButtonProps, DocumentLinkAttributes, VariantProps<typeof buttonVariants> {
  ref?: Ref<HTMLButtonElement>;
  /** Render the single child (e.g. a Next `<Link>`) with button styles instead of a `<button>`. */
  asChild?: boolean;
  /** Navigate on press through the Kit router (client-side in Next via NextKitProvider). */
  href?: string;
  /**
   * With `href`, a real browser navigation: renders a plain `<a href>` that the Kit router never intercepts, so the
   * page unloads and the request is made. Use it for an API route that sets a cookie and redirects, a file download
   * or a sign-out. It keeps every variant and size, and `loading` or `disabled` still make it a non-navigating,
   * unfocusable link. No effect without `href`, with `asChild`, or while `pending` or `disabledReason` turn it into a
   * button.
   *
   * It brings `target`, `rel` and `download`, which apply only here: `target="_blank"` also adds
   * `rel="noopener noreferrer"` (merged with your `rel`) and a screen-reader note that it opens in a new tab;
   * `download` (true, or a file name) downloads the target.
   */
  reloadDocument?: boolean;
  /** Shows a spinner, keeps the width, and blocks presses. The button is natively disabled, so it drops keyboard focus; use `pending` for an action the person just started from the keyboard. */
  loading?: boolean;
  /**
   * An action is in flight. Sets `aria-busy="true"` and `aria-disabled="true"`, shows a spinner before the label,
   * and ignores click, Enter and Space, but never sets `disabled`, so focus stays on the button the person pressed.
   * Replace the label while it is set (for example "Checking outcome…"); the spinner is decorative and adds no name.
   * With an `href` it renders as a non-link `button` and does not navigate. `loading` and `disabled` win over it;
   * no effect with `asChild`.
   */
  pending?: boolean;
  /**
   * With `disabled`, keeps the button focusable (`aria-disabled`), ignores presses and shows this
   * reason in a tooltip on hover and focus, announced through `aria-describedby`. With an `href` it renders as a
   * non-link `button` element (role button) and does not navigate. Has no effect while `loading` or with `asChild`.
   */
  disabledReason?: string;
  /** React Aria press handler (mouse, touch, keyboard, screen reader). `onClick` works too, keyboard included. */
  onPress?: () => void;
  /** React Aria press start (pointer down, or Space/Enter down). Used by `HoldToConfirmButton`. */
  onPressStart?: (event: PressEvent) => void;
  /** React Aria press end (release, pointer leaving the button, or key up). */
  onPressEnd?: (event: PressEvent) => void;
}

/**
 * The action primitive: pill-shaped, 32px by default, cobalt `primary`,
 * soft-tint `danger`. A default-tone Icon follows the label color.
 *
 * Toggle: pass `aria-pressed` (true/false) for an on/off button such as a panel
 * toggle; the pressed state is styled and announced. Don't pair it with
 * `aria-expanded` on the same button.
 *
 * Icon-only buttons: use `size="icon-xs" | "icon-sm" | "icon" | "icon-lg"` and an `aria-label`. They are square, centre
 * their icon and drop the horizontal padding. A text size holding only a named icon is centred and squared too (whatever
 * `w-*` or `justify-*` a caller forces), but warns in development; never force a text-size button narrower than its label.
 *
 * Touch targets: on coarse pointers (`@media (pointer: coarse)`) every size, icon sizes included, gets an
 * invisible hit area of at least 44×44px, centred on the button, through an `::after` pseudo-element. The visible
 * size and layout never change. Dense toolbars that place buttons closer than 44px apart get overlapping hit areas
 * (the later button in DOM order wins the overlap). The button is its own positioning context (`relative`); a
 * caller's `absolute`/`fixed`/`sticky` replaces it, but `static` would detach the hit area.
 *
 * Disabled with a reason: `disabled` plus `disabledReason` keeps the button focusable so keyboard and
 * touch users can learn why an action is unavailable, instead of a dead native `disabled` button.
 * It then renders two sibling nodes, the button and a visually hidden reason `<span>`, not one element:
 * wrap it (for example in a `<span className="inline-flex">`) where a parent styles or counts its direct
 * children (`:last-child`, `divide-*`, sibling spacing selectors) or expects a single child element.
 *
 * Navigation: `href` goes through the Kit router (client-side in Next). Add `reloadDocument` when the target
 * must be a real page load, such as an API route that redirects to another site, a download or a sign-out.
 *
 * Renders a native `<button>` driven by React Aria's `useButton`, with DOM
 * props merged in. That keeps it usable both inside React Aria triggers
 * (MenuTrigger, DialogTrigger) and as the `asChild` child of a Radix trigger.
 */
export function Button({
  className,
  variant,
  size,
  shape,
  asChild = false,
  href,
  reloadDocument = false,
  target,
  rel,
  download,
  loading = false,
  pending = false,
  disabled,
  disabledReason,
  onPress,
  onPressStart,
  onPressEnd,
  onClick,
  children,
  ref,
  ...props
}: ButtonProps) {
  const objectRef = useObjectRef(ref);
  const isDisabled = disabled || loading;
  const reasonId = useId();
  // Loading wins: a pending button is natively disabled and never explains itself.
  const explainsDisabled = Boolean(disabled && disabledReason && !loading && !asChild);
  // Pending only applies to a live button: loading and disabled already block it natively.
  const isPending = Boolean(pending && !isDisabled && !asChild);
  // Presses are swallowed by the Kit, not by the browser, so the button stays focusable.
  const blocksPress = explainsDisabled || isPending;
  const iconOnly = !asChild && !href && Boolean(props["aria-label"] ?? props["aria-labelledby"]) && isIconOnlyContent(children);
  if (iconOnly && size && !String(size).startsWith("icon")) warnTextSizeIconOnly(String(size));
  const isPressedToggle = props["aria-pressed"] === true || props["aria-pressed"] === "true";
  const classes = cn(
    buttonVariants({ variant, size, shape }),
    // Hover must reach the tooltip, so the reasoned button re-enables pointer events, but keeps its resting look.
    explainsDisabled && "aria-disabled:pointer-events-auto aria-disabled:cursor-not-allowed",
    // A pending button keeps its resting hover look and reads as working (progress cursor); it shares the one disabled opacity.
    isPending && "aria-disabled:pointer-events-auto aria-disabled:cursor-progress",
    blocksPress && ((isPressedToggle && EXPLAINED_DISABLED_PRESSED_HOVER[variant ?? "primary"]) || EXPLAINED_DISABLED_HOVER[variant ?? "primary"]),
    className,
  );
  const { buttonProps, isPressed } = useButton(
    // onClick goes through React Aria as well: it cancels the browser's own
    // Enter/Space activation and re-fires only the onClick it was given, so a
    // click handler merged straight onto the element never sees keyboard presses.
    {
      elementType: "button",
      isDisabled,
      // A reasoned button is blocked by React Aria (no presses, no pressed state) but not natively disabled.
      onPress: blocksPress ? undefined : onPress,
      onPressStart: blocksPress ? undefined : onPressStart,
      onPressEnd: blocksPress ? undefined : onPressEnd,
      // React Aria types the target as any focusable element; here it is always this <button>.
      onClick: blocksPress ? undefined : (onClick as AriaButtonOptions<"button">["onClick"]),
      // Never submits a form while explaining why it can't, or while an action is in flight.
      type: blocksPress ? "button" : (props.type ?? "button"),
    },
    objectRef,
  );

  if (asChild) {
    return (
      <Slot data-slot="button" data-variant={variant ?? "primary"} className={classes} {...props} onClick={onClick}>
        {children}
      </Slot>
    );
  }

  if (href && !blocksPress && reloadDocument) {
    return (
      <DocumentLink
        href={href}
        isDisabled={isDisabled}
        className={classes}
        variant={variant}
        size={size}
        target={target}
        rel={rel}
        download={download}
        aria-label={props["aria-label"]}
        onPress={onPress}
      >
        {children}
      </DocumentLink>
    );
  }

  if (href && !blocksPress) {
    return (
      <AriaLink
        href={href}
        isDisabled={isDisabled}
        data-slot="button"
        className={classes}
        aria-label={props["aria-label"]}
        onPress={onPress}
      >
        {children}
      </AriaLink>
    );
  }

  const button = (
    <button
      {...mergeProps(props, buttonProps)}
      ref={objectRef}
      data-slot="button"
      data-variant={variant ?? "primary"}
      data-size={size ?? "md"}
      data-icon-only={(iconOnly || String(size ?? "").startsWith("icon")) ? "" : undefined}
      data-pressed={isPressed || undefined}
      aria-busy={loading || isPending ? true : props["aria-busy"]}
      aria-disabled={isPending ? true : props["aria-disabled"]}
      {...(explainsDisabled
        ? {
            disabled: undefined,
            "aria-disabled": true,
            "aria-describedby": [props["aria-describedby"], reasonId].filter(Boolean).join(" "),
          }
        : null)}
      className={classes}
    >
      {isPending ? <Spinner size="sm" label="" /> : null}
      {loading ? (
        <>
          <Spinner size="sm" label="" className={
            // position-exception: loading spinner overlays the reserved button label
            "absolute"
          } />
          {/* Keeps the label's width while hidden, so the button doesn't jump. */}
          <span className="invisible contents">{children}</span>
        </>
      ) : (
        children
      )}
    </button>
  );

  if (!explainsDisabled) return button;
  return (
    <>
      <Tooltip content={disabledReason}>{button}</Tooltip>
      {/* A sibling, not a child: inside the button it would become part of the accessible name. */}
      <span id={reasonId} className="sr-only">{disabledReason}</span>
    </>
  );
}

interface DocumentLinkProps {
  href: string;
  isDisabled: boolean;
  className: string;
  variant: ButtonProps["variant"];
  size: ButtonProps["size"];
  target?: HTMLAttributeAnchorTarget;
  rel?: string;
  download?: boolean | string;
  "aria-label"?: string;
  onPress?: () => void;
  children?: ReactNode;
}

/**
 * A plain `<a href>` styled as a Button. It is deliberately not React Aria's Link and does not use `usePress`:
 * nothing here calls the router or cancels the click, so the browser performs the navigation. Pointer and key
 * handlers only draw the pressed state. Disabled, it drops the `href` and leaves the tab order, as
 * `<Button href disabled>` does.
 */
function DocumentLink({ href, isDisabled, className, variant, size, target, rel, download, onPress, children, ...rest }: DocumentLinkProps) {
  const t = useKitMessages();
  const [isPressed, setPressed] = useState(false);
  const opensNewTab = target === "_blank";
  const relTokens = new Set((rel ?? "").split(/\s+/).filter(Boolean));
  if (opensNewTab) {
    relTokens.add("noopener");
    relTokens.add("noreferrer");
  }
  const release = () => setPressed(false);
  return (
    <a
      {...rest}
      href={isDisabled ? undefined : href}
      target={isDisabled ? undefined : target}
      rel={!isDisabled && relTokens.size ? [...relTokens].join(" ") : undefined}
      download={isDisabled ? undefined : download}
      role={isDisabled ? "link" : undefined}
      aria-disabled={isDisabled || undefined}
      data-slot="button"
      data-variant={variant ?? "primary"}
      data-size={size ?? "md"}
      data-pressed={isPressed || undefined}
      data-disabled={isDisabled || undefined}
      className={className}
      onClick={isDisabled ? (event) => event.preventDefault() : () => onPress?.()}
      onPointerDown={(event) => { if (!isDisabled && event.button === 0) setPressed(true); }}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onKeyDown={(event) => { if (!isDisabled && event.key === "Enter") setPressed(true); }}
      onKeyUp={release}
      onBlur={release}
    >
      {children}
      {opensNewTab && !isDisabled ? <span className="sr-only"> {t("(opens in a new tab)")}</span> : null}
    </a>
  );
}
