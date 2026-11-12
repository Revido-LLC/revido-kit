"use client";

import { useKitMessages } from "../providers/kit-messages";
import { SuggestionMenu } from "./suggestion-menu";
import type { SuggestionMenuState } from "./extensions/suggestions";
import { SelectItem, SelectSection } from "../components/select/select";
import { Skeleton } from "../components/skeleton/skeleton";
/** Reference results keep app-defined groups visible while loading; a group with no results is left out. */
export function ReferenceMenu({
  state,
  optionPrefix,
}: {
  state: SuggestionMenuState;
  optionPrefix: string;
}) {
  const t = useKitMessages();
  return (
    <SuggestionMenu
      state={state}
      label={t("References")}
      optionPrefix={optionPrefix}
    >
      {(state.groups ?? []).filter((group) => group.loading || group.items.length).map((group) => <SelectSection key={group.id} id={group.id} title={<span className="flex items-center gap-2">{group.icon ? <span aria-hidden className="flex shrink-0 [&_svg]:size-4">{group.icon}</span> : null}{group.label}</span>}>
        {group.items.map((item) => {
          const index = state.items.indexOf(item);
          const descriptionId = `${optionPrefix}-${index}-description`;
          return <SelectItem key={item.id} id={item.id} textValue={item.label}
            description={item.description ? <span id={descriptionId}>{item.description}</span> : undefined}
            render={(props) => "href" in props ? <a {...props} aria-describedby={item.description ? descriptionId : undefined} /> : <div {...props} aria-describedby={item.description ? descriptionId : undefined} />}
            leading={item.leading ?? (!item.render && item.icon ? { kind: "icon", icon: item.icon } : undefined)} className={index === state.index ? "bg-background-hover" : undefined}>
            <span id={`${optionPrefix}-${index}`}>{item.render ?? item.label}</span>
          </SelectItem>;
        })}
        {group.loading ? <SelectItem key={`${group.id}:loading`} id={`${group.id}:loading`} textValue={t("Loading {label}", { label: group.label })} isDisabled>
          <span className="sr-only">{t("Loading {label}", { label: group.label })}</span><Skeleton className="my-1 h-4 w-full" />
        </SelectItem> : null}
      </SelectSection>)}
    </SuggestionMenu>
  );
}
