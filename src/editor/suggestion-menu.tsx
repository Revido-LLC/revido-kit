"use client";

import { useKitMessages } from "../providers/kit-messages";
import { createPortal } from "react-dom";
import { useEffect, useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { ListBox } from "react-aria-components";
import { EditorPopover } from "./editor-popover";
import { SelectItem, listBoxClassName } from "../components/select/select";
import type { SuggestionMenuState } from "./extensions/suggestions";
import { cn } from "../lib/cn";

export function SuggestionMenu({
  state,
  label,
  optionPrefix,
  children,
  className,
  footer,
}: {
  state: SuggestionMenuState;
  label: string;
  optionPrefix: string;
  children?: ReactNode;
  className?: string;
  footer?: ReactNode;
}) {
  const t = useKitMessages();
  const ref = useRef<HTMLSpanElement>(null);
  const id = useId();
  useEffect(() => {
    // Kit Popover's dialog normally takes focus. Suggestions instead keep the
    // insertion point in PM so continued typing and arrows reach its keymap.
    state.editor.view.focus();
    const textbox = state.editor.view.dom;
    textbox.setAttribute("aria-controls", id);
    const option = state.items[state.index];
    if (option)
      textbox.setAttribute(
        "aria-activedescendant",
        `${id}-option-${option.id}`
      );
    return () => {
      textbox.removeAttribute("aria-controls");
      textbox.removeAttribute("aria-activedescendant");
    };
  }, [state, id]);
  useLayoutEffect(() => {
    const rect = state.rect?.();
    if (rect && ref.current) {
      ref.current.style.left = `${rect.left}px`;
      ref.current.style.top = `${rect.bottom}px`;
    }
  }, [state]);
  return (
    <>
      {typeof document !== "undefined"
        ? createPortal(
            <span
              ref={ref}
              aria-hidden
              className="pointer-events-none fixed size-0"
              data-slot="editor-suggestion-anchor"
            />,
            document.body
          )
        : null}
      <EditorPopover
        triggerRef={ref}
        isOpen
        isNonModal
        aria-label={label}
        placement="bottom start"
        className={cn("w-64 p-1", className)}
        onOpenChange={(open) => {
          if (!open) state.dismiss();
        }}
        shouldCloseOnInteractOutside={(el) =>
          !state.editor.view.dom.contains(el)
        }
      >
        <div
          onClick={(event) => {
            const key = (event.target as Element)
              .closest('[role="option"]')
              ?.getAttribute("data-key");
            const index = state.items.findIndex((item) => item.id === key);
            if (index >= 0) state.choose(index);
          }}
        >
          <ListBox
            id={id}
            aria-label={label}
            render={(props) => <div {...props} aria-busy={state.loading || undefined} />}
            selectionMode="single"
            selectionBehavior="replace"
            selectedKeys={
              state.items[state.index] ? [state.items[state.index]!.id] : []
            }
            onAction={(key) =>
              state.choose(state.items.findIndex((i) => i.id === key))
            }
            className={listBoxClassName}
            renderEmptyState={() => state.kind === "reference" && !state.loading ? (
              <span role="status" className="block px-2 py-3 text-body text-foreground-tertiary">
                {t("No results")}
              </span>
            ) : null}
          >
            {children ?? state.items.map((item, index) => (
              <SelectItem
                key={item.id}
                id={item.id}
                textValue={item.label}
                leading={item.icon ? { kind: "icon", icon: item.icon } : undefined}
                description={item.description}
                className={
                  index === state.index ? "bg-background-hover" : undefined
                }
              >
                <span id={`${optionPrefix}-${index}`}>{item.label}</span>
              </SelectItem>
            ))}
          </ListBox>
          {footer}
        </div>
      </EditorPopover>
    </>
  );
}
