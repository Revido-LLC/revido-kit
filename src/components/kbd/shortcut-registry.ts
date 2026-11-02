/**
 * App-level shortcut registry — metadata for the `?` help dialog, hub
 * Shortcuts page, and Kbd hints. Bindings still use `useShortcut`; this
 * module only catalogues what exists so agents and humans can discover them.
 *
 * Scopes let a surface own bare keys (list, peek, global) without fighting
 * another layer. PR 7 adds chords (`g then i`) and user customisation on top.
 */

export type ShortcutScope = "global" | "list" | "peek" | "command" | (string & {});

export interface ShortcutDefinition {
  /** Same grammar as `useShortcut` / `KbdGroup` (`mod+k`, `j`, `?`). */
  shortcut: string;
  /** Short action label for the help dialog. */
  label: string;
  /** Longer description (optional). */
  description?: string;
  /** Which layer owns this binding. Default `global`. */
  scope?: ShortcutScope;
  /** Group heading in the help UI (e.g. "Navigation"). */
  group?: string;
}

const registry = new Map<string, ShortcutDefinition>();

function keyOf(def: ShortcutDefinition): string {
  return `${def.scope ?? "global"}::${def.shortcut.toLowerCase()}`;
}

/**
 * Register one or more shortcuts for discovery (help dialog / hub).
 * Safe to call at module load. Later registrations with the same
 * scope+shortcut replace earlier ones.
 */
export function registerShortcuts(...defs: ShortcutDefinition[]): void {
  for (const def of defs) {
    registry.set(keyOf(def), { scope: "global", ...def });
  }
}

/** Remove a previously registered shortcut. */
export function unregisterShortcut(shortcut: string, scope: ShortcutScope = "global"): void {
  registry.delete(`${scope}::${shortcut.toLowerCase()}`);
}

/** Clear the entire registry (tests). */
export function clearShortcutRegistry(): void {
  registry.clear();
}

/** All registered shortcuts, optionally filtered by scope. */
export function listShortcuts(scope?: ShortcutScope): ShortcutDefinition[] {
  const all = [...registry.values()];
  const filtered = scope ? all.filter((d) => (d.scope ?? "global") === scope) : all;
  return filtered.sort((a, b) => {
    const group = (a.group ?? "").localeCompare(b.group ?? "");
    if (group !== 0) return group;
    return a.shortcut.localeCompare(b.shortcut);
  });
}

/** Built-in Kit / ERP core set — apps call this once near the root. */
export const CORE_SHORTCUTS: ShortcutDefinition[] = [
  { shortcut: "mod+k", label: "Command palette", group: "Navigation", scope: "global" },
  { shortcut: "?", label: "Keyboard shortcuts", group: "Navigation", scope: "global", description: "Open this help dialog" },
  { shortcut: "j", label: "Next row", group: "List", scope: "list" },
  { shortcut: "k", label: "Previous row", group: "List", scope: "list" },
  { shortcut: "enter", label: "Open / expand", group: "List", scope: "list" },
  { shortcut: "space", label: "Peek record", group: "List", scope: "list" },
  { shortcut: "escape", label: "Close", group: "Overlays", scope: "global" },
  { shortcut: "enter", label: "Expand peek", group: "Peek", scope: "peek" },
];

/** Register the core Linear-style set (idempotent). */
export function registerCoreShortcuts(): void {
  registerShortcuts(...CORE_SHORTCUTS);
}
