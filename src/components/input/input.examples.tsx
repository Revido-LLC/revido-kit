"use client";

import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { Label } from "../label/label";
import { Link } from "../link/link";
import { SearchField } from "../search-field/search-field";
import { Input } from "./input";
import { TextField } from "./text-field";

export const { meta, examples } = defineExamples(
  {
    preview: () => <TextField className="w-full" label="Project name" placeholder="Website redesign" />,
    component: "Input",
    category: "forms",
    status: "stable",
    description: "Single-line native text input: 32px, 6px radius, cobalt focus halo. TextField wraps it with label and validation.",
    whenToUse: [
      "New forms: TextField (label, description, error wired by React Aria).",
      "Existing react-hook-form / native forms: bare Input + Label with `htmlFor`.",
    ],
    whenNotToUse: [
      "Numbers with steppers or currency — use NumberField.",
      "Dates — use DatePicker.",
      "Picking from a list — use Select or ComboBox.",
      "Search boxes with a clear button — use SearchField.",
    ],
    keyboard: ["Tab — move focus"],
    tokens: ["background-raised", "input", "border-strong", "ring", "destructive", "foreground-quaternary", "radius-control", "size-control"],
    subcomponents: ["TextField"],
    related: ["Label", "Textarea", "NumberField", "SearchField"],
    controls: {
      label: { type: "text", default: "Project name" },
      placeholder: { type: "text", default: "e.g. Website redesign" },
      description: { type: "text", default: "" },
      required: { type: "boolean", default: false },
      disabled: { type: "boolean", default: false },
    },
    playground: ({ label, placeholder, description, required, disabled }) => (
      <TextField
        className="w-(--size-step-72) max-w-full"
        label={label}
        placeholder={placeholder}
        description={description || undefined}
        isRequired={required}
        isDisabled={disabled}
      />
    ),
  },
  [
    {
      name: "TextField",
      description: "Label, description and validation in one component — the default for new forms.",
      render: () => (
        <div className="flex w-(--size-step-72) max-w-full flex-col gap-4">
          <TextField label="Project name" placeholder="e.g. Website redesign" description="Visible to the client." />
          <TextField label="Email" type="email" defaultValue="not-an-email" isInvalid errorMessage="Enter a valid email." />
        </div>
      ),
      code: `<TextField label="Project name" description="Visible to the client." />
<TextField label="Email" type="email" isRequired errorMessage="Enter a valid email." />`,
    },
    {
      name: "Label action",
      description: "`labelAction` sits at the end of the label row, for a secondary action such as a password reset link.",
      render: () => (
        <TextField
          className="w-(--size-step-72) max-w-full"
          label="Password"
          type="password"
          labelAction={
            <Link size="label" href="/forgot-password">
              Forgot password?
            </Link>
          }
        />
      ),
      code: `<TextField
  label="Password"
  type="password"
  labelAction={<Link size="label" href="/forgot-password">Forgot password?</Link>}
/>`,
    },
    {
      name: "Units inside the field",
      description: "`startAdornment` / `endAdornment` keep a currency symbol or code, a unit or an icon inside the field frame, so the value reads as one amount. Pressing the unit focuses the input; right-align numbers with `inputClassName=\"text-end\"`. Single-line only. For parsed money use NumberField.",
      render: () => (
        <div className="flex w-(--size-step-72) max-w-full flex-col gap-4">
          <TextField label="Unit price" startAdornment="€" endAdornment="EUR" defaultValue="1200.00" inputClassName="text-end" />
          <TextField label="Discount" endAdornment="%" defaultValue="10" inputClassName="text-end" />
        </div>
      ),
      code: `<TextField label="Unit price" startAdornment="€" endAdornment="EUR" inputClassName="text-end" />`,
    },
    {
      name: "Joined addons and copy",
      description: "Flush `prefix` and `suffix` segments plus a built-in `copyable` button remain JSON-composable for URLs, webhooks and tokens.",
      render: () => (
        <div className="flex w-(--size-step-72) max-w-full flex-col gap-4">
          <TextField label="Workspace URL" prefix="https://" suffix=".trailhead.example" defaultValue="willow" />
          <TextField label="Webhook URL" prefix="https://" value="hooks.trailhead.example/v1/ingest" isReadOnly copyable />
        </div>
      ),
      code: `<TextField label="Workspace URL" prefix="https://" suffix=".trailhead.example" defaultValue="willow" />\n<TextField label="Webhook URL" prefix="https://" value="hooks.trailhead.example/v1/ingest" isReadOnly copyable />`,
    },
    {
      name: "Bare input",
      description: "For existing forms: pair with Label via `htmlFor`; set `aria-invalid` for the error border. With `hasTouchArea` it is 44px high to press on touch screens, as TextField is; then set a width on the element around it.",
      render: () => (
        <div className="flex w-(--size-step-72) max-w-full flex-col gap-1.5">
          <Label htmlFor="example-client">Client</Label>
          <Input id="example-client" hasTouchArea placeholder="Willow B.V." />
        </div>
      ),
      code: `<Label htmlFor="client">Client</Label>
<Input id="client" hasTouchArea {...register("client")} />`,
    },
    {
      name: "Compact",
      description: "`size=\"compact\"` is 28px for dense toolbars and filter rows; prefer it over `className=\"h-(--size-step-7)\"`.",
      render: () => (
        <div className="flex w-(--size-step-72) max-w-full flex-col gap-2">
          <Input aria-label="Default" placeholder="Default (32px)" />
          <Input size="compact" aria-label="Compact" placeholder="Compact (28px)" />
        </div>
      ),
      code: `<Input size="compact" placeholder="Filter tasks" aria-label="Filter tasks" />`,
    },
    {
      name: "States",
      description: "Compares the available states of Input. Use it for new forms: TextField (label, description, error wired by React Aria).",
      render: () => (
        <ExampleMatrix label="Input states" rows={["Placeholder", "Invalid", "Disabled"] as const} columns={["Input"] as const}
          renderCell={(state) => <Input className="w-(--size-step-72) max-w-full" aria-label={state} placeholder={state === "Placeholder" ? "Placeholder" : undefined}
            defaultValue={state === "Invalid" ? "Invalid value" : state === "Disabled" ? "Disabled" : undefined}
            aria-invalid={state === "Invalid" || undefined} disabled={state === "Disabled"} />} />
      ),
      code: `<Input aria-invalid />
<Input disabled />`,
    },
    {
      name: "Search",
      description: "A search box wants SearchField: it brings the leading magnifier and the clear button. Don't position an icon over an Input.",
      render: () => <SearchField className="w-(--size-step-72) max-w-full" aria-label="Filter tasks" placeholder="Filter tasks" />,
      code: `<SearchField aria-label="Filter tasks" placeholder="Filter tasks" />`,
    },
  ],
);
