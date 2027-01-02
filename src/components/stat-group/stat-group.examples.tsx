"use client";

import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { DatePicker, DateRangePicker } from "../date-picker/date-picker";
import { parseDate } from "@internationalized/date";
import { InlineStatus } from "../inline-status/inline-status";
import { Meter } from "../meter/meter";
import { Notice } from "../notice/notice";
import { PropertyField, PropertyGrid } from "../property/property-field";
import { PropertyRailContext } from "../../lib/property-context";
import { Switch } from "../switch/switch";
import { Tooltip } from "../tooltip/tooltip";
import { StatGroup } from "./stat-group";

function TrackingRailExample({ disabled = false }: { disabled?: boolean }) {
  return <div data-testid={disabled ? "tracking-rail-disabled" : "tracking-rail-enabled"} className="w-(--size-step-69) max-w-full flex flex-col gap-3 rounded-card border border-border-subtle bg-background-raised p-4">
    <Notice tone="warning">Review discrepancy</Notice>
    <StatGroup aria-label="Story point measurements" items={[
      { label: "Estimate", value: "4–7", unit: "SP", hint: "Sum of the task estimates. Edit the tasks to change it." },
      { label: "Recorded", value: "7", unit: "SP", hint: "All recorded delivery measurements." },
      { label: "Completed", value: "7", unit: "SP", hint: "Recorded measurements from completed delivery work." },
    ]} />
    <Meter label="Planned progress" value={11} size="sm" showHeader={false} showLegend={false} details="11% of items complete"
      trailing={<InlineStatus tone="warning" tooltip="8 delivery items are missing actual measurements. Progress still uses items.">Partial · 8 missing</InlineStatus>} />
    <div className="flex flex-wrap gap-x-4 gap-y-1"><Switch size="sm" defaultSelected isDisabled={disabled}>Billable</Switch><Switch size="sm" defaultSelected isDisabled={disabled}>Visible</Switch></div>
    <PropertyRailContext.Provider value={true}><PropertyGrid>
      <PropertyField label="Dates"><DateRangePicker aria-label="Dates" variant="ghost" isDisabled={disabled} defaultValue={{ start: parseDate("2026-10-01"), end: parseDate("2026-10-03") }} /></PropertyField>
      <PropertyField label="QA due"><DatePicker aria-label="QA due date" variant="ghost" isDisabled={disabled} defaultValue={parseDate("2026-10-04")}
        suffix={<Tooltip content="Automatically set to the planned end date plus one day."><Button variant="quiet" size="xs" aria-label="Automatic QA due date">Auto</Button></Tooltip>} /></PropertyField>
    </PropertyGrid></PropertyRailContext.Provider>
  </div>;
}

export const { meta, examples } = defineExamples({
  component: "StatGroup", category: "data-display", status: "stable",
  description: "Equal compact metric tiles by default, or label/value rows aligned with RecordDrawer properties via layout=rows.",
  whenToUse: ["Use layout=rows inside a RecordDrawer rail so stats share the property label track and no card surface.", "Use default tiles for drawer and page summaries of up to four or five numbers."],
  whenNotToUse: ["Dashboard headlines — use StatCard.", "Prose properties — use PropertyGrid."],
  tokens: ["background-canvas", "border-subtle", "foreground", "foreground-tertiary", "radius-card"],
  related: ["StatCard", "Meter", "Notice"],
  keyboard: ["Tab — focus a metric and show its source hint", "Enter / Space — toggle the hint", "Escape — dismiss the hint"],
  preview: () => <StatGroup items={[{ label: "Estimate", value: "4–7 SP" }, { label: "Recorded", value: "3 SP" }, { label: "Completed", value: "2 SP" }]} />,
}, [
  { name: "Property rail rows", description: "Muted labels and values share the drawer's property track; null values use the empty tone.", render: () => <div className="w-(--size-step-80) max-w-full"><StatGroup layout="rows" items={[{ label: "Steps", value: 3 }, { label: "Hours", value: null }]} /></div>, code: `<StatGroup layout="rows" items={[{ label: "Steps", value: 3 }, { label: "Hours", value: null }]} />` },
  { name: "Tracking strip",
  description: "Shows tracking strip with StatGroup. Use it for record rails and compact tracking summaries with two or three related numbers.", render: () => <StatGroup items={[{ label: "Estimate", value: "4–7 SP", hint: "Sum of the task estimates. Edit the tasks to change it." }, { label: "Recorded", value: "3 SP", hint: "All recorded delivery measurements." }, { label: "Completed", value: "2 SP", hint: "Recorded measurements from completed delivery work." }]} />,
    code: `<StatGroup items={[{ label: "Estimate", value: "4–7 SP", hint: "Sum of task estimates." }, { label: "Recorded", value: "3 SP" }, { label: "Completed", value: "2 SP" }]} />` },
  { name: "Empty and editable",
  description: "Shows empty and editable with StatGroup. Use it for record rails and compact tracking summaries with two or three related numbers.", render: () => <StatGroup items={[{ label: "Estimate", value: null }, { label: "Recorded", value: <Button variant="ghost" size="xs">0 SP</Button> }]} />,
    code: `<StatGroup items={[{ label: "Estimate", value: null }, { label: "Recorded", value: <Button variant="ghost" size="xs" onPress={editActual}>0 SP</Button> }]} />` },
  { name: "Tracking rail states", description: "A local fixture for pointer and keyboard checks; edits only affect this example.",
    render: () => <div className="flex flex-wrap gap-6"><TrackingRailExample /><TrackingRailExample disabled /></div>,
    code: `<StatGroup items={[{ label: "Estimate", value: "4–7 SP", hint: "Sum of task estimates." }, { label: "Recorded", value: "7 SP" }, { label: "Completed", value: "7 SP" }]} />` },
  { name: "Narrow rail", description: "Too narrow for one row, the tiles pair up two per row; labels wrap and values stay whole.",
    render: () => <div className="w-(--size-step-55) max-w-full"><StatGroup items={[{ label: "Long estimate label", value: "120–180 SP" }, { label: "Recorded", value: "123.75 SP" }, { label: "Completed", value: "99.25 SP" }]} /></div>,
    code: `<StatGroup items={[{ label: "Estimate", value: "120–180 SP" }, { label: "Recorded", value: "123.75 SP" }, { label: "Completed", value: "99.25 SP" }]} />` },
  { name: "Drawer summary", description: "Four numbers in a drawer: one row when the drawer is wide enough, two per row when it is not. Dividers follow the layout.",
    render: () => <div className="flex flex-col gap-4"><div className="w-(--size-step-80) max-w-full"><StatGroup items={[{ label: "Fee so far", value: "€1,417.50" }, { label: "If they finish their list", value: "€1,890.00" }, { label: "Funding", value: "100%" }, { label: "Carried in", value: "0" }]} /></div><div className="w-(--size-step-130) max-w-full"><StatGroup items={[{ label: "Fee so far", value: "€1,417.50" }, { label: "If they finish their list", value: "€1,890.00" }, { label: "Funding", value: "100%" }, { label: "Carried in", value: "0" }]} /></div></div>,
    code: `<StatGroup items={[
  { label: "Fee so far", value: "€1,417.50" },
  { label: "If they finish their list", value: "€1,890.00" },
  { label: "Funding", value: "100%" },
  { label: "Carried in", value: "0" },
]} />` },
]);
