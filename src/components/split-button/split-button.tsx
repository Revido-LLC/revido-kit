"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { Button as AriaButton, Link as AriaLink, type Key } from "react-aria-components";
import { cn } from "../../lib/cn";
import { Button, buttonVariants } from "../button/button";
import { Menu, MenuTrigger } from "../menu/menu";
import { Spinner } from "../spinner/spinner";
import { toast } from "../toast/toast";

/** A primary action and its related options, sharing Kit Button's pill shape. */
export interface SplitButtonProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  ref?: Ref<HTMLDivElement>;
  /** Visible and accessible name of the primary action. */
  label: string;
  /** Decorative leading icon. */
  icon?: ReactNode;
  /** Run the primary action. A returned promise drives pending, success and error feedback. */
  onPress?: () => void | Promise<void>;
  /** Navigate through the Kit router instead of running an action. */
  href?: string;
  /** Link target when `href` is supplied. */
  target?: string;
  /** Link relationship when `href` is supplied. */
  rel?: string;
  /** Ordinary Kit MenuItem, MenuSection and MenuSeparator children. */
  children: ReactNode;
  /** Optional menu action handler; returned promises share the primary action's feedback. */
  onAction?: (key: Key) => void | Promise<void>;
  /** Accessible name of the chevron trigger and its menu. Default: "More options". */
  menuLabel?: string;
  /** Button intent. Default: `primary`. */
  variant?: "primary" | "secondary" | "outline" | "ghost";
  /** Button height and typography. Default: `md` (32px). */
  size?: "xs" | "sm" | "md" | "lg";
  /** Controlled pending state, in addition to pending promises. Keeps width and blocks presses. */
  isPending?: boolean;
  /** Completion label shown with a check and announced for 1.5 seconds. Default: "Done". */
  successLabel?: string;
  /** Error announcement and Kit toast title. Default: "Unable to complete the action. Try again." */
  errorMessage?: string;
  /** Disable both segments. */
  isDisabled?: boolean;
  /** Disable only the options menu, including ArrowDown from the primary action. */
  menuDisabled?: boolean;
}

const ICON_SIZES = { xs: "icon-xs", sm: "icon-sm", md: "icon", lg: "icon-lg" } as const;
const DIVIDERS = {
  primary: "border-primary-foreground/20",
  secondary: "border-secondary-foreground/20",
  outline: "border-border",
  ghost: "border-border",
} as const;
// The group wrapper carries Button's surface for the shared pill. When both segments
// are disabled it must keep that resting surface on hover instead of lighting up.
const DISABLED_WRAPPER_HOVER: Record<"primary" | "secondary" | "outline" | "ghost", string> = {
  primary: "has-[:disabled]:hover:bg-primary",
  secondary: "has-[:disabled]:hover:bg-secondary",
  outline: "has-[:disabled]:hover:bg-background-control",
  ghost: "has-[:disabled]:hover:bg-transparent",
};

/**
 * A reusable primary-action-plus-options control: copy, save, export, create
 * or merge. Both parts share Button's pill, variant and size; the chevron
 * opens a Kit Menu at bottom end. Async actions get width-preserving pending
 * feedback, a transient success label and accessible error/toast feedback.
 *
 * Use Button for a single action, Menu for options without a primary action,
 * and Select for choosing a form value.
 */
