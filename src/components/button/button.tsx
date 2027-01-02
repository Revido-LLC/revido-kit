"use client";

import { type VariantProps } from "class-variance-authority";
import { useId, useState, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type HTMLAttributeAnchorTarget, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode, type Ref, type ReactElement } from "react";
import { mergeProps, useButton, useObjectRef, type AriaButtonOptions, type PressEvent } from "react-aria";
import { Link as AriaLink, type LinkProps as AriaLinkProps } from "react-aria-components";
import type { Complete, NeedsOfButton } from "../../lib/complete-props";
import { cn, cvaMerged } from "../../lib/cn";
import { actionIconColor, controlHeight, controlIconSize, touchTarget } from "../../lib/control-styles";
import { Slot } from "../../lib/slot";
import { pressShadow } from "../../lib/surface-styles";
import { useKitMessages } from "../../providers/kit-messages";
import { Spinner } from "../spinner/spinner";
import { Tooltip } from "../tooltip/tooltip";

/**
 * Button styles. Exported so non-button elements (e.g. a Next `<Link>`) can
 * look like a button — prefer `<Button asChild>` or `<Button href>` though.
 */
export const buttonVariants = cvaMerged(
  [
    "relative inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap font-medium",
    "transition-[background-color,border-color,color,box-shadow,opacity,transform] duration-(--duration-fast) ease-standard motion-reduce:transition-none",
    "outline-none focus-visible:ring-2 focus-visible:ring-ring",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    actionIconColor,
    "cursor-pointer select-none",
    touchTarget,
  ],
  {
    variants: {
      /** Action priority: primary for the main action, secondary or ghost for quieter ones, danger for destructive ones. */
      variant: {
        primary: `bg-primary text-primary-foreground shadow-button hover:bg-primary-hover pressed:bg-primary-hover pressed:brightness-90 focus-visible:ring-offset-2 focus-visible:ring-offset-background ${pressShadow}`,
        secondary: `bg-secondary text-secondary-foreground hover:bg-secondary-hover pressed:bg-background-active ${pressShadow}`,
        outline: `border border-input bg-background-control text-foreground shadow-control hover:bg-background-hover pressed:bg-background-active ${pressShadow}`,
        /** Outlined with brand-coloured text: a repeated action (one per row or card) beside a single filled primary. */
        "primary-outline": `border border-input bg-background-control text-primary-text shadow-control hover:bg-primary-subtle hover:text-primary-text-hover pressed:bg-primary/20 ${pressShadow}`,
        ghost: "text-foreground hover:bg-background-hover pressed:bg-background-active",
        quiet: "text-foreground-tertiary hover:bg-background-hover hover:text-foreground pressed:bg-background-active",
        danger: `bg-destructive-subtle text-destructive hover:bg-destructive-subtle-hover pressed:bg-destructive/25 ${pressShadow}`,
        link: "h-auto rounded-none px-0 text-primary-text underline-offset-4 hover:text-primary-text-hover hover:underline pressed:opacity-75",
      },
      /** Button height: a compact size in dense toolbars, an icon size for icon-only buttons. */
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
      /** `button` (default) follows the theme's `radius.button`, `control` matches form fields, `pill` is always round. */
      shape: { button: "rounded-button", pill: "rounded-pill", control: "rounded-control" },
      /**
       * `content` lets the button grow with what it holds: a title over a detail, or a name that wraps. The text starts at
       * the start, in normal weight, and one line is as high as the size. `fixed` (default) is one line and cuts off the rest.
       */
      height: { fixed: "", content: "h-auto min-w-0 shrink justify-start text-start font-normal whitespace-normal" },
    },
    compoundVariants: [
      { variant: "link", className: "h-auto px-0 rounded-none" },
      { height: "content", size: "xs", className: "min-h-(--size-step-6) py-0.75" },
      { height: "content", size: "sm", className: "min-h-control-height-sm py-1.25" },
      { height: "content", size: "md", className: "min-h-control-height-md py-1.25" },
      { height: "content", size: "lg", className: "min-h-control-height-lg py-2.25" },
      { height: "content", variant: "link", className: "min-h-0 py-0" },
      // Toggle state: `aria-pressed="true"` holds the hover tint (and primary its hover fill).
      { variant: "primary", className: "aria-pressed:bg-primary-hover" },
      { variant: ["secondary", "outline", "ghost", "quiet"], className: "aria-pressed:bg-background-active aria-pressed:text-foreground" },
      { variant: "primary-outline", className: "aria-pressed:bg-primary/20" },
    ],
    defaultVariants: { variant: "primary", size: "md", shape: "button", height: "fixed" },
  },
);

