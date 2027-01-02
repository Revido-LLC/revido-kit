"use client";

import type { Complete, NeedsOpenHandler } from "../../lib/complete-props";
import { useKitMessages } from "../../providers/kit-messages";

import { Command as Cmdk, useCommandState } from "cmdk";
import { Search } from "lucide-react";
import { createContext, useCallback, useContext, useId, useMemo, type ComponentProps, type ReactNode, type Ref, type ReactElement } from "react";
import { mergeRefs } from "react-aria";
import { OverlayTriggerStateContext } from "react-aria-components";
import { cn } from "../../lib/cn";
import { touchText } from "../../lib/control-styles";
import { surfaceTier } from "../../lib/surface-styles";
import { useMounted } from "../../lib/use-mounted";
import { OptionItemContent, type OptionItemContentProps } from "../option/option-item-content";
import { Dialog } from "../dialog/dialog";

export type CommandProps = ComponentProps<typeof Cmdk>;

/**
 * cmdk keeps the selected item visible with `el.scrollIntoView()`, which also
 * scrolls every scrollable ancestor — an inline Command below the fold would
 * yank the page on mount. Scroll only the nearest `[cmdk-list]` instead.
 */
export function scrollWithinList(el: HTMLElement) {
  const list = el.closest<HTMLElement>("[cmdk-list]");
  if (!list) return;
  const bounds = list.getBoundingClientRect();
  const rect = el.getBoundingClientRect();
  if (rect.top < bounds.top) list.scrollTop -= bounds.top - rect.top;
  else if (rect.bottom > bounds.bottom) list.scrollTop += rect.bottom - bounds.bottom;
}

function useConfinedScrollRef<T extends HTMLElement>(ref: Ref<T> | undefined, target: (node: T) => HTMLElement | null) {
  const confine = useCallback((node: T | null) => {
    const el = node && target(node);
    if (el) el.scrollIntoView = () => scrollWithinList(el);
  }, [target]);
  return useMemo(() => mergeRefs(ref, confine), [ref, confine]);
}

const self = (node: HTMLElement) => node;
const groupHeading = (node: HTMLElement) => node.querySelector<HTMLElement>(":scope > [cmdk-group-heading]");

/** True inside CommandDialog, so the input takes focus when the palette opens. */
const InDialogContext = createContext(false);

/** Height of the results list: `md` (default) caps it at 320px, `lg` lets it grow to 60% of the viewport. */
export type CommandSize = "md" | "lg";
const CommandSizeContext = createContext<CommandSize>("md");
/** What CommandDialog shows beside its list; undefined without a preview. */
const CommandPreviewContext = createContext<ReactNode>(undefined);
/** Keys that `Command` takes for its list. In the preview they belong to what has focus there. */
const LIST_KEYS = ["Enter", "ArrowDown", "ArrowUp", "Home", "End"];

/**
 * A searchable list of actions (cmdk): type to filter, arrows to move, Enter
 * to run. The building block of the ⌘K palette and inline "jump to" pickers.
 *
 * Compose `CommandInput`, `CommandList`, `CommandGroup`, `CommandItem`,
 * `CommandEmpty`, `CommandSeparator`; use `CommandDialog` for the modal
 * palette. Not for choosing a form value (use ComboBox) or short action lists
 * (use `Menu`).
 */
export function Command({ className, ...props }: CommandProps) {
  return (
    <Cmdk
      data-slot="command"
      className={cn("relative flex flex-col overflow-hidden text-body text-popover-foreground", surfaceTier.popover, className)}
      {...props}
    />
  );
}

export type CommandInputProps = ComponentProps<typeof Cmdk.Input>;

/** The search field (36px row with a search icon). Autofocuses inside `CommandDialog`. */
export function CommandInput({ className, autoFocus, ref, ...props }: CommandInputProps) {
  const inDialog = useContext(InDialogContext);
  const shouldFocus = autoFocus ?? inDialog;
  const focusInput = useCallback((input: HTMLInputElement | null) => {
    if (shouldFocus) input?.focus({ preventScroll: true });
  }, [shouldFocus]);
  const inputRef = useMemo(() => mergeRefs(ref, focusInput), [ref, focusInput]);
  return (
    <div data-slot="command-input" className="flex h-row shrink-0 items-center gap-2 border-b border-border-subtle px-3">
      <Search aria-hidden className="size-(--size-step-4) shrink-0 text-foreground-tertiary" />
      <Cmdk.Input
        ref={inputRef}
        className={cn(
          "h-full min-w-0 flex-1 appearance-none border-0! bg-transparent text-body text-foreground shadow-none! ring-0 outline-none!",
            touchText,
          "placeholder:text-foreground-tertiary disabled:opacity-50",
          "focus:border-0! focus:shadow-none! focus:ring-0 focus:outline-none!",
          "focus-visible:border-0! focus-visible:shadow-none! focus-visible:ring-0 focus-visible:outline-none!",
          className,
        )}
        {...props}
      />
    </div>
  );
}

