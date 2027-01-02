"use client";

import { defineExamples } from "../../lib/examples";
import { Radio, RadioGroup, RadioGroupItem } from "./radio-group";

const ORIENTATIONS = ["vertical", "horizontal"] as const;

export const { meta, examples } = defineExamples(
  {
    preview: () => (
      <RadioGroup aria-label="Billing" orientation="horizontal" defaultValue="hourly" className="flex-nowrap">
        <Radio value="hourly">Hourly</Radio>
        <Radio value="fixed">Fixed price</Radio>
      </RadioGroup>
    ),
    component: "RadioGroup",
    category: "forms",
    status: "stable",
    description: "Pick exactly one of a few visible options; 16px circles that fill cobalt with a white dot.",
    whenToUse: ["2–5 mutually exclusive options that should all be visible (rule type, destination)."],
    whenNotToUse: [
      "More options or tight space — use Select.",
      "On/off — use Switch or Checkbox.",
      "Switching views — use segmented Tabs.",
    ],
    keyboard: ["Arrow keys — move and select", "Tab — into / out of the group"],
    tokens: ["primary", "primary-foreground", "input", "border-strong", "ring", "radius-pill"],
    subcomponents: ["Radio", "RadioGroupItem"],
    related: ["Select", "Checkbox"],
    controls: {
      orientation: { type: "select", options: ORIENTATIONS, default: "vertical" },
      disabled: { type: "boolean", default: false },
    },
    playground: ({ orientation, disabled }) => (
      <RadioGroup
        label="Billing"
        defaultValue="hourly"
        orientation={orientation as (typeof ORIENTATIONS)[number]}
        isDisabled={disabled}
      >
        <Radio value="hourly">Hourly</Radio>
        <Radio value="fixed">Fixed price</Radio>
        <Radio value="retainer">Retainer</Radio>
      </RadioGroup>
    ),
  },
  [
    {
      name: "Basic",
      description: "Shows a basic RadioGroup configuration. Use it for 2–5 mutually exclusive options that should all be visible (rule type, destination).",
      render: () => (
        <RadioGroup label="Billing" defaultValue="hourly">
          <Radio value="hourly">Hourly</Radio>
          <Radio value="fixed">Fixed price</Radio>
          <Radio value="retainer" isDisabled>
            Retainer
          </Radio>
        </RadioGroup>
      ),
      code: `<RadioGroup label="Billing" value={billing} onChange={setBilling}>
  <Radio value="hourly">Hourly</Radio>
  <Radio value="fixed">Fixed price</Radio>
</RadioGroup>`,
    },
    {
      name: "With descriptions",
      description: "Shows with descriptions with RadioGroup. Use it for 2–5 mutually exclusive options that should all be visible (rule type, destination).",
      render: () => (
        <RadioGroup label="Rule type" defaultValue="any">
          <Radio value="any" description="The parent moves when one child reaches the status.">
            Any child matches
          </Radio>
          <Radio value="all" description="The parent waits for every child.">
            All children match
          </Radio>
        </RadioGroup>
      ),
      code: `<Radio value="any" description="The parent moves when one child reaches the status.">Any child matches</Radio>`,
    },
    {
      name: "Horizontal",
      description: "Shows horizontal with RadioGroup. Use it for 2–5 mutually exclusive options that should all be visible (rule type, destination).",
      render: () => (
        <RadioGroup label="Size" orientation="horizontal" defaultValue="m">
          <Radio value="s">Small</Radio>
          <Radio value="m">Medium</Radio>
          <Radio value="l">Large</Radio>
        </RadioGroup>
      ),
      code: `<RadioGroup label="Size" orientation="horizontal">…</RadioGroup>`,
    },
    {
      name: "Card options (RadioGroupItem)",
      description: "Bare circles paired with your own `<label htmlFor>` — the Radix-era pattern.",
      render: () => (
        <RadioGroup aria-label="Destination" defaultValue="create" className="w-(--size-step-80) max-w-full">
          {[
            { value: "create", title: "Create new project" },
            { value: "existing", title: "Add to existing project" },
          ].map((option) => (
            <div key={option.value} className="flex items-start gap-3 rounded-card border border-border p-3">
              <div className="flex h-[1lh] items-center"><RadioGroupItem value={option.value} id={`dest-${option.value}`} /></div>
              <label htmlFor={`dest-${option.value}`} className="flex-1 text-body text-foreground">
                {option.title}
              </label>
            </div>
          ))}
        </RadioGroup>
      ),
      code: `<RadioGroup value={dest} onValueChange={setDest}>
  <RadioGroupItem value="create" id="dest-create" />
  <label htmlFor="dest-create">Create new project</label>
</RadioGroup>`,
    },

    {
      name: "Project visibility",
      description: "Preselect the safest choice so people can move on without having to decide.",
      render: () => (
        <RadioGroup label="Who can see this project?" defaultValue="team">
          <RadioGroupItem value="team">Everyone on the team</RadioGroupItem>
          <RadioGroupItem value="invited">Only people I invite</RadioGroupItem>
        </RadioGroup>
      ),
      code: `<RadioGroup label="Who can see this project?" defaultValue="team">
  <RadioGroupItem value="team">Everyone on the team</RadioGroupItem>
  <RadioGroupItem value="invited">Only people I invite</RadioGroupItem>
</RadioGroup>`,
    },
  ],
);
