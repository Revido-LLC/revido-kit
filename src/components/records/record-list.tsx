"use client";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { useKitMessages } from "../../providers/kit-messages";
import { Button } from "../button/button";
import { RecordCard } from "./record-card";
import { RecordRow } from "./record-row";
import { useRecordProvider } from "./record-provider";
import { recordKey, type RecordRef, type RecordResult, type RecordSummary } from "./types";

export interface RecordListProps {
  /** Record references rendered by record list; provide them when the list should resolve a set of records. */
  refs: RecordRef[];
  /** Preloaded results in the same order as refs. When omitted, RecordProvider loads them. */
  results?: RecordResult[];
  /** Handle open from the record list; provide it when the application needs to respond to that interaction. */
  onOpen?: (summary: RecordSummary) => void;
  /** Row spacing for the record list; use compact in dense lists and default or comfortable where space allows. */
  density?: "compact" | "default";
  /** Accessible name for the record list; provide it when the control needs a clear label. */
  label?: string;
  className?: string;
}

/** Reply surface: ordered mixed records, final-size loading rows, retry, and in-place expansion. */
export function RecordList({ refs, results, onOpen, density = "compact", label, className }: RecordListProps) {
  const t = useKitMessages();
  const provider = useRecordProvider();
  const [loaded, setLoaded] = useState<RecordResult[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const shown = useRef(new Set<string>());
  const focusIndex = useRef<number | null>(null);
  const previous = useRef<RecordResult[] | null>(null);
  const current = loaded ?? results;
  const refSignature = refs.map(recordKey).join("|");
  useEffect(() => { if (results) setLoaded(null); }, [results]);

  useEffect(() => {
    if (results || !provider || refs.length === 0) return;
    let active = true;
    setLoaded(null);
    setFailed(false);
    void provider.load(refs).then((values) => { if (active) setLoaded(values); }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [results, provider?.load, refSignature]);

  useLayoutEffect(() => {
    if (expanded) document.querySelector<HTMLElement>('[data-record-new="true"] [data-slot="record-row"], [data-record-new="true"] [data-slot="record-card"] > a, [data-record-new="true"] [data-slot="record-card"] > button, [data-record-new="true"][data-unavailable-index]')?.focus();
  }, [expanded]);
  useLayoutEffect(() => {
    if (current && previous.current && focusIndex.current !== null) {
      const i = focusIndex.current;
      if (previous.current[i]?.status === "ok" && current[i]?.status === "unavailable") {
        document.querySelector<HTMLElement>(`[data-unavailable-index="${i}"]`)?.focus();
      }
    }
    current?.forEach((result, i) => { if (result?.status === "ok") shown.current.add(recordKey(refs[i]!)); });
    previous.current = current ?? null;
  }, [current, refSignature]);

  const retry = async (onlyFailed: boolean) => {
    if (!provider) return;
    setRetrying(true);
    try {
      const indexes = refs.map((_, i) => i).filter((i) => !onlyFailed || current?.[i]?.status === "error");
      const values = await provider.load(indexes.map((i) => refs[i]!));
      const next = [...(current ?? refs.map(() => ({ status: "error" } as RecordResult)))];
      indexes.forEach((i, position) => { next[i] = values[position] ?? { status: "error" }; });
      setLoaded(next);
      setFailed(false);
    } catch { setFailed(true); }
    finally { setRetrying(false); }
  };
  const onArrow = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const targets = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[data-slot="record-row"], [data-slot="record-card"] > a, [data-slot="record-card"] > button, [data-unavailable-index]'));
    const index = targets.findIndex((target) => target === document.activeElement);
    if (index < 0) return;
    event.preventDefault();
    targets[Math.min(targets.length - 1, Math.max(0, index + (event.key === "ArrowDown" ? 1 : -1)))]?.focus();
  };

  if (!current && !failed) return <div aria-busy="true" data-slot="record-list" className={className}>{refs.map((ref) => <div key={recordKey(ref)} data-slot="record-row-skeleton" className="min-h-(--size-step-11) flex flex-col gap-1.5 px-3 py-2"><div className="h-(--size-step-4) w-3/4 animate-pulse rounded-control bg-background-hover" /><div className="h-(--size-step-3) w-1/2 animate-pulse rounded-control bg-background-hover" /></div>)}</div>;
  if (failed) return <div data-slot="record-list-error" role="status"><span>{t(refs.length === 1 ? "Couldn't load this record" : "Couldn't load these records")}</span><Button variant="ghost" onPress={() => void retry(false)} disabled={retrying}>{retrying ? t("Retrying…") : t("Retry")}</Button></div>;

  const values = current ?? [];
  const unavailable = values.filter((result, index) => result?.status === "unavailable" && !shown.current.has(recordKey(refs[index]!))).length;
  const errors = values.filter((result) => result?.status === "error").length;
  const available = values.filter((result) => result?.status === "ok").length;
  const oneUnavailable = refs.length === 1 && values[0]?.status === "unavailable";
  const renderable = values.map((result, index) => ({ result, index })).filter(({ result, index }) => result?.status === "ok" || (result?.status === "unavailable" && (oneUnavailable || shown.current.has(recordKey(refs[index]!)))));
  const visible = expanded ? renderable : renderable.slice(0, 10);
  const errorLabel = errors === 1 ? t("Couldn't load 1 record") : t("Couldn't load {count} records", { count: errors });

  return <div data-slot="record-list" className={className}>
    <div role="list" aria-label={label ?? (available === 1 ? t("1 record") : t("{count} records", { count: available }))} className="flex flex-col" onKeyDown={onArrow} onFocusCapture={(event) => { const item = event.target.closest<HTMLElement>("[data-record-index]"); if (item) focusIndex.current = Number(item.dataset.recordIndex); }}>
      {visible.map(({ result, index }, position) => {
        if (!result || result.status === "error") return null;
        if (result.status === "unavailable") return <div role="listitem" key={index} data-record-index={index} data-unavailable-index={index} data-record-new={position === 10 || undefined} tabIndex={0} className="min-h-(--size-step-11) px-3 py-2 text-xs text-foreground-secondary">{t("This record isn't available to you")}</div>;
        const row = refs.length === 1
          ? <RecordCard summary={result.summary} density={density} onOpen={onOpen} />
          : <RecordRow summary={result.summary} density={density} onOpen={onOpen} />;
        return <div role="listitem" data-record-index={index} data-record-new={position === 10 || undefined} data-record-key={recordKey(refs[index]!)} key={recordKey(refs[index]!)}>{row}</div>;
      })}
    </div>
    {renderable.length > 10 && !expanded ? <Button variant="ghost" onPress={() => setExpanded(true)}>{t("Show {count} more", { count: renderable.length - 10 })}</Button> : null}
    {unavailable > 0 && !oneUnavailable ? <p className="px-3 text-xs text-foreground-secondary">{unavailable === 1 ? t("1 record isn't available to you") : t("{count} records aren't available to you", { count: unavailable })}</p> : null}
    {errors > 0 ? <div role="status" className="px-3 text-xs"><span>{errorLabel}</span><Button variant="ghost" onPress={() => void retry(true)} disabled={retrying}>{retrying ? t("Retrying…") : t("Retry")}</Button></div> : null}
  </div>;
}
