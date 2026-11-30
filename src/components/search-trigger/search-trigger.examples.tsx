"use client";

import { defineExamples } from "../../lib/examples";
import { PageBar } from "../page/page-bar";
import { PageProvider } from "../page/page-context";
import { SearchTrigger } from "./search-trigger";

/** A query container of a fixed width, like a bar or panel the trigger would sit in. */
function Frame({ width, children }: { width: number; children: React.ReactNode }) {
  return <div className="@container rounded-card border border-border-subtle p-2" style={{ width, maxWidth: "100%" }}><div className="flex items-center justify-end gap-2">{children}</div></div>;
}

export const { meta, examples } = defineExamples(
  {
    component: "SearchTrigger",
    category: "actions",
    status: "beta",
    description: "The global search button: an icon-only circle that grows into a field-shaped button with a label and shortcut hint when its container is wide enough.",
    whenToUse: [
      "The app-wide search or command palette entry in a page bar or toolbar, where width varies from a phone to a wide desktop.",
      "It collapses with a container query, so the same trigger works in a bar, a side panel or a phone header with no className overrides.",
    ],
    whenNotToUse: [
      "A search field that takes typed text in place — use SearchField.",
      "A field-shaped trigger that must always show its label — use CommandTrigger.",
      "Any other icon button — use Button size=\"icon-sm\".",
    ],
    keyboard: ["Enter or Space opens the palette; the shortcut hint is display only and does not register the shortcut."],
    tokens: ["size-control-height-sm", "border-input", "background-control"],
    related: ["CommandTrigger", "SearchField", "PageBar", "Button"],
    preview: () => <Frame width={320}><SearchTrigger label="Search Revido" shortcut="mod+k" expandFrom="md" /></Frame>,
    controls: {
      expandFrom: { type: "select", options: ["md", "lg", "xl", "2xl", "3xl"], default: "md" },
      width: { type: "select", options: ["sm", "md", "lg"], default: "md" },
    },
    playground: ({ expandFrom, width }) => <Frame width={420}><SearchTrigger label="Search Revido" shortcut="mod+k" expandFrom={expandFrom as "md"} width={width as "md"} /></Frame>,
    playgroundCode: ({ expandFrom, width }) => `<SearchTrigger label="Search Revido" shortcut="mod+k" expandFrom="${expandFrom}" width="${width}" onPress={openPalette} />`,
  },
  [
    {
      name: "Collapses with its container",
      description: "The same trigger in containers of 240px, 400px and 640px (expandFrom=\"md\" is 28rem): a centred icon circle (the exact box of Button size=icon-sm), then a labelled field-shaped button with the shortcut hint.",
      render: () => (
        <div className="flex w-full flex-col items-end gap-3">
          {[240, 400, 640].map((width) => <Frame key={width} width={width}><SearchTrigger label="Search Revido" shortcut="mod+k" expandFrom="md" /></Frame>)}
        </div>
      ),
      code: `<SearchTrigger label="Search Revido" shortcut="mod+k" expandFrom="md" width="md" onPress={openPalette} />`,
    },
    {
      name: "In the page bar",
      description: "PageBar's search slot: the trigger collapses with the bar and only leaves below 22rem.",
      render: () => (
        <PageProvider>
          <div className="w-full overflow-hidden rounded-card border border-border-subtle">
            <PageBar crumbs={[{ label: "Invoices" }]} search={<SearchTrigger label="Search Revido" shortcut="mod+k" expandFrom="2xl" />} />
          </div>
        </PageProvider>
      ),
      code: `<PageBar crumbs={crumbs} leading={<SidebarTrigger />} search={<SearchTrigger label="Search Revido" shortcut="mod+k" onPress={openPalette} />} trailing={<><NotificationBell /><AccountMenu /></>} />`,
    },
  ],
);
