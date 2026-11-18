"use client";

import { useKitMessages } from "../providers/kit-messages";
import { SuggestionMenu, type MenuPlacement } from "./suggestion-menu";
import type { SuggestionMenuState } from "./extensions/suggestions";
import type { SlashCommand } from "./types";
import { ListBoxItem, Text } from "react-aria-components";
import { SquarePlus } from "lucide-react";
import { SelectSection } from "../components/select/select";
import { Kbd } from "../components/kbd/kbd";
import { Icon } from "../components/icon/icon";
import { cn } from "../lib/cn";
import type { RefObject } from "react";
/** Block choices appear only after /, keeping the resting editor free of chrome. */
export function SlashMenu({
  state,
  optionPrefix,
  placement = "auto",
  anchorRef,
}: {
  state: SuggestionMenuState;
  optionPrefix: string;
  placement?: MenuPlacement;
  anchorRef?: RefObject<HTMLElement | null>;
}) {
  const t = useKitMessages();
  const commands = state.items as SlashCommand[];
  const sections = ["Basic blocks", "Lists", "Other"] as const;
  return (
    <SuggestionMenu
      state={state}
      label={t("Insert block")}
      optionPrefix={optionPrefix}
      placement={placement}
      anchorRef={anchorRef}
      className="w-(--size-step-80)"
    >
      {sections.map((section) => {
        const items = commands.filter((item) => (item.section ?? "Other") === section);
        if (!items.length) return null;
        return (
          <SelectSection key={section} id={section} title={t(section)}>
            {items.map((item) => {
              const index = commands.indexOf(item);
              const hintId = `${optionPrefix}-${index}-hint`;
              // Collection props filter explicit ARIA descriptions; apply
              // the hint reference through React Aria's DOM render hook.
              return (
                <ListBoxItem
                  key={item.id}
                  id={item.id}
                  textValue={item.label}
                  data-slot="editor-slash-item"
                  render={(props) => "href" in props
                    ? <a {...props} id={`${optionPrefix}-${index}`} aria-describedby={hintId} />
                    : <div {...props} id={`${optionPrefix}-${index}`} aria-describedby={hintId} />}
                  className={cn(
                    "flex min-h-control cursor-pointer select-none items-center gap-3 rounded-control px-2 py-2 text-body text-foreground outline-none",
                    "focus:bg-background-hover pressed:bg-background-active",
                    index === state.index && "bg-background-hover",
                  )}
                >
                  <span aria-hidden className="flex shrink-0 text-foreground-tertiary [&_svg]:size-(--size-step-4)">
                    {item.icon ?? <Icon as={SquarePlus} tone="tertiary" />}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <Text slot="label" className="truncate font-medium">
                      <span>{item.label}</span>
                    </Text>
                    <Text id={hintId} slot="description" className="truncate text-xs text-foreground-tertiary">
                      {item.hint ?? t("Insert {label}", { label: item.label.toLowerCase() })}
                    </Text>
                  </span>
                  {item.shortcut ? <Kbd aria-hidden>{item.shortcut}</Kbd> : null}
                </ListBoxItem>
              );
            })}
          </SelectSection>
        );
      })}
    </SuggestionMenu>
  );
}
