"use client";
import { defineExamples } from "../../lib/examples";
import { RecordPreview } from "./record-preview";

export const { meta, examples } = defineExamples({
  component: "RecordPreview", category: "data-display", status: "beta", description: "A read-only 320px record summary body for a HoverCard.",
  whenToUse: ["Give an inline record chip a short, non-interactive preview."], whenNotToUse: ["Use RecordPeek for full record detail and actions."],
  keyboard: ["The containing HoverCard opens on focus and closes on Escape."], tokens: ["foreground", "foreground-secondary", "border-subtle", "muted"], related: ["RecordChip", "HoverCard", "PropertyGrid"],
  preview: () => <RecordPreview type="feature" displayId="HBR-WEB-1" title="Navigation" status={{ label: "In review", tone: "info" }} properties={[{ label: "Project", value: "Harbor Web" }]} />,
  playground: () => <RecordPreview type="feature" displayId="HBR-WEB-1" title="Navigation" status={{ label: "In review", tone: "info" }} properties={[{ label: "Project", value: "Harbor Web" }]} />,
}, [
  { name: "Loaded", render: () => <RecordPreview type="feature" displayId="HBR-WEB-1" title="Navigation" status={{ label: "In review", tone: "info" }} properties={[{ label: "Project", value: "Harbor Web" }, { label: "Owner", value: "Ana Costa" }]} />, code: '<RecordPreview type="feature" displayId="HBR-WEB-1" title="Navigation" status={{ label: "In review", tone: "info" }} properties={properties} />' },
  { name: "Loading and error", render: () => <div className="flex flex-wrap gap-3"><RecordPreview loading /><RecordPreview error="Preview could not load" /></div>, code: '<RecordPreview loading />' },
]);
