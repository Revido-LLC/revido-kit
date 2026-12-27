"use client";
import { Building2, Check, FileText, FolderKanban, FolderOpen, Handshake, OctagonAlert, Sparkles, Video, type LucideIcon } from "lucide-react";
import { useRecordTypes } from "./record-context";
import { isKnownRecordType, recordTypeDefinition, type KnownRecordType, type RecordType } from "./types";

const icons: Record<Exclude<KnownRecordType, "person">, LucideIcon> = { client: Building2, deal: Handshake, proposal: FileText, project: FolderKanban, feature: Sparkles, module: FolderOpen, task: Check, bug: OctagonAlert, meeting: Video, doc: FileText };

/**
 * Decorative record glyph. People use their avatar or initials, and so does a type of the app, such as a patient,
 * when the record brings an avatar.
 */
export function RecordTypeIcon({ type, label, avatarUrl, hasAvatar = Boolean(avatarUrl) }: { type: RecordType; label: string; avatarUrl?: string; hasAvatar?: boolean }) {
  const icon = recordTypeDefinition(type, useRecordTypes())?.icon;
  if (type === "person" ? hasAvatar || !icon : hasAvatar && !isKnownRecordType(type)) return avatarUrl
    ? <img aria-hidden alt="" src={avatarUrl} className="size-(--size-step-4) shrink-0 rounded-full object-cover" />
    : <span aria-hidden className="flex size-(--size-step-4) shrink-0 items-center justify-center rounded-full bg-background-selected text-[9px] font-semibold leading-none text-foreground-secondary">{label.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("")}</span>;
  if (icon) return <span aria-hidden className="flex size-(--size-step-3-5) shrink-0 items-center justify-center text-foreground-secondary [&_svg]:size-(--size-step-3-5)">{icon}</span>;
  // A type of the app without an icon, or one that a newer server sends.
  const Icon = isKnownRecordType(type) && type !== "person" ? icons[type] : FileText;
  return <Icon aria-hidden className="size-(--size-step-3-5) shrink-0 text-foreground-secondary" />;
}
