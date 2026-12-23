"use client";

import { I18nProvider } from "react-aria-components";
import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { NumberField } from "./number-field";

const SIZES = ["md", "compact", "lg"] as const;
const FORMATS = ["plain", "currency EUR", "percent", "hours"] as const;
const FORMAT_OPTIONS: Record<
  (typeof FORMATS)[number],
  Intl.NumberFormatOptions
> = {
  plain: { maximumFractionDigits: 2 },
  "currency EUR": { style: "currency", currency: "EUR" },
  percent: { style: "percent", maximumFractionDigits: 2 },
  hours: {
    style: "unit",
    unit: "hour",
    unitDisplay: "short",
    maximumFractionDigits: 2,
  },
};

export const { meta, examples } = defineExamples(
  {
    preview: () => <NumberField className="w-(--size-step-48)" label="Seats" defaultValue={3} minValue={1} maxValue={50} showStepper />,
    component: "NumberField",
    category: "forms",
    status: "stable",
    description:
      "Localized number input for money and quantities: Intl formatting, locale parsing, clamping, optional − / + buttons.",
    whenToUse: [
      'Money (`formatOptions={{ style: "currency", currency: "EUR" }}`), hours, quantities, percentages.',
      "ERP rates, capacity, estimates, billing and time entry.",
    ],
    whenNotToUse: [
      "IDs, phone numbers, postcodes — use a text input.",
      "Rough values — use Slider.",
    ],
    keyboard: [
      "↑ / ↓ — step",
      "Page Up / Page Down — big step",
      "Home / End — min / max",
    ],
    tokens: [
      "background-raised",
      "input",
      "ring",
      "radius-control",
      "size-control",
    ],
    related: ["CurrencyField", "Slider", "Input"],
    controls: {
      size: { type: "select", options: SIZES, default: "md" },
      format: { type: "select", options: FORMATS, default: "plain" },
      minValue: { type: "number", default: 0, step: 0.01 },
      maxValue: { type: "number", default: 100, step: 0.01 },
      step: { type: "number", default: 0.5, min: 0.01, step: 0.01 },
      showStepper: { type: "boolean", default: false },
      disabled: { type: "boolean", default: false },
      invalid: { type: "boolean", default: false },
    },
    playground: ({
      size,
      format,
      minValue,
      maxValue,
      step,
      showStepper,
      disabled,
      invalid,
    }) => (
      <NumberField
        className="w-(--size-step-48)"
        label="Value"
        defaultValue={format === "percent" ? 0.15 : 8}
        formatOptions={FORMAT_OPTIONS[format as (typeof FORMATS)[number]]}
        minValue={minValue}
        maxValue={maxValue}
        step={step}
        size={size as (typeof SIZES)[number]}
        showStepper={showStepper}
        isDisabled={disabled}
        isInvalid={invalid}
        errorMessage={invalid ? "Enter a valid value." : undefined}
      />
    ),
    playgroundCode: ({
      size,
      format,
      minValue,
      maxValue,
      step,
      showStepper,
      disabled,
      invalid,
    }) =>
      `<NumberField label="Value" size="${size}"\n  formatOptions={${JSON.stringify(
        FORMAT_OPTIONS[format as (typeof FORMATS)[number]]
      )}}\n  minValue={${minValue}} maxValue={${maxValue}} step={${step}}${
        showStepper ? " showStepper" : ""
      }${disabled ? " isDisabled" : ""}${
        invalid ? ' isInvalid errorMessage="Enter a valid value."' : ""
      } />`,
  },
  [
    {
      name: "Currency (EUR, nl-NL)",
      description:
        "Formats and parses in the user's locale; the value stays a plain number.",
      render: () => (
        <I18nProvider locale="nl-NL">
          <NumberField
            className="w-(--size-step-48)"
            label="Bedrag"
            defaultValue={1234.5}
            align="end"
            formatOptions={{ style: "currency", currency: "EUR" }}
          />
        </I18nProvider>
      ),
      code: `<NumberField label="Amount" value={amount} onChange={setAmount}
  formatOptions={{ style: "currency", currency: "EUR" }} />`,
    },
    {
      name: "Units inside the field",
      description: "`startAdornment` / `endAdornment` show a symbol or code (`€`, `EUR`, `%`, `kg`) inside the field edge. The number keeps its `align`, so right-aligned amount columns stay aligned, and an end unit sits before the stepper.",
      render: () => (
        <div className="flex w-(--size-step-48) flex-col gap-4">
          <NumberField label="Amount" align="end" startAdornment="€" endAdornment="EUR" defaultValue={1234.5} />
          <NumberField label="VAT rate" align="end" endAdornment="%" showStepper defaultValue={21} />
        </div>
      ),
      code: `<NumberField label="Amount" align="end" startAdornment="€" endAdornment="EUR" value={amount} onChange={setAmount} />`,
    },
    {
      name: "Quantity with stepper",
      description: "− / + buttons for small quantities. `size=\"lg\"` puts a 44px button on each side for touch. `separators` states how numbers are written for a language the browser has no data for, so `3,80` stays 3.8.",
      render: () => (
        <div className="flex w-(--size-step-48) flex-col gap-4">
          <NumberField label="Seats" showStepper defaultValue={3} minValue={1} maxValue={50} />
          <NumberField label="Weight" endAdornment="kg" size="lg" align="end" showStepper step={0.5} minValue={0} defaultValue={3.8} separators={{ decimal: ",", group: "." }} />
        </div>
      ),
      code: `<NumberField label="Seats" showStepper minValue={1} maxValue={50} />
<NumberField label="Weight" endAdornment="kg" size="lg" align="end" showStepper step={0.5}
  separators={{ decimal: ",", group: "." }} />`,
    },
    {
      name: "Percentage and validation",
      description: "Shows percentage and validation with NumberField. Use it for money (`formatOptions={{ style: \"currency\", currency: \"EUR\" }}`), hours, quantities, percentages.",
      render: () => (
        <ExampleMatrix label="NumberField formatting and validation" rows={["Percentage", "Invalid rate"] as const} columns={["Value"] as const}
          renderCell={(kind) => kind === "Percentage"
            ? <NumberField className="w-(--size-step-40)" label="Discount" defaultValue={0.15} formatOptions={{ style: "percent" }} />
            : <NumberField className="w-(--size-step-40)" label="Rate" isInvalid errorMessage="Enter a rate." description="Per hour" />} />
      ),
      code: `<NumberField label="Discount" formatOptions={{ style: "percent" }} />`,
    },
    {
      name: "Compact",
      description: "Shows compact with NumberField. Use it for money (`formatOptions={{ style: \"currency\", currency: \"EUR\" }}`), hours, quantities, percentages.",
      render: () => (
        <NumberField
          className="w-(--size-step-32)"
          aria-label="Estimate"
          size="compact"
          defaultValue={13}
        />
      ),
      code: `<NumberField aria-label="Estimate" size="compact" />`,
    },
  ]
);
