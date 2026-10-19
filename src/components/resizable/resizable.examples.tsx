import { defineExamples } from "../../lib/examples";
import { ResizableGroup, ResizableHandle, ResizablePanel } from "./resizable";

const ORIENTATIONS = ["horizontal", "vertical"] as const;

function Pane({ label }: { label: string }) {
  return <div className="flex h-full items-center justify-center text-foreground-tertiary">{label}</div>;
}

export const { meta, examples } = defineExamples(
  {
    component: "ResizableGroup",
    category: "layout",
    status: "beta",
    description: "Panels split by a 1px handle the user can drag or move with arrow keys; layout persisted by the app.",
    whenToUse: ["List + peek, sidebar + content, editor + preview."],
    whenNotToUse: ["Fixed layouts — use CSS grid.", "Showing/hiding a panel — use Sheet or a toggle."],
    keyboard: ["Tab — focus the handle", "Arrow keys — resize", "Home / End — min / max", "Enter — collapse (collapsible panels)"],
    tokens: ["border", "border-strong", "primary", "ring"],
    subcomponents: ["ResizablePanel", "ResizableHandle"],
    related: ["Sheet"],
    controls: { orientation: { type: "select", options: ORIENTATIONS, default: "horizontal" } },
    playground: ({ orientation }) => (
      <div className="h-48 w-full rounded-card border border-border">
        <ResizableGroup orientation={orientation as (typeof ORIENTATIONS)[number]}>
          <ResizablePanel id="a" defaultSize="40%" minSize="20%">
            <Pane label="One" />
          </ResizablePanel>
          <ResizableHandle />
          <ResizablePanel id="b" minSize="20%">
            <Pane label="Two" />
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
        <div className="h-56 w-full rounded-card border border-border">
          <ResizableGroup id="example-peek">
            <ResizablePanel id="list" defaultSize="60%" minSize="240px">
              <Pane label="List" />
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel id="peek" minSize="280px" maxSize="60%">
              <Pane label="Peek" />
            </ResizablePanel>
          </ResizableGroup>
        </div>
      ),
      code: `<ResizableGroup
  id="tasks"
  defaultLayout={savedLayout}
  onLayoutChanged={(layout, meta) => meta.isUserInteraction && saveCookie("tasks-layout", layout)}
>
  <ResizablePanel id="list" defaultSize="60%" minSize="240px">…</ResizablePanel>
  <ResizableHandle />
  <ResizablePanel id="peek" minSize="280px">…</ResizablePanel>
</ResizableGroup>`,
    },
  ],
);