export type CommandListProps = ComponentProps<typeof Cmdk.List> & {
  /** Overrides the size the surrounding `CommandDialog` sets. */
  size?: CommandSize;
};

/** Scrollable results area (max 320px; `size="lg"` or `CommandDialog size="lg"` allows up to 60% of the viewport). */
export function CommandList({ className, size, ...props }: CommandListProps) {
  const inherited = useContext(CommandSizeContext);
  const resolved = size ?? inherited;
  const preview = useContext(CommandPreviewContext);
  const hasPreview = preview !== undefined;
  const list = (
    <Cmdk.List
      data-slot="command-list"
      data-size={resolved}
      className={cn(resolved === "lg" ? "max-h-[60vh]" : "max-h-(--size-step-80)", "scroll-py-1 overflow-x-hidden overflow-y-auto py-1", hasPreview && "min-w-0 flex-1", className)}
      {...props}
    />
  );
  if (!hasPreview) return list;
  return (
    // One height on wide screens, so the palette does not jump while the preview changes.
    <div data-slot="command-columns" className={cn("flex min-h-0", resolved === "lg" ? "md:h-[60vh]" : "md:h-(--size-step-80)")}>
      {list}
      <div
        data-slot="command-preview"
        className="hidden min-w-0 flex-1 overflow-y-auto border-s border-border-subtle p-4 md:block"
        onKeyDown={(event) => { if (LIST_KEYS.includes(event.key)) event.stopPropagation(); }}
      >
        {preview}
      </div>
    </div>
  );
}

export type CommandEmptyProps = ComponentProps<typeof Cmdk.Empty>;

/** Shown when nothing matches the search. */
export function CommandEmpty({ className, ...props }: CommandEmptyProps) {
  // Items report themselves in the browser: until then cmdk counts none, and a server would send "nothing found".
  if (!useMounted()) return null;
  return (
    <Cmdk.Empty
      data-slot="command-empty"
      className={cn("py-6 text-center text-body text-foreground-tertiary", className)}
      {...props}
    />
  );
}

export type CommandGroupProps = ComponentProps<typeof Cmdk.Group>;

/** A titled group of items (`heading` renders as a small label). */
export function CommandGroup({ className, ref, ...props }: CommandGroupProps) {
  const confinedRef = useConfinedScrollRef(ref, groupHeading);
  return (
    <Cmdk.Group
      ref={confinedRef}
      data-slot="command-group"
      className={cn(
        "px-1 not-first:pt-1 [&_[data-slot=command-item]]:px-2",
        "[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pt-1.5 [&_[cmdk-group-heading]]:pb-1",
        "[&_[cmdk-group-heading]]:text-2xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:label-case",
        "[&_[cmdk-group-heading]]:text-foreground-tertiary",
        className,
      )}
      {...props}
    />
  );
}

export interface CommandItemProps extends ComponentProps<typeof Cmdk.Item>, Pick<OptionItemContentProps, "leading" | "description" | "disabledReason" | "tone" | "selectionMode" | "isSelected" | "trailing"> {
  /** Trailing shortcut hint, e.g. "G P" or `formatShortcut("mod+n")`. Display only — bind the key yourself. */
  shortcut?: string;
  /**
   * Inside `CommandDialog`: close the palette after `onSelect` runs (default
   * true, like every ⌘K palette). Pass `false` for an item that drills into
   * more choices.
   */
  closeOnSelect?: boolean;
}

/** One result. `onSelect` runs on click or Enter; `keywords` widen matching. */
export function CommandItem({ className, leading, description, disabledReason, tone, selectionMode, isSelected, trailing, shortcut, closeOnSelect = true, onSelect, children, ref, ...props }: CommandItemProps) {
  const reasonId = useId();
  const confinedRef = useConfinedScrollRef(ref, self);
  const overlay = useContext(OverlayTriggerStateContext);
  const inDialog = useContext(InDialogContext);
  return (
    <Cmdk.Item
      ref={confinedRef}
      data-slot="command-item"
      aria-describedby={props["aria-describedby"] ?? (props.disabled && disabledReason ? reasonId : undefined)}
      onSelect={(value) => {
        onSelect?.(value);
        if (inDialog && closeOnSelect) overlay?.close();
      }}
      className={cn(
        "flex min-h-row pointer-coarse:min-h-(--size-step-11) cursor-pointer select-none items-center gap-2 rounded-sm px-3 text-body text-foreground outline-none",
        "transition-[background-color,color] duration-(--duration-fast) ease-standard motion-reduce:transition-none",
        "data-[selected=true]:bg-background-hover active:bg-background-active data-[disabled=true]:cursor-not-allowed data-[disabled=true]:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--size-step-4)",
        // Two lines fill the height of a row, so they bring their own room.
        (description != null || (props.disabled && disabledReason != null)) && "py-1",
        className,
      )}
      {...props}
    >
      <OptionItemContent label={children} leading={leading} description={description} shortcut={shortcut} descriptionId={reasonId} disabledReason={props.disabled ? disabledReason : undefined} tone={tone} selectionMode={selectionMode} isSelected={isSelected} trailing={trailing} />
    </Cmdk.Item>
  );
}

