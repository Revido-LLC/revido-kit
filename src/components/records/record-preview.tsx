import { cn } from "../../lib/cn";
import { OptionLeadingContent } from "../option/option-item-content";
import { PropertyValue } from "../property/property-value";
import { recordLeading } from "./record-row";
import { recordTypeLabel, type RecordSummary } from "./types";
export interface RecordPreviewProps { summary: RecordSummary; className?: string; id?: string }
/** Read-only preview body; every fact here must also be available in the record panel. */
export function RecordPreview({ summary, className, id }: RecordPreviewProps) {
  return <div id={id} data-slot="record-preview" className={cn("w-80 max-w-full space-y-2 text-body", className)}><div className="flex items-center gap-2 font-medium"><OptionLeadingContent leading={recordLeading(summary)} /><span>{summary.title}</span></div><div className="flex flex-wrap gap-x-1 text-xs text-foreground-secondary"><span>{recordTypeLabel(summary)}</span>{summary.identifier ? <span>· {summary.identifier}</span> : null}{summary.status ? <span>· {summary.status.label}</span> : null}</div>{summary.context ? <div className="text-xs text-foreground-secondary">{summary.context}</div> : null}<div className="grid grid-cols-[auto_1fr] items-center gap-x-3 border-t border-border-subtle pt-2">{summary.metric ? <><span className="text-xs text-foreground-secondary">{summary.metric.label}</span><PropertyValue>{summary.metric.value}</PropertyValue></> : null}{summary.fields.filter((field) => field.value).slice(0, 8).map((field) => <div key={field.key} className="col-span-2 grid grid-cols-subgrid items-center"><span className="text-xs text-foreground-secondary">{field.label}</span><PropertyValue>{field.value}</PropertyValue></div>)}</div></div>;
}
