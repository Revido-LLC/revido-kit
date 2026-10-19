"use client";

import { SuggestionMenu } from "./suggestion-menu";
import type { SuggestionMenuState } from "./extensions/suggestions";
import { SelectItem, SelectSection } from "../components/select/select";
import { Skeleton } from "../components/skeleton/skeleton";
/** Reference results keep app-defined groups visible during loading and empty searches. */
export function ReferenceMenu({
  state,
  optionPrefix,
}: {
  state: SuggestionMenuState;
  optionPrefix: string;
}) {
  return (
    <SuggestionMenu
      state={state}
      label="References"
      optionPrefix={optionPrefix}
      footer={!state.loading && !state.items.length ? <p role="status" className="px-2 py-3 text-body text-foreground-tertiary">No results</p> : undefined}
    >
      {(state.groups ?? []).map((group) => <SelectSection key={group.id} id={group.id} title={<span className="flex items-center gap-2">{group.icon ? <span aria-hidden className="flex shrink-0 [&_svg]:size-4">{group.icon}</span> : null}{group.label}</span>}>
        {group.items.map((item) => {
          const index = state.items.indexOf(item);
          const descriptionId = `${optionPrefix}-${index}-description`;
          return <SelectItem key={item.id} id={item.id} textValue={item.label}
            description={item.description ? <span id={descriptionId}>{item.description}</span> : undefined}
            render={(props) => "href" in props ? <a {...props} aria-describedby={item.description ? descriptionId : undefined} /> : <div {...props} aria-describedby={item.description ? descriptionId : undefined} />}
            leading={!item.render && item.icon ? { kind: "icon", icon: item.icon } : undefined} className={index === state.index ? "bg-background-hover" : undefined}>
            <span id={`${optionPrefix}-${index}`}>{item.render ?? item.label}</span>
          </SelectItem>;
        })}
        {group.loading ? <SelectItem key={`${group.id}:loading`} id={`${group.id}:loading`} textValue={`Loading ${group.label}`} isDisabled>
          <span className="sr-only">Loading {group.label}</span><Skeleton className="my-1 h-4 w-full" />
        </SelectItem> : !group.items.length ? <SelectItem key={`${group.id}:empty`} id={`${group.id}:empty`} textValue={`No ${group.label} results`} isDisabled>
          <span className="text-foreground-tertiary">No {group.label} results</span>
        </SelectItem> : null}
      </SelectSection>)}
    </SuggestionMenu>
  );
}
