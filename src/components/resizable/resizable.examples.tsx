"use client";

import { defineExamples } from "../../lib/examples";
import { Card, CardContent, CardHeader, CardTitle } from "../card/card";
import { ListRow, ListView } from "../list-view/list-view";
import { ResizableGroup, ResizableHandle, ResizablePanel } from "./resizable";

const ORIENTATIONS = ["horizontal", "vertical"] as const;
const VARIANTS = ["line", "grip"] as const;

function Pane({ label }: { label: string }) {
  return <div className="flex h-full items-center justify-center text-foreground-tertiary">{label}</div>;
}

export const { meta, examples } = defineExamples(
  {
    preview: () => (
      <div className="h-(--size-step-24) w-full rounded-card border border-border">
        <ResizableGroup>
          <ResizablePanel id="preview-list" defaultSize="50%" minSize="25%"><Pane label="List" /></ResizablePanel>
          <ResizableHandle />
          <ResizablePanel id="preview-details" minSize="25%"><Pane label="Details" /></ResizablePanel>
        </ResizableGroup>
      </div>
    ),
    component: "ResizableGroup",
    category: "layout",
    status: "beta",
    description: "Panels split by a 1px handle the user can drag or move with arrow keys; layout persisted by the app.",
    whenToUse: ["List + peek, sidebar + content, editor + preview."],
    whenNotToUse: ["Fixed layouts — use CSS grid.", "Showing/hiding a panel — use Sheet or a toggle."],
    keyboard: ["Tab — focus the handle", "Arrow keys — resize", "Home / End — min / max", "Enter — collapse (collapsible panels)"],
    tokens: ["border", "border-strong", "foreground-quaternary", "primary", "ring"],
    subcomponents: ["ResizablePanel", "ResizableHandle"],
    related: ["Sheet"],
    controls: { orientation: { type: "select", options: ORIENTATIONS, default: "horizontal" }, variant: { type: "select", options: VARIANTS, default: "line" } },
    playground: ({ orientation, variant }) => (
      <div className="h-(--size-step-48) w-(--size-step-120) max-w-full rounded-card border border-border">
        <ResizableGroup orientation={orientation as (typeof ORIENTATIONS)[number]}>
          <ResizablePanel id="a" defaultSize="40%" minSize="20%">
            <Pane label="Left panel" />
          </ResizablePanel>
          <ResizableHandle variant={variant as (typeof VARIANTS)[number]} />
          <ResizablePanel id="b" minSize="20%">
            <Pane label="Right panel" />
          </ResizablePanel>
        </ResizableGroup>
      </div>
    ),
  },
  [
    {
      name: "List + peek",
      description: "Persist with onLayoutChanged (fires when a drag ends) → cookie → defaultLayout.",
      render: () => (
        <div className="flex flex-col gap-2">
          <div className="h-(--size-step-56) w-(--size-step-120) max-w-full rounded-card border border-border">
            <ResizableGroup id="example-peek">
              <ResizablePanel id="list" defaultSize="60%" minSize="200px">
                <div className="flex h-full flex-col gap-0.5 p-2">
                  <div className="flex h-row items-center gap-2 rounded-control bg-background-selected px-2 text-body text-foreground"><span className="text-xs tabular-nums text-foreground-tertiary">REV-12</span> Fix login redirect</div>
                  <div className="flex h-row items-center gap-2 rounded-control px-2 text-body text-foreground"><span className="text-xs tabular-nums text-foreground-tertiary">REV-14</span> Invoice PDF export</div>
                  <div className="flex h-row items-center gap-2 rounded-control px-2 text-body text-foreground"><span className="text-xs tabular-nums text-foreground-tertiary">REV-15</span> Slack digest</div>
                  <div className="flex h-row items-center gap-2 rounded-control px-2 text-body text-foreground"><span className="text-xs tabular-nums text-foreground-tertiary">REV-18</span> Client portal search</div>
                  <div className="flex h-row items-center gap-2 rounded-control px-2 text-body text-foreground"><span className="text-xs tabular-nums text-foreground-tertiary">REV-21</span> Bulk edit tasks</div>
                </div>
              </ResizablePanel>
              <ResizableHandle />
              <ResizablePanel id="peek" minSize="240px" maxSize="60%">
                <div className="flex h-full flex-col gap-2 p-4">
                  <span className="text-xs tabular-nums text-foreground-tertiary">REV-12</span>
                  <span className="text-body font-medium text-foreground">Fix login redirect</span>
                  <span className="text-xs text-foreground-secondary">In progress · Ana Silva · Due Oct 14</span>
                </div>
              </ResizablePanel>
            </ResizableGroup>
          </div>
          <p className="text-xs text-foreground-tertiary">Drag the divider, or focus it and use ← →.</p>
        </div>
      ),
      code: `<ResizableGroup
  id="tasks"
  defaultLayout={savedLayout}
  onLayoutChanged={(layout, meta) => meta.isUserInteraction && saveCookie("tasks-layout", layout)}
>
  <ResizablePanel id="list" defaultSize="60%" minSize="200px">…</ResizablePanel>
  <ResizableHandle />
  <ResizablePanel id="peek" minSize="240px">…</ResizablePanel>
</ResizableGroup>`,
    },

    {
      name: "Projects beside details",
      description: "Let people choose how much room the list and the open record each get.",
      render: () => (
        <div className="h-(--size-step-40) w-full">
          <ResizableGroup>
            <ResizablePanel>
              <ListView aria-label="Projects">
                <ListRow id="portal" title="Client portal" />
                <ListRow id="rebrand" title="Fernwood rebrand" />
              </ListView>
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel>
              <Card>
                <CardHeader>
                  <CardTitle>Client portal</CardTitle>
                </CardHeader>
                <CardContent>Launches in November.</CardContent>
              </Card>
            </ResizablePanel>
          </ResizableGroup>
        </div>
      ),
      code: `<ResizableGroup>
  <ResizablePanel>
    <ListView aria-label="Projects">
      <ListRow id="portal" title="Client portal" />
      <ListRow id="rebrand" title="Fernwood rebrand" />
    </ListView>
  </ResizablePanel>
  <ResizableHandle />
  <ResizablePanel>
    <Card>
      <CardHeader>
        <CardTitle>Client portal</CardTitle>
      </CardHeader>
      <CardContent>Launches in November.</CardContent>
    </Card>
  </ResizablePanel>
</ResizableGroup>`,
    },
    {
      name: "Large grip",
      description: "Two cards with a grip and no line between them. On a touch screen 44px around the grip can be grabbed.",
      render: () => (
        <div className="h-(--size-step-40) w-full">
          <ResizableGroup>
            <ResizablePanel id="board" minSize="25%"><Card className="h-full"><Pane label="Board" /></Card></ResizablePanel>
            <ResizableHandle variant="grip" />
            <ResizablePanel id="notes" minSize="25%"><Card className="h-full"><Pane label="Notes" /></Card></ResizablePanel>
          </ResizableGroup>
        </div>
      ),
      code: `<ResizableGroup>
  <ResizablePanel id="board" minSize="25%"><Card className="h-full">…</Card></ResizablePanel>
  <ResizableHandle variant="grip" />
  <ResizablePanel id="notes" minSize="25%"><Card className="h-full">…</Card></ResizablePanel>
</ResizableGroup>`,
    },
  ],
);