type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>;

// A reasoned disabled button still receives hover (for its tooltip) but must not look actionable:
// on hover it keeps its resting fill. Pressed toggles rest on their pressed fill.
const EXPLAINED_DISABLED_HOVER: Record<ButtonVariant, string> = {
  primary: "aria-disabled:hover:bg-primary",
  secondary: "aria-disabled:hover:bg-secondary",
  outline: "aria-disabled:hover:bg-background-control",
  "primary-outline": "aria-disabled:hover:bg-background-control aria-disabled:hover:text-primary-text",
  ghost: "aria-disabled:hover:bg-transparent",
  quiet: "aria-disabled:hover:bg-transparent aria-disabled:hover:text-foreground-tertiary",
  danger: "aria-disabled:hover:bg-destructive-subtle",
  link: "aria-disabled:hover:no-underline aria-disabled:hover:text-primary-text",
};
const EXPLAINED_DISABLED_PRESSED_HOVER: Partial<Record<ButtonVariant, string>> = {
  primary: "aria-disabled:hover:bg-primary-hover",
  secondary: "aria-disabled:hover:bg-background-active",
  outline: "aria-disabled:hover:bg-background-active",
  "primary-outline": "aria-disabled:hover:bg-primary/20",
  ghost: "aria-disabled:hover:bg-background-active",
  quiet: "aria-disabled:hover:bg-background-active",
};

