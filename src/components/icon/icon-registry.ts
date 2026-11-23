import { Bell, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, CircleHelp, Clipboard, FileText, Flag, FolderKanban, FolderOpen, Inbox, Info, Mail, MessageSquare, Minus, OctagonAlert, Pencil, Plus, Search, Settings, Sparkles, Trash2, User, Users, X, type LucideIcon } from "lucide-react";
import { RevidoAssistantIcon } from "./assistant-icon";

/** Explicit Lucide kebab names accepted in JSON; avoids importing Lucide's full dynamic registry. */
export const iconRegistry = {
  bell: Bell, check: Check, "chevron-down": ChevronDown, "chevron-left": ChevronLeft,
  "chevron-right": ChevronRight, "chevron-up": ChevronUp, "circle-help": CircleHelp,
  clipboard: Clipboard, "file-text": FileText, flag: Flag, "folder-kanban": FolderKanban,
  "folder-open": FolderOpen, inbox: Inbox, info: Info, mail: Mail, "message-square": MessageSquare,
  minus: Minus, "octagon-alert": OctagonAlert, pencil: Pencil, plus: Plus, search: Search,
  settings: Settings, sparkles: Sparkles, "trash-2": Trash2, user: User, users: Users, x: X,
  "revido-assistant": RevidoAssistantIcon,
} satisfies Record<string, LucideIcon>;

/** JSON-safe glyph names. Use `as` for application-specific Lucide components. */
export type IconName = keyof typeof iconRegistry;

/** Resolve only an own registered name; malformed JSON cannot look up object prototypes. */
export function resolveIcon(name: string): LucideIcon | undefined {
  return Object.hasOwn(iconRegistry, name) ? iconRegistry[name as IconName] : undefined;
}