export function SplitButton({
  label,
  icon,
  onPress,
  href,
  target,
  rel,
  children,
  onAction,
  menuLabel: menuLabelMessageOverride,
  variant = "primary",
  size = "md",
  isPending = false,
  successLabel: successLabelMessageOverride,
  errorMessage: errorMessageMessageOverride,
  isDisabled = false,
  menuDisabled = false,
  className,
  onKeyDownCapture,
  ref,
  ...props
}: SplitButtonProps) {
  const t = useKitMessages();
  const menuLabel = menuLabelMessageOverride === undefined ? t("More options") : menuLabelMessageOverride;
  const successLabel = successLabelMessageOverride === undefined ? t("Done") : successLabelMessageOverride;
  const errorMessage = errorMessageMessageOverride === undefined ? t("Unable to complete the action. Try again.") : errorMessageMessageOverride;
  const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle");
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const running = useRef(false);
  const mounted = useRef(true);
  const pending = isPending || status === "pending";
  const succeeded = status === "success" && !pending;
  const completionLabel = successLabel || t("Done");

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  const runAction = async (action?: () => void | Promise<void>) => {
    // The ref closes the gap before React renders the disabled pending state.
    if (!action || running.current || isPending || isDisabled) return;
    running.current = true;
    clearTimeout(timer.current);
    setStatus("idle");
    try {
      const result = action();
      if (!result) return;
      setStatus("pending");
      await result;
      if (!mounted.current) return;
      setStatus("success");
      timer.current = setTimeout(() => setStatus("idle"), 1500);
    } catch (error) {
      if (!mounted.current) return;
      setStatus("error");
      toast.error(errorMessage, { description: error instanceof Error ? error.message : undefined });
    } finally {
      running.current = false;
    }
  };

  const content = (
    <>
      {href && pending ? <Spinner size="sm" label="" className={
        // position-exception: pending spinner overlays the reserved label
        "absolute"
      } /> : null}
      {/* Both labels stay in the same grid cell, reserving width through all feedback states. */}
      <span className="grid items-center">
        <span
          data-slot="split-button-label"
          aria-hidden={pending || succeeded || undefined}
          className={cn("col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5", (pending || succeeded) && "invisible")}
        >
          {icon ? <span aria-hidden className="inline-flex">{icon}</span> : null}
          {label}
        </span>
        <span
          aria-hidden={!succeeded}
          className={cn("col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5", !succeeded && "invisible")}
        >
          <Check aria-hidden /> {completionLabel}
        </span>
      </span>
    </>
  );
  const primaryProps = {
    "data-slot": "split-button-primary",
    "data-variant": variant,
    "data-size": size,
    "aria-label": succeeded ? completionLabel : label,
    "aria-busy": pending || undefined,
    onPress: () => void runAction(onPress),
    className: cn(buttonVariants({ variant, size }), "h-full rounded-e-none border-0"),
  };

  return (
    <div
      ref={ref}
      data-slot="split-button"
      data-variant={variant}
      data-size={size}
      role="group"
      aria-label={t("{label} actions", { label })}
      {...props}
      className={cn(buttonVariants({ variant, size }), "gap-0 p-0", DISABLED_WRAPPER_HOVER[variant], className)}
      onKeyDownCapture={(event) => {
        onKeyDownCapture?.(event);
        if (event.defaultPrevented || event.key !== "ArrowDown" || isDisabled || menuDisabled) return;
        // Menu events bubble through the portal too. Leave its own arrow navigation alone.
        if (!event.currentTarget.contains(event.target as Node)) return;
        event.preventDefault();
        event.stopPropagation();
        // Escape should restore focus to the chevron, even when opened from the primary action.
        triggerRef.current?.focus();
        setMenuOpen(true);
      }}
    >
      {href ? (
        <AriaLink {...primaryProps} href={href} target={target} rel={rel} isDisabled={isDisabled || pending}>{content}</AriaLink>
      ) : (
        <Button {...primaryProps} variant={variant} size={size} disabled={isDisabled} loading={pending}>{content}</Button>
      )}
      <MenuTrigger
        isOpen={menuOpen && !isDisabled && !menuDisabled}
        onOpenChange={(open) => setMenuOpen(open && !isDisabled && !menuDisabled)}
      >
        <AriaButton
          ref={triggerRef}
          data-slot="split-button-trigger"
          aria-label={menuLabel}
          aria-haspopup="menu"
          isDisabled={isDisabled || menuDisabled}
          className={cn(buttonVariants({ variant, size: ICON_SIZES[size] }), "h-full rounded-s-none border-0 border-s", DIVIDERS[variant])}
        >
          <ChevronDown aria-hidden />
        </AriaButton>
        <Menu
          aria-label={menuLabel}
          placement="bottom end"
          autoFocus="first"
          onAction={onAction ? (key) => void runAction(() => onAction(key)) : undefined}
        >
          {children}
        </Menu>
      </MenuTrigger>
      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {succeeded ? completionLabel : status === "error" ? errorMessage : ""}
      </span>
    </div>
  );
}
