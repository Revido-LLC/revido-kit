import { I18nProvider } from "react-aria-components";
import { defineExamples } from "../../lib/examples";
import { NumberField } from "./number-field";

const SIZES = ["md", "compact"] as const;

export const { meta, examples } = defineExamples(
  {
    component: "NumberField",
    category: "forms",
    status: "stable",
    description: "Localized number input for money and quantities: Intl formatting, locale parsing, clamping, optional − / + buttons.",
    whenToUse: [
      "Money (`formatOptions={{ style: \"currency\", currency: \"EUR\" }}`), hours, quantities, percentages.",
      "Replaces FormattedNumberInput in new code.",
    ],
    whenNotToUse: ["IDs, phone numbers, postcodes — use a text input.", "Rough values — use Slider."],
    keyboard: ["↑ / ↓ — step", "Page Up / Page Down — big step", "Home / End — min / max"],
    tokens: ["background-raised", "input", "ring", "radius-control", "size-control"],
    related: ["Slider", "Input"],
    controls: {
      size: { type: "select", options: SIZES, default: "md" },
      showStepper: { type: "boolean", default: false },
      disabled: { type: "boolean", default: false },
    },
    playground: ({ size, showStepper, disabled }) => (
      <NumberField
        className="w-48"
        label="Hours"
        defaultValue={8}
        minValue={0}
        size={size as (typeof SIZES)[number]}
        showStepper={showStepper}
        isDisabled={disabled}
      />
    ),
  },
  [
    {
      name: "Currency (EUR, nl-NL)",
      description: "Formats and parses in the user's locale; the value stays a plain number.",
      render: () => (
        <I18nProvider locale="nl-NL">
          <NumberField
            className="w-48"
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
      name: "Quantity with stepper",
      render: () => <NumberField className="w-40" label="Seats" showStepper defaultValue={3} minValue={1} maxValue={50} />,
      code: `<NumberField label="Seats" showStepper minValue={1} maxValue={50} />`,
    },
    {
      name: "Percentage and validation",
      render: () => (
        <div className="flex flex-wrap items-start gap-4">
          <NumberField className="w-40" label="Discount" defaultValue={0.15} formatOptions={{ style: "percent" }} />
          <NumberField className="w-40" label="Rate" isInvalid errorMessage="Enter a rate." description="Per hour" />
        </div>
      ),
      code: `<NumberField label="Discount" formatOptions={{ style: "percent" }} />`,
    },
    {
      name: "Compact",
      render: () => <NumberField className="w-32" aria-label="Estimate" size="compact" defaultValue={13} />,
      code: `<NumberField aria-label="Estimate" size="compact" />`,
    },
  ],
);