// Tactile press feedback belongs to a live button only. These repeat pressShadow's modifiers as
// shadow-none, so the class merger drops the shadow entirely for disabled, loading, pending and
// reasoned buttons while their pressed fill stays crisp.
const SUPPRESSED_PRESS_SHADOW =
  "shadow-none active:shadow-none pressed:shadow-none [&:active:not(:disabled):not([data-disabled])]:shadow-none";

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
 * The action primitive: 32px by default, cobalt `primary`, soft-tint `danger`,
 * with corners from the theme's `radius.button` (8px unless the theme changes it). A default-tone Icon follows the label color.
 *
 * One line high by default. `height="content"` is for a button that holds more: a title over a detail, or a name that
 * wraps. For a row in a list use `ListRowButton`.
 *
 * Toggle: pass `aria-pressed` (true/false) for an on/off button such as a panel
 * toggle; the pressed state is styled and announced. Don't pair it with
 * `aria-expanded` on the same button.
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
export function Button<P extends ButtonProps>(props: Complete<P, ButtonProps, NeedsOfButton<P>>): ReactElement | null;
export function Button({
  className,
  variant,
  size,
  height,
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
  const isIconButton = size === "icon-xs" || size === "icon-sm" || size === "icon" || size === "icon-lg";
  const overlaySpinner = loading || (isPending && isIconButton);
  const isPressedToggle = props["aria-pressed"] === true || props["aria-pressed"] === "true";
  const classes = cn(
    // A pill around several lines cuts into them.
    buttonVariants({ variant, size, height, shape: shape ?? (height === "content" ? "control" : undefined) }),
    // Hover must reach the tooltip, so the reasoned button re-enables pointer events, but keeps its resting look.
    explainsDisabled && "aria-disabled:pointer-events-auto aria-disabled:cursor-not-allowed",
    // A pending button keeps its resting hover look and reads as working (progress cursor); it shares the one disabled opacity.
    isPending && "aria-disabled:pointer-events-auto aria-disabled:cursor-progress",
    blocksPress && ((isPressedToggle && EXPLAINED_DISABLED_PRESSED_HOVER[variant ?? "primary"]) || EXPLAINED_DISABLED_HOVER[variant ?? "primary"]),
    (isDisabled || isPending || explainsDisabled) && SUPPRESSED_PRESS_SHADOW,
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
      <Slot ref={objectRef} data-slot="button" data-variant={variant ?? "primary"} className={classes} {...props} onClick={onClick}>
        {children}
      </Slot>
    );
  }

  // A link renders an <a>, not the <button> `props` were typed for. Everything else a parent hands this Button (a
  // Tooltip's hover, focus and keyboard handlers, tabIndex, aria-describedby, data-*) and the ref belong on that <a>.
  const { type: _buttonType, ...linkProps } = props;

  if (href && !blocksPress && reloadDocument) {
    return (
      <DocumentLink
        {...(linkProps as DocumentLinkRest)}
        ref={objectRef as Ref<HTMLAnchorElement>}
        href={href}
        isDisabled={isDisabled}
        className={classes}
        variant={variant}
        size={size}
        target={target}
        rel={rel}
        download={download}
        onPress={onPress}
        onClick={onClick as DocumentLinkProps["onClick"]}
      >
        {children}
      </DocumentLink>
    );
  }

  if (href && !blocksPress) {
    return (
      <AriaLink
        {...(linkProps as Omit<AriaLinkProps, "children" | "className" | "style">)}
        ref={objectRef as Ref<HTMLAnchorElement>}
        href={href}
        isDisabled={isDisabled}
        data-slot="button"
        className={classes}
        onPress={onPress}
        onClick={onClick as AriaLinkProps["onClick"]}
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
      {isPending && !isIconButton ? <Spinner size="sm" label="" /> : null}
      {overlaySpinner ? (
        <>
          <Spinner size="sm" label="" className={
            // position-exception: loading/icon-pending spinner overlays the reserved button label
            "absolute"
          } />
          {/* Transparent, not `invisible`: the label keeps its width and still names the button for screen readers. */}
          <span data-slot="button-loading-label" className="inline-flex min-w-0 items-center justify-center [gap:inherit] opacity-0">{children}</span>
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

type DocumentLinkRest = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className" | "children" | "onClick" | "target" | "rel" | "download">;

interface DocumentLinkProps extends DocumentLinkRest {
  ref?: Ref<HTMLAnchorElement>;
  onClick?: AnchorHTMLAttributes<HTMLAnchorElement>["onClick"];
  href: string;
  isDisabled: boolean;
  className: string;
  variant: ButtonProps["variant"];
  size: ButtonProps["size"];
  target?: HTMLAttributeAnchorTarget;
  rel?: string;
  download?: boolean | string;
  onPress?: () => void;
  children?: ReactNode;
}

/**
 * A plain `<a href>` styled as a Button. It is deliberately not React Aria's Link and does not use `usePress`:
 * nothing here calls the router or cancels the click, so the browser performs the navigation. Pointer and key
 * handlers only draw the pressed state. Disabled, it drops the `href` and leaves the tab order, as
 * `<Button href disabled>` does.
 */
function DocumentLink({ ref, href, isDisabled, className, variant, size, target, rel, download, onPress, onClick, children, ...rest }: DocumentLinkProps) {
  const t = useKitMessages();
  const [isPressed, setPressed] = useState(false);
  const opensNewTab = target === "_blank";
  const relTokens = new Set((rel ?? "").split(/\s+/).filter(Boolean));
  if (opensNewTab) {
    relTokens.add("noopener");
    relTokens.add("noreferrer");
  }
  const release = () => setPressed(false);
  // The Button's own press-state handlers chain with the ones a parent injected (a Tooltip's pointer, focus and key
  // handlers) instead of replacing them, so the pressed look and the parent's behaviour both keep working.
  const own = {
    href: isDisabled ? undefined : href,
    target: isDisabled ? undefined : target,
    rel: !isDisabled && relTokens.size ? [...relTokens].join(" ") : undefined,
    download: isDisabled ? undefined : download,
    role: isDisabled ? "link" : undefined,
    "aria-disabled": isDisabled || undefined,
    "data-slot": "button",
    "data-variant": variant ?? "primary",
    "data-size": size ?? "md",
    "data-pressed": isPressed || undefined,
    "data-disabled": isDisabled || undefined,
    className,
    onClick: isDisabled ? (event: MouseEvent<HTMLAnchorElement>) => event.preventDefault() : (event: MouseEvent<HTMLAnchorElement>) => { onClick?.(event); onPress?.(); },
    onPointerDown: (event: PointerEvent<HTMLAnchorElement>) => { if (!isDisabled && event.button === 0) setPressed(true); },
    onPointerUp: release,
    onPointerLeave: release,
    onPointerCancel: release,
    onKeyDown: (event: KeyboardEvent<HTMLAnchorElement>) => { if (!isDisabled && event.key === "Enter") setPressed(true); },
    onKeyUp: release,
    onBlur: release,
  };
  return (
    <a {...mergeProps(rest, own)} ref={ref}>
      {children}
      {opensNewTab && !isDisabled ? <span className="sr-only"> {t("(opens in a new tab)")}</span> : null}
    </a>
  );
}
