"use client";
import type { ReactNode } from "react";
import { defineExamples } from "../../lib/examples";
import { RecordPreview } from "./record-preview";

function PreviewFrame({ children }: { children: ReactNode }) {
  return <div className="w-(--popover-width-md) max-w-full">{children}</div>;
}

export const { meta, examples } = defineExamples({
  component: "RecordPreview",
  samples: {
    RecordPreview: `<RecordPreview type="Project" displayId="WEB-1" title="Website redesign" status={{ label: "In progress", tone: "info" }} properties={[{ label: "Owner", value: "Alex" }]} />`,
  }, category: "data-display", status: "beta", description: "A read-only record summary body; its parent chooses the width.",
  whenToUse: ["Give an inline record chip a short, non-interactive preview."], whenNotToUse: ["Use RecordPeek for full record detail and actions."],
  keyboard: ["The containing HoverCard opens on focus and closes on Escape."], tokens: ["foreground", "foreground-secondary", "border-subtle", "muted"], related: ["RecordChip", "HoverCard", "PropertyGrid"],
  preview: () => <PreviewFrame><RecordPreview type="feature" displayId="HBR-WEB-1" title="Navigation" status={{ label: "In review", tone: "info" }} properties={[{ label: "Project", value: "Harbor Web" }]} /></PreviewFrame>,
  playground: () => <PreviewFrame><RecordPreview type="feature" displayId="HBR-WEB-1" title="Navigation" status={{ label: "In review", tone: "info" }} properties={[{ label: "Project", value: "Harbor Web" }]} /></PreviewFrame>,
}, [
  { name: "Loaded",
  description: "Shows RecordPreview after its data has loaded. Use it to give an inline record chip a short, non-interactive preview.", render: () => <PreviewFrame><RecordPreview type="feature" displayId="HBR-WEB-1" title="Navigation" status={{ label: "In review", tone: "info" }} properties={[{ label: "Project", value: "Harbor Web" }, { label: "Owner", value: "Ana Costa" }]} /></PreviewFrame>, code: '<div className="w-(--popover-width-md) max-w-full"><RecordPreview type="feature" displayId="HBR-WEB-1" title="Navigation" status={{ label: "In review", tone: "info" }} properties={properties} /></div>' },
  { name: "Loading and error",
  description: "Shows loading and error with RecordPreview. Use it to give an inline record chip a short, non-interactive preview.", render: () => <div className="flex flex-wrap gap-3"><PreviewFrame><RecordPreview loading /></PreviewFrame><PreviewFrame><RecordPreview error="Preview could not load" /></PreviewFrame></div>, code: '<div className="w-(--popover-width-md) max-w-full"><RecordPreview loading /></div>' },
]);
