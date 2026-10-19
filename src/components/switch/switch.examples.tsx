import { defineExamples } from "../../lib/examples";
import { Switch } from "./switch";

export const { meta, examples } = defineExamples(
  {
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
      render: () => (
        <div className="flex flex-wrap items-center gap-6">
          <Switch>Off</Switch>
          <Switch defaultSelected>On</Switch>
          <Switch isDisabled>Disabled</Switch>
          <Switch isDisabled defaultSelected>
            Disabled on
          </Switch>
        </div>
      ),
      code: `<Switch>Off</Switch>
<Switch defaultSelected>On</Switch>
<Switch isDisabled>Disabled</Switch>`,
    },
    {
      name: "Settings row",
      description: "Label on the left, switch on the right; the switch carries an aria-label.",
      render: () => (
        <div className="flex w-80 flex-col gap-3">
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
