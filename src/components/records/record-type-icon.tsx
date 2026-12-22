import { Building2, Check, FileText, FolderKanban, FolderOpen, Handshake, OctagonAlert, Sparkles, Video } from "lucide-react";
import type { RecordType } from "./types";

const icons = { client: Building2, deal: Handshake, proposal: FileText, project: FolderKanban, feature: Sparkles, module: FolderOpen, task: Check, bug: OctagonAlert, meeting: Video, doc: FileText } as const;

/** Decorative record glyph; people use their avatar or initials at the call site. */
export function RecordTypeIcon({ type, label, avatarUrl }: { type: RecordType; label: string; avatarUrl?: string }) {
  if (type === "person") return avatarUrl
    ? <img aria-hidden alt="" src={avatarUrl} className="size-(--size-step-4) shrink-0 rounded-full object-cover" />
    : <span aria-hidden className="flex size-(--size-step-4) shrink-0 items-center justify-center rounded-full bg-background-selected text-[9px] font-semibold leading-none text-foreground-secondary">{label.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("")}</span>;
  // A newer server can send a type this Kit does not know yet.
  const Icon = Object.hasOwn(icons, type) ? icons[type] : FileText;
  return <Icon aria-hidden className="size-(--size-step-3-5) shrink-0 text-foreground-secondary" />;
}