export interface CommandLoadingProps extends ComponentProps<typeof Cmdk.Loading> {
  /** Text shown when there are no children; defaults to the localized "Loading…" message. */
  label?: string;
}

/**
 * Shown while results load (async search); put it in the list. A listbox may only contain options and groups, so this is
 * plain text there rather than a `progressbar`.
 */
export function CommandLoading({ className, label: labelMessageOverride, progress, children, ...props }: CommandLoadingProps) {
  const t = useKitMessages();
  const label = labelMessageOverride === undefined ? t("Loading…") : labelMessageOverride;
  return (
    <div
      cmdk-loading=""
      data-slot="command-loading"
      data-progress={progress}
      className={cn("py-6 text-center text-body text-foreground-tertiary", className)}
      {...props}
    >
      {children ?? label}
    </div>
  );
}

export type CommandSeparatorProps = ComponentProps<typeof Cmdk.Separator>;

/** A hairline between groups. */
export function CommandSeparator({ className, alwaysRender, ...props }: CommandSeparatorProps) {
  const searching = useCommandState((state) => Boolean(state.search));
  if (searching && !alwaysRender) return null;
  // A listbox may only own options and groups, and cmdk forces role="separator", so the hairline is decorative.
  return (
    <div {...props} aria-hidden="true" cmdk-separator="" data-slot="command-separator" className={cn("flex h-[calc(0.5rem+1px)] items-center", className)}><span className="h-px w-full bg-border-subtle" /></div>
  );
}

export interface CommandDialogProps extends Omit<CommandProps, "children"> {
  /** The `Command` content: input, list and groups. */
  children?: ReactNode;
  /** Open state, when the app controls it. */
  isOpen?: boolean;
  /** Starts open, when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (isOpen: boolean) => void;
  /** Accessible name of the dialog and the search. Default "Command palette". */
  label?: string;
  /** Height of the results list. `lg` grows to 60% of the viewport for palettes with many groups. @default "md" */
  size?: CommandSize;
  /** Width of the palette, like the sizes of `Dialog`: md 520 · lg 640 · xl 800. @default "md", or "xl" with a `preview` */
  width?: "md" | "lg" | "xl";
  /**
   * Shown beside the list on screens of 768px and wider, such as details of the marked item: follow it with `value` and
   * `onValueChange`. Pass `null` while there is nothing to show, so the list keeps its place. Smaller screens show only
   * the list, so nothing may be found here alone.
   */
  preview?: ReactNode;
}

/**
 * The ⌘K palette: a `Command` in a `Dialog` (`width`), top-aligned at 15vh.
 * Bind the shortcut in the app (`useShortcut("mod+k", () => setOpen(true))`),
 * put a `CommandInput` (it autofocuses) and a `CommandList` inside. Items
 * close the palette when selected (`closeOnSelect`); search resets each time
 * it opens. It opens and closes without animation.
 */
export function CommandDialog<P extends CommandDialogProps>(props: Complete<P, CommandDialogProps, NeedsOpenHandler<P>>): ReactElement | null;
export function CommandDialog({
  isOpen,
  defaultOpen,
  onOpenChange,
  label: labelMessageOverride,
  size = "md",
  preview,
  width = preview === undefined ? "md" : "xl",
  children,
  className,
  ...props
}: CommandDialogProps) {
  const t = useKitMessages();
  const label = labelMessageOverride === undefined ? t("Command palette") : labelMessageOverride;
  return (
    <Dialog
      size={width}
      placement="top"
      isOpen={isOpen}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      aria-label={label}
      // Opened from the keyboard many times a day, so it is there at once: no fade or zoom on the backdrop or the panel.
      overlayClassName="transition-none! *:transition-none!"
    >
      <InDialogContext.Provider value>
        <CommandSizeContext.Provider value={size}>
        <CommandPreviewContext.Provider value={preview}>
        {/* cmdk's vim bindings use Ctrl+K/J; Ctrl+K is the palette toggle on Windows and Linux. */}
        <Command label={label} className={className} vimBindings={false} {...props}>
          {children}
        </Command>
        </CommandPreviewContext.Provider>
        </CommandSizeContext.Provider>
      </InDialogContext.Provider>
    </Dialog>
  );
}
