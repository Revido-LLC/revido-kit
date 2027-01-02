"use client";

import { ExampleMatrix } from "../../lib/example-matrix";
import { defineExamples } from "../../lib/examples";
import { Switch } from "./switch";

export const { meta, examples } = defineExamples(
  {
    preview: () => <Switch defaultSelected>Email notifications</Switch>,
    component: "Switch",
    category: "forms",
    status: "stable",
    description: "32×18 pill toggle that turns cobalt when on, for settings that apply immediately.",
    whenToUse: ["Preferences and feature toggles that save on change (record calls, notifications)."],
    whenNotToUse: [
      "Form answers submitted with a Save button — use Checkbox.",
      "Switching between views — use segmented Tabs.",
    ],
    keyboard: ["Space — toggle", "Tab — move focus"],
    tokens: ["primary", "primary-hover", "primary-foreground", "border-strong", "ring", "radius-pill"],
    related: ["Checkbox"],
    controls: {
      label: { type: "text", default: "Record external calls" },
      selected: { type: "boolean", default: true },
      disabled: { type: "boolean", default: false },
    },
    playground: ({ label, selected, disabled }) => (
      <Switch isSelected={selected} isDisabled={disabled}>
        {label}
      </Switch>
    ),
  },
  [
    {
      name: "States",
      description: "Compares the available states of Switch. Use it for preferences and feature toggles that save on change (record calls, notifications).",
      render: () => (
        <ExampleMatrix label="Switch states" rows={["Off", "On", "Disabled", "Disabled on"] as const} columns={["Setting"] as const}
          renderCell={(state) => <Switch aria-label={state} defaultSelected={state === "On" || state === "Disabled on"} isDisabled={state.startsWith("Disabled")} />} />
      ),
      code: `<Switch>Off</Switch>
<Switch defaultSelected>On</Switch>
<Switch isDisabled>Disabled</Switch>`,
    },
    {
      name: "Compact rail settings",
      description: "Shows compact rail settings with Switch. Use it for preferences and feature toggles that save on change (record calls, notifications).",
      render: () => <div className="flex gap-4"><Switch size="sm" defaultSelected>Billable</Switch><Switch size="sm" defaultSelected>Visible</Switch></div>,
      code: `<Switch size="sm" isSelected={billable} onChange={setBillable}>Billable</Switch>`,
    },
    {
      name: "Settings row",
      description: "Label on the left, switch on the right; the switch carries an aria-label.",
      render: () => (
        <div className="flex w-(--size-step-80) max-w-full flex-col gap-3">
          <Switch defaultSelected description="Bots join calls with clients.">
            Record external calls
          </Switch>
          <div className="flex items-center justify-between gap-4">
            <span className="text-body text-foreground">Record internal calls</span>
            <Switch aria-label="Record internal calls" />
          </div>
        </div>
      ),
      code: `<Switch description="Bots join calls with clients.">Record external calls</Switch>
<Switch aria-label="Record internal calls" isSelected={on} onChange={setOn} />`,
    },
  ],
);
