"use client";

import { useKitMessages } from "../providers/kit-messages";
import { SuggestionMenu, type MenuPlacement } from "./suggestion-menu";
import type { SuggestionMenuState } from "./extensions/suggestions";
import { SelectItem, SelectSection } from "../components/select/select";
import { cn } from "../lib/cn";
import type { ComponentPropsWithRef, RefObject } from "react";

/** Keeps app-defined source groups, while the trigger chooses its own heading and states. */
export function ReferenceMenu({ state, optionPrefix, placement = "auto", anchorRef }: {
  state: SuggestionMenuState;
  optionPrefix: string;
  placement?: MenuPlacement;
  anchorRef?: RefObject<HTMLElement | null>;
}) {
  const t = useKitMessages();
  const groups = (state.groups ?? []).filter((group) => group.items.length);
  return <SuggestionMenu state={state} label={state.label ?? t("References")} optionPrefix={optionPrefix} placement={placement} anchorRef={anchorRef}>
    {groups.map((group) => <SelectSection key={group.id} id={group.id} title={state.trigger !== "@" && groups.length === 1 ? undefined : <span className="flex items-center gap-2">{group.icon ? <span aria-hidden>{group.icon}</span> : null}{group.label}</span>}>
      {group.items.map((item) => {
        const index = state.items.indexOf(item);
        return <SelectItem key={item.id} id={item.id} textValue={item.label} description={item.description} leading={item.leading ?? (!item.render && item.icon ? { kind: "icon", icon: item.icon } : undefined)} render={(props) => "href" in props ? <a {...props} id={`${optionPrefix}-${index}`} aria-labelledby={undefined} aria-label={[item.label, item.description].filter(Boolean).join(", ")} /> : <div {...props} id={`${optionPrefix}-${index}`} aria-labelledby={undefined} aria-label={[item.label, item.description].filter(Boolean).join(", ")} />} className={cn("min-w-0 pointer-coarse:min-h-(--size-step-11)", index === state.index && "bg-background-hover")}><span className="block min-w-0 truncate" title={item.label}>{item.render ?? item.label}</span></SelectItem>;
      })}
    </SelectSection>)}
    {state.items.filter((item) => item.id.startsWith("__")).map((item) => {
      const index = state.items.indexOf(item);
      const emptyHref = item.id === "__empty" ? state.emptyAction?.href : undefined;
      return <SelectItem key={item.id} id={item.id} href={emptyHref} textValue={item.label} render={(props) => emptyHref ? <a {...props as ComponentPropsWithRef<"a">} id={`${optionPrefix}-${index}`} href={emptyHref} target="_blank" rel="noopener noreferrer" aria-labelledby={undefined} aria-label={t("{label}, opens in a new tab", { label: item.label })} onClick={(event) => { event.preventDefault(); (props as ComponentPropsWithRef<"a">).onClick?.(event); }} /> : "href" in props ? <a {...props} id={`${optionPrefix}-${index}`} /> : <div {...props} id={`${optionPrefix}-${index}`} />} className={cn("pointer-coarse:min-h-(--size-step-11) focus-visible:ring-2 focus-visible:ring-ring", index === state.index && "bg-background-hover")}>{emptyHref ? <span className="inline-flex items-center gap-1">{item.label}<span aria-hidden="true">↗</span></span> : item.id === "__error" ? <span className="inline-flex items-center gap-1"><span aria-hidden="true">↻</span> {item.label}</span> : item.label}</SelectItem>;
    })}
  </SuggestionMenu>;
}
