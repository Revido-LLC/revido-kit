"use client";

import { Archive, Search, Star } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { Tooltip } from "./tooltip";

const PLACEMENTS = ["top", "bottom", "start", "end"] as const;

export const { meta, examples } = defineExamples(
  {
    preview: () => (
      <Tooltip content="Archive" shortcut="E">
        <Button variant="ghost" size="icon" aria-label="Archive"><Archive /></Button>
      </Tooltip>
    ),
    component: "Tooltip",
    category: "overlays",
    status: "stable",
    description: "Short hint for an icon-only control, optionally with its keyboard shortcut.",
    whenToUse: ["Naming icon-only buttons.", "Teaching a keyboard shortcut next to the control."],
    whenNotToUse: [
      "Essential information or anything interactive — tooltips don't exist on touch; use Popover.",
      "Long explanations — use helper text.",
    ],
    keyboard: ["Focus the trigger — open immediately", "Escape — close"],
    tokens: ["foreground", "background", "radius-sm", "z-tooltip"],
    related: ["Kbd", "Button", "Popover"],
    controls: {
      content: { type: "text", default: "Archive" },
      shortcut: { type: "text", default: "E" },
      placement: { type: "select", options: PLACEMENTS, default: "top" },
    },
    playground: ({ content, shortcut, placement }) => (
      <Tooltip content={content} shortcut={shortcut || undefined} placement={placement as (typeof PLACEMENTS)[number]}>
        <Button variant="ghost" size="icon" aria-label={content}>
          <Archive />
        </Button>
      </Tooltip>
    ),
  },
  [
    {
      name: "Icon buttons",
      description: "Opens after 500ms of hover, instantly on keyboard focus.",
      render: () => (
        <div className="flex items-center gap-1">
          <Tooltip content="Search" shortcut={["⌘", "K"]}>
            <Button variant="ghost" size="icon" aria-label="Search">
              <Search />
            </Button>
          </Tooltip>
          <Tooltip content="Favorite" shortcut="F">
            <Button variant="ghost" size="icon" aria-label="Favorite">
              <Star />
            </Button>
          </Tooltip>
          <Tooltip content="Archive">
            <Button variant="ghost" size="icon" aria-label="Archive">
              <Archive />
            </Button>
          </Tooltip>
        </div>
      ),
      code: `<Tooltip content="Search" shortcut={["⌘", "K"]}>
  <Button variant="ghost" size="icon" aria-label="Search"><Search /></Button>
</Tooltip>`,
    },

    {
      name: "What a button will do",
      description: "Add the detail a short label leaves out, and never hide something people must read.",
      render: () => (
        <Tooltip content="Emails the invoice to Harbor Studio">
          <Button>Send</Button>
        </Tooltip>
      ),
      code: `<Tooltip content="Emails the invoice to Harbor Studio">
  <Button>Send</Button>
</Tooltip>`,
    },
    {
      name: "Clipped text and links",
      description: "Text becomes focusable without an action role. Native or router links must forward DOM props and their ref.",
      render: () => <div className="flex flex-col items-start gap-3"><Tooltip content="Client portal implementation and delivery plan"><span className="max-w-(--size-step-48) truncate text-body text-foreground">Client portal implementation and delivery plan</span></Tooltip><Tooltip content="Open the draft"><a href="#examples" className="text-body text-primary-text">Draft link</a></Tooltip></div>,
      code: '<Tooltip content={document.title}><span className="max-w-(--size-step-48) truncate">{document.title}</span></Tooltip>\n<Tooltip content="Open document"><Link href={href}>{document.title}</Link></Tooltip>',
    },
  ],
);
