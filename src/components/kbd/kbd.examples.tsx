"use client";

import { defineExamples } from "../../lib/examples";
import { Kbd, KbdGroup } from "./kbd";

export const { meta, examples } = defineExamples(
  {
    preview: () => <KbdGroup shortcut="mod+k" />,
    component: "Kbd",
    keyboard: ["The shortcut label displays keys but does not register them; the owning control handles keyboard input."],
    category: "data-display",
    status: "stable",
    description: "Keycap for showing keyboard shortcuts; KbdGroup renders a platform-aware shortcut.",
    whenToUse: ["Shortcuts in tooltips, menus, the command palette and the ? help sheet."],
    whenNotToUse: ["Code or values — use `<code>`.", "Primary instructions — shortcuts are an accelerator, not the only way."],
    tokens: ["background-sunken", "border", "foreground-secondary"],
    subcomponents: ["KbdGroup"],
    related: ["Tooltip", "Menu"],
    controls: { shortcut: { type: "text", default: "mod+k", description: "e.g. mod+shift+p, esc, enter" } },
    playground: ({ shortcut }) => <KbdGroup shortcut={shortcut} />,
  },
  [
    {
      name: "Shortcuts",
      description: "`mod` is ⌘ on mac and Ctrl elsewhere.",
      render: () => (
        <div className="flex items-center gap-4">
          <KbdGroup shortcut="mod+k" />
          <KbdGroup shortcut="mod+shift+p" />
          <KbdGroup shortcut="esc" />
        </div>
      ),
      code: `<KbdGroup shortcut="mod+k" />`,
    },
    {
      name: "Single keys",
      description: "Shows single keys with Kbd. Use it for shortcuts in tooltips, menus, the command palette and the ? help sheet.",
      render: () => (
        <div className="flex items-center gap-1">
          <Kbd>J</Kbd>
          <Kbd>K</Kbd>
          <Kbd>?</Kbd>
        </div>
      ),
      code: `<Kbd>J</Kbd> <Kbd>K</Kbd>`,
    },
    {
      name: "In a menu item",
      description: "Shows in a menu item with Kbd. Use it for shortcuts in tooltips, menus, the command palette and the ? help sheet.",
      render: () => (
        <div className="flex h-control w-(--size-step-56) items-center justify-between rounded-control px-2 text-body hover:bg-background-hover">
          <span>Search</span>
          <KbdGroup shortcut="mod+k" />
        </div>
      ),
      code: `<span>Search</span>
<KbdGroup shortcut="mod+k" />`,
    },
  ],
);
