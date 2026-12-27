"use client";
import { useEffect, useRef, useState } from "react";
import { isSafeHref } from "../../lib/safe-href";
import { ExternalLink, MessageSquare } from "lucide-react";
import { useKitMessages } from "../../providers/kit-messages";
import { Button } from "../button/button";
import { PropertyValue } from "../property/property-value";
import { RecordDrawer, type RecordAction } from "../record-drawer/record-drawer";
import { useRecordTypes } from "./record-context";
import { recordKey, recordTypeLabel, type RecordDetailResult, type RecordRef, type RecordSummary } from "./types";
import { RecordRow } from "./record-row";
import { useRecordHistory } from "./use-record-history";
export interface RecordPeekProps {
  /** The record to show; `null` closes the panel. */
  summary: RecordSummary | null;
  /** Called when the panel closes. */
  onClose: () => void;
  /** Loads the record's detail. */
  loadDetail: (ref: RecordRef) => Promise<RecordDetailResult>;
  /** Called for "Open page"; without it the record's `href` opens. */
  onOpenPage?: (summary: RecordSummary) => void;
  /** Your own actions for the open record, by record; they follow "Ask Rev about this" and precede "Open page". */
  actions?: (summary: RecordSummary) => RecordAction[];
  /** Shows "Ask Rev about this" and is called when it is chosen. Older name for one entry in `actions`. */
  onAskRev?: (summary: RecordSummary) => void;
  /** Goes back to the editable drawer this panel replaced. */
  returnToWorkspace?: { title: string; onBack: () => void };
  /** Called for a related record in the panel. Return `true` after opening it in the app's own drawer; call `back` to restore this panel. */
  onOpenRelated?: (summary: RecordSummary, back: () => void) => boolean;
  /** Older name for `onOpenRelated`. */
  onOpenWorkspaceIssue?: (summary: RecordSummary, back: () => void) => boolean;
}
/** Read-only record panel on RecordDrawer; host drawer handover uses returnToWorkspace. */
export function RecordPeek({ summary, onClose, loadDetail, onOpenPage, actions: ownActions, onAskRev, returnToWorkspace, onOpenWorkspaceIssue, onOpenRelated = onOpenWorkspaceIssue }: RecordPeekProps) {
  const t = useKitMessages();
  const recordTypes = useRecordTypes();
  const history = useRecordHistory();
  const [detail, setDetail] = useState<RecordDetailResult | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [workspaceIssue, setWorkspaceIssue] = useState(false);
  const lastAsked = useRef<string | null>(null);
  const current = history.current;
  useEffect(() => { history.reset(summary); setWorkspaceIssue(false); lastAsked.current = null; }, [summary]);
  useEffect(() => { if (!current) return; const frame = requestAnimationFrame(() => document.querySelector<HTMLElement>('[data-slot="record-drawer"] [data-slot="record-header-title"] h2')?.focus()); return () => cancelAnimationFrame(frame); }, [current?.type, current?.id]);
  useEffect(() => { if (!current) return; let active = true; setDetail(null); void loadDetail(current).then((result) => { if (active) setDetail(result); }).catch(() => { if (active) setDetail({ status: "error" }); }); return () => { active = false; }; }, [current?.type, current?.id, loadDetail]);
  const retry = async () => { if (!current) return; setRetrying(true); try { setDetail(await loadDetail(current)); } catch { setDetail({ status: "error" }); } finally { setRetrying(false); } };
  const back = () => { if (history.canBack) history.back(); else if (returnToWorkspace) { onClose(); returnToWorkspace.onBack(); } };
  const openRelated = (next: RecordSummary) => {
    if (onOpenRelated?.(next, () => { history.back(); setWorkspaceIssue(false); })) {
      history.open(next);
      setWorkspaceIssue(true);
    } else history.open(next);
  };
  const actions: RecordAction[] = current ? [
    ...(onAskRev ? [{ id: "ask-rev", label: t("Ask Rev about this"), icon: <MessageSquare />, onAction: () => { const key = recordKey(current); if (lastAsked.current === key) return; lastAsked.current = key; onAskRev(current); } }] : []),
    ...(ownActions?.(current) ?? []),
    // Only a safe link can be opened or copied: an in-app path or http(s), never javascript: or data:.
    ...(isSafeHref(current.href) ? [{ id: "open-page", label: t("Open page"), icon: <ExternalLink />, onAction: () => onOpenPage ? onOpenPage(current) : window.location.assign(current.href!) }] : []),
  ] : [];
  // The drawer keeps its width per type in a cookie, whose name cannot hold every character of an app's type.
  return <RecordDrawer isOpen={Boolean(summary && current && !workspaceIssue)} onOpenChange={(open) => { if (!open && !workspaceIssue) onClose(); }} recordType={current?.type.replace(/[^\w-]+/g, "-") ?? "record"} title={current ? <h2 tabIndex={-1} aria-label={`${current.title}, ${recordTypeLabel(current, t, recordTypes)}`} className="m-0 text-2xl font-semibold outline-none">{current.title}</h2> : t("Record")} recordId={current?.identifier && isSafeHref(current.href) ? { label: current.identifier, copyValue: current.href } : undefined} onBack={history.canBack || returnToWorkspace ? back : undefined} actions={actions} propertyBar={current && detail?.status !== "unavailable" ? <>{current.status ? <PropertyValue>{current.status.label}</PropertyValue> : null}{current.context ? <PropertyValue>{current.context}</PropertyValue> : null}{current.metric ? <PropertyValue>{current.metric.value}</PropertyValue> : null}</> : undefined}>
    {!detail ? <div aria-busy="true" data-slot="record-detail-loading" className="flex flex-col gap-3"><div className="h-(--size-step-8) animate-pulse rounded-control bg-background-hover" /><div className="h-(--size-step-20) animate-pulse rounded-control bg-background-hover" /></div> : detail.status === "unavailable" ? <p className="m-0 text-foreground-secondary">{t("This record isn't available to you")}</p> : detail.status === "error" ? <div role="status"><p className="m-0">{t("Couldn't load this record")}</p><Button onPress={retry} disabled={retrying}>{retrying ? t("Retrying…") : t("Retry")}</Button></div> : detail.detail.sections.filter((section) => section.content || section.fields?.length || section.records?.length || section.status === "error").map((section) => <section key={section.key} className="flex flex-col gap-2 border-t border-border-subtle pt-3"><h3 className="m-0 font-medium">{section.title}</h3>{section.status === "error" ? <div role="status">{t("Couldn't load this section")} <Button onPress={retry} disabled={retrying}>{retrying ? t("Retrying…") : t("Retry")}</Button></div> : <>{section.content ? <p className="m-0">{section.content}</p> : null}{section.fields?.map((field) => <div key={field.key} className="flex items-center gap-2"><span className="text-foreground-secondary">{field.label}</span><PropertyValue>{field.value}</PropertyValue></div>)}{section.records?.map((record) => <RecordRow key={`${record.type}:${record.id}`} summary={record} onOpen={openRelated} />)}</>}</section>)}
  </RecordDrawer>;
}
