"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, Ref } from "react";
import { mergeProps, useButton, useObjectRef, type AriaButtonOptions, type PressEvent } from "react-aria";
import { Link as AriaLink } from "react-aria-components";
import { cn } from "../../lib/cn";
import { Slot } from "../../lib/slot";
import { Spinner } from "../spinner/spinner";

/**
 * Button styles. Exported so non-button elements (e.g. a Next `<Link>`) can
 * look like a button — prefer `<Button asChild>` or `<Button href>` though.
 */
export const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-pill font-medium",
    "transition-[background-color,border-color,color,box-shadow] duration-(--duration-fast) ease-standard",
    "outline-none focus-visible:ring-3 focus-visible:ring-ring/35",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    "cursor-pointer select-none",
  ],
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary-hover pressed:bg-primary-hover pressed:brightness-90",
        secondary: "bg-secondary text-secondary-foreground hover:bg-background-active",
        outline: "border border-input bg-background-raised text-foreground hover:bg-background-hover pressed:bg-background-active",
        ghost: "text-foreground hover:bg-background-hover pressed:bg-background-active",
        danger: "bg-destructive-subtle text-destructive hover:bg-destructive/20",
        link: "h-auto rounded-none px-0 text-primary-text underline-offset-4 hover:underline",
      },
      size: {
        xs: "h-6 px-2.5 text-xs",
        sm: "h-control-compact px-3 text-xs",
        md: "h-control px-3.5 text-body",
        lg: "h-9 px-4 text-sm",
        "icon-xs": "size-6",
        "icon-sm": "size-control-compact",
        icon: "size-control",
        "icon-lg": "size-9",
      },
    },
    compoundVariants: [
      { variant: "link", className: "h-auto px-0" },
      // Toggle state: `aria-pressed="true"` holds the hover tint (and primary its hover fill).
      { variant: "primary", className: "aria-pressed:bg-primary-hover" },
      { variant: ["secondary", "outline", "ghost"], className: "aria-pressed:bg-background-active aria-pressed:text-foreground" },
    ],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type NativeButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onCopy">;

export interface ButtonProps extends NativeButtonProps, VariantProps<typeof buttonVariants> {
  ref?: Ref<HTMLButtonElement>;
  /** Render the single child (e.g. a Next `<Link>`) with button styles instead of a `<button>`. */
  asChild?: boolean;
  /** Navigate on press through the Kit router (client-side in Next via NextKitProvider). */
  href?: string;
  /** Shows a spinner, keeps the width, and blocks presses. */
  loading?: boolean;
  /** React Aria press handler (mouse, touch, keyboard, screen reader). `onClick` works too, keyboard included. */
  onPress?: () => void;
  /** React Aria press start (pointer down, or Space/Enter down). Used by `HoldToConfirmButton`. */
  onPressStart?: (event: PressEvent) => void;
  /** React Aria press end (release, pointer leaving the button, or key up). */
  onPressEnd?: (event: PressEvent) => void;
}

/**
 * The action primitive: pill-shaped, 32px by default, cobalt `primary`,
 * soft-tint `danger`.
 *
 * Toggle: pass `aria-pressed` (true/false) for an on/off button such as a panel
 * toggle; the pressed state is styled and announced. Don't pair it with
 * `aria-expanded` on the same button.
 *
 * Renders a native `<button>` driven by React Aria's `useButton`, with DOM
 * props merged in. That keeps it usable both inside React Aria triggers
 * (MenuTrigger, DialogTrigger) and as the `asChild` child of a Radix trigger.
 */
export function Button({
  className,
  variant,
  size,
  asChild = false,
  href,
  loading = false,
  disabled,
  onPress,
  onPressStart,
  onPressEnd,
  onClick,
  children,
  ref,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className);
  const objectRef = useObjectRef(ref);
  const isDisabled = disabled || loading;
  const { buttonProps, isPressed } = useButton(
    // onClick goes through React Aria as well: it cancels the browser's own
    // Enter/Space activation and re-fires only the onClick it was given, so a
    // click handler merged straight onto the element never sees keyboard presses.
    {
      elementType: "button",
      isDisabled,
      onPress,
      onPressStart,
      onPressEnd,
      // React Aria types the target as any focusable element; here it is always this <button>.
      onClick: onClick as AriaButtonOptions<"button">["onClick"],
      type: props.type ?? "button",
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

  if (href) {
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

  return (
    <button
      {...mergeProps(props, buttonProps)}
      ref={objectRef}
      data-slot="button"
      data-variant={variant ?? "primary"}
      data-size={size ?? "md"}
      data-pressed={isPressed || undefined}
      aria-busy={loading || undefined}
      className={classes}
    >
      {loading ? (
        <>
          <Spinner size="sm" label="" className="absolute" />
          {/* Keeps the label's width while hidden, so the button doesn't jump. */}
          <span className="invisible contents">{children}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
