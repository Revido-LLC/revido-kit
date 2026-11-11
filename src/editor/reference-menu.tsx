"use client";

import { useKitMessages } from "../providers/kit-messages";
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
  const t = useKitMessages();
  return (
    <SuggestionMenu
      state={state}
      label={t("References")}
      optionPrefix={optionPrefix}
      footer={!state.loading && !state.items.length ? <p role="status" className="px-2 py-3 text-body text-foreground-tertiary">{t("No results")}</p> : undefined}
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
        {group.loading ? <SelectItem key={`${group.id}:loading`} id={`${group.id}:loading`} textValue={t("Loading {label}", { label: group.label })} isDisabled>
          <span className="sr-only">{t("Loading {label}", { label: group.label })}</span><Skeleton className="my-1 h-4 w-full" />
        </SelectItem> : !group.items.length ? <SelectItem key={`${group.id}:empty`} id={`${group.id}:empty`} textValue={t("No {label} results", { label: group.label })} isDisabled>
          <span className="text-foreground-tertiary">{t("No {label} results", { label: group.label })}</span>
        </SelectItem> : null}
      </SelectSection>)}
    </SuggestionMenu>
  );
}
