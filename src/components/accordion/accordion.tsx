"use client";

import { ChevronDown } from "lucide-react";
import { useContext, useMemo, useState, type ReactNode, type Ref } from "react";
import {
  Button as AriaButton,
  Disclosure,
  DisclosureGroup,
  DisclosurePanel,
  DisclosureStateContext,
  Heading,
  type ButtonProps as AriaButtonProps,
  type DisclosureGroupProps,
  type DisclosurePanelProps,
  type DisclosureProps,
  type Key,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { cardSurface } from "../../lib/surface-styles";
import { collapsiblePanel } from "../../lib/collapsible-panel";
import { createStyleContext } from "../../lib/create-style-context";

type AccordionStyleVariants = {
  variant: "default" | "bordered" | "flush";
  density: "default" | "compact";
};

const { StyleProvider, useStyleContext } = createStyleContext<AccordionStyleVariants>("Accordion");

/** Props for {@link Accordion}, the grouped disclosure root. */
export interface AccordionProps
  extends Omit<
    DisclosureGroupProps,
    "allowsMultipleExpanded" | "expandedKeys" | "defaultExpandedKeys" | "onExpandedChange" | "className" | "children"
  > {
  /**
   * How many sections may stay open. `single` keeps at most one; `multiple`
   * lets each section toggle on its own.
   * @default "single"
   */
  type?: "single" | "multiple";
  /**
   * Whether the open section can be closed again. With `type="single"` and
   * `false`, a press on the last open section is ignored. It governs user
   * interaction only; a controlled `expandedKeys` always wins.
   * @default true
   */
  isCollapsible?: boolean;
  /**
   * Frame treatment. `default` separates items with hairlines, `bordered`
   * adds a card frame, `flush` removes both for accordions nested in padded
   * content.
   * @default "default"
   */
  variant?: "default" | "bordered" | "flush";
  /**
   * Row height and type scale. `compact` fits property rails and dense panels.
   * @default "default"
   */
  density?: "default" | "compact";
  /** Controlled set of expanded item ids. */
  expandedKeys?: Iterable<Key>;
  /** Initially expanded item ids when uncontrolled. */
  defaultExpandedKeys?: Iterable<Key>;
  /** Called with the next expanded set after a section toggles. */
  onExpandedChange?: (keys: Set<Key>) => void;
  ref?: Ref<HTMLDivElement>;
  className?: string;
  /** AccordionItem sections rendered inside the group. */
  children?: ReactNode;
}

/**
 * A stack of collapsible sections, built on React Aria's DisclosureGroup. Use
 * it for secondary detail that can hide (settings groups, filters, FAQ blocks),
 * with `type="multiple"` when readers compare several sections at once.
 * It is not a tab system for switching views, and not for one lone section:
 * use Disclosure for that.
 *
 * The parts compose: `AccordionItem` per section, `AccordionTrigger` for its
 * heading row and `AccordionContent` for the panel. Variant and density flow to
 * every part through the Accordion style context.
 */
export function Accordion({
  type = "single",
  isCollapsible = true,
  variant = "default",
  density = "default",
  expandedKeys,
  defaultExpandedKeys,
  onExpandedChange,
  className,
  children,
  ...props
}: AccordionProps) {
  const [uncontrolledKeys, setUncontrolledKeys] = useState<Set<Key>>(() => new Set<Key>(defaultExpandedKeys ?? []));
  const isControlled = expandedKeys !== undefined;
  const currentKeys = useMemo(() => {
    const keys = isControlled ? new Set<Key>(expandedKeys) : uncontrolledKeys;
    // A single accordion never shows two open sections. React Aria enforces the
    // same by keeping the first key, but doing it here also covers controlled
    // parents that never update, without an extra render loop.
    if (type === "multiple" || keys.size <= 1) return keys;
    return new Set<Key>([keys.values().next().value!]);
  }, [isControlled, expandedKeys, uncontrolledKeys, type]);
  const changeKeys = (keys: Set<Key>) => {
    // Not collapsible: pressing the last open section is ignored, so the
    // accordion never ends up entirely closed.
    if (type === "single" && !isCollapsible && keys.size === 0 && currentKeys.size > 0) return;
    if (!isControlled) setUncontrolledKeys(keys);
    onExpandedChange?.(keys);
  };

  return (
    <StyleProvider value={{ variant, density }}>
      <DisclosureGroup
        {...props}
        data-slot="accordion"
        data-variant={variant}
        data-density={density}
        allowsMultipleExpanded={type === "multiple"}
        expandedKeys={currentKeys}
        onExpandedChange={changeKeys}
        className={cn(
          "flex min-w-0 flex-col",
          variant === "bordered" && cardSurface,
          className,
        )}
      >
        {children}
      </DisclosureGroup>
    </StyleProvider>
  );
}

/** Props for {@link AccordionItem}, one section of an Accordion. */
export interface AccordionItemProps extends Omit<DisclosureProps, "className" | "children" | "id"> {
  /** Stable id that links this item to `expandedKeys`. */
  id: string;
  ref?: Ref<HTMLDivElement>;
  className?: string;
  /** AccordionTrigger and AccordionContent rendered inside the section. */
  children: ReactNode;
}

/**
 * One section of an {@link Accordion}, built on React Aria's Disclosure. Its
 * `id` is the key reported through `expandedKeys` / `defaultExpandedKeys`.
 * Compose an `AccordionTrigger` and an `AccordionContent` inside. Pass
 * `isDisabled` to lock a single section without disabling the group.
 */
export function AccordionItem({ id, className, children, ...props }: AccordionItemProps) {
  const { variant } = useStyleContext();
  return (
    <Disclosure
      {...props}
      id={id}
      data-slot="accordion-item"
      className={cn(
        "min-w-0",
        variant !== "flush" && "border-b border-border-subtle last:border-b-0",
        className,
      )}
    >
      {children}
    </Disclosure>
  );
}

/** Props for {@link AccordionTrigger}, the heading button of a section. */
export interface AccordionTriggerProps extends Omit<AriaButtonProps, "slot" | "className" | "children"> {
  ref?: Ref<HTMLButtonElement>;
  className?: string;
  /** Trigger label or heading content for the accordion section. */
  children: ReactNode;
}

/**
 * The heading row of an {@link AccordionItem}: a real button in a level-3
 * heading, labelled by its children, with the rotating chevron on the start
 * side. React Aria wires `aria-expanded` and `aria-controls` to the section's
 * panel, and Enter, Space and pointer presses toggle it.
 */
export function AccordionTrigger({ className, children, ...props }: AccordionTriggerProps) {
  const { density = "default" } = useStyleContext();
  const state = useContext(DisclosureStateContext);
  const expanded = state?.isExpanded ?? false;
  const compact = density === "compact";

  return (
    <Heading className="m-0 min-w-0">
      <AriaButton
        {...props}
        slot="trigger"
        data-slot="accordion-trigger"
        className={cn(
          "flex w-full cursor-pointer items-start gap-2 rounded-control font-medium text-foreground-secondary outline-none",
          "transition-colors duration-(--duration-fast) ease-standard hover:text-foreground pressed:bg-background-hover motion-reduce:transition-none",
          "focus-visible:ring-2 focus-visible:ring-ring",
          "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:text-foreground-secondary",
          compact ? "px-3 py-2 text-xs" : "px-4 py-3 text-body",
          className,
        )}
      >
        <span className="flex h-lh shrink-0 items-center">
          <ChevronDown
            aria-hidden="true"
            data-slot="accordion-chevron"
            className={cn(
              "transition-transform duration-(--duration-base) ease-standard motion-reduce:transition-none",
              expanded ? "rotate-0" : "-rotate-90",
              compact ? "size-(--size-step-3-5)" : "size-(--size-step-4)",
            )}
          />
        </span>
        <span className="min-w-0 text-start">{children}</span>
      </AriaButton>
    </Heading>
  );
}

/** Props for {@link AccordionContent}, the panel of a section. */
export interface AccordionContentProps extends Omit<DisclosurePanelProps, "className" | "children"> {
  ref?: Ref<HTMLDivElement>;
  className?: string;
  /** Collapsible panel body rendered inside the accordion section. */
  children: ReactNode;
}

/**
 * The panel of an {@link AccordionItem}, built on React Aria's
 * DisclosurePanel. It opens and closes with a smooth height and stays mounted
 * while collapsed (hidden by React Aria), so drafts and scroll state survive a
 * toggle. `className` goes to the padded body. Visibility and the button link are
 * wired by React Aria from the surrounding Disclosure.
 */
export function AccordionContent({ className, children, ...props }: AccordionContentProps) {
  const { density = "default" } = useStyleContext();
  const compact = density === "compact";

  return (
    <DisclosurePanel
      {...props}
      data-slot="accordion-content"
      className={collapsiblePanel}
    >
      <div className={cn(compact ? "px-3 pb-3" : "px-4 pb-4", className)}>{children}</div>
    </DisclosurePanel>
  );
}
