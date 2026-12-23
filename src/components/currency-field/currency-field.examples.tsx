"use client";

import { useState } from "react";
import { I18nProvider } from "react-aria-components";
import { ExampleMatrix } from "../../lib/example-matrix";
import { defineExamples } from "../../lib/examples";
import { CurrencyField } from "./currency-field";

const SIZES = ["sm", "md", "lg"] as const;
const CURRENCIES = ["EUR", "USD", "GBP", "JPY"] as const;

function ControlledPrice() {
  const [price, setPrice] = useState<number | null>(12500);
  return (
    <div className="flex w-(--size-step-64) flex-col gap-2">
      <CurrencyField label="Monthly price" currency="EUR" value={price} onChange={setPrice} />
      <span className="text-xs text-foreground-tertiary tabular-nums">{price === null ? "No amount" : `Per year: ${price * 12}`}</span>
    </div>
  );
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <CurrencyField className="w-(--size-step-48)" label="Budget" currency="EUR" defaultValue={12500} />,
    component: "CurrencyField",
    category: "forms",
    status: "beta",
    description: "Amount field for a currency or a plain unit: groups digits while you type, reports a number on every edit, and never turns a text it refuses into another number.",
    whenToUse: [
      "Prices, totals, budgets and wages a person types or pastes.",
      "Whole amounts with a plain unit (`endAdornment=\"Lekë\"`), also in a language the browser has no number data for (`separators`).",
    ],
    whenNotToUse: [
      "Quantities with − / + buttons, hours or percentages — use NumberField.",
      "Showing an amount — use Amount.",
    ],
    keyboard: [
      "Tab — focus and select the amount, so typing replaces it",
      "Backspace / Delete — remove a digit; group separators are stepped over",
    ],
    tokens: ["background-control", "input", "ring", "destructive", "radius-control", "size-control"],
    related: ["NumberField", "Amount", "PhoneField"],
    controls: {
      currency: { type: "select", options: CURRENCIES, default: "EUR" },
      size: { type: "select", options: SIZES, default: "md" },
      required: { type: "boolean", default: false },
      disabled: { type: "boolean", default: false },
      readOnly: { type: "boolean", default: false },
      invalid: { type: "boolean", default: false },
    },
    playground: ({ currency, size, required, disabled, readOnly, invalid }) => (
      <CurrencyField
        className="w-(--size-step-64)"
        label="Amount"
        defaultValue={1234.5}
        currency={currency as (typeof CURRENCIES)[number]}
        size={size as (typeof SIZES)[number]}
        isRequired={required}
        isDisabled={disabled}
        isReadOnly={readOnly}
        isInvalid={invalid}
      />
    ),
    playgroundCode: ({ currency, size, required, disabled, readOnly, invalid }) =>
      `<CurrencyField label="Amount" currency="${currency}" size="${size}"\n  value={amount} onChange={setAmount}${required ? " isRequired" : ""}${disabled ? " isDisabled" : ""}${readOnly ? " isReadOnly" : ""}${invalid ? " isInvalid" : ""} />`,
  },
  [
    {
      name: "Reports while typing",
      description: "`onChange` gets a `number | null` on every edit, so totals next to the field stay right. The symbol, its side and the decimals follow the currency and the locale.",
      render: () => <ControlledPrice />,
      code: `const [price, setPrice] = useState<number | null>(12500);
<CurrencyField label="Monthly price" currency="EUR" value={price} onChange={setPrice} />`,
    },
    {
      name: "Plain unit and own separators",
      description: "Whole amounts with a unit in words. `separators` states how numbers are written when the browser has no data for the language; pasting `12.500,00` or `12 500` gives 12500.",
      render: () => (
        <CurrencyField className="w-(--size-step-64)" label="Çmimi" endAdornment="Lekë" separators={{ decimal: ",", group: " " }} defaultValue={12500} size="lg" />
      ),
      code: `<CurrencyField label="Price" endAdornment="Lekë" separators={{ decimal: ",", group: " " }}
  size="lg" value={price} onChange={setPrice} />`,
    },
    {
      name: "In a form",
      description: "With `name` a native form receives the plain number and waits while a text is refused. With React Hook Form spread `field` in a `Controller` and let its rule check `refusal`, because a refused text reports `null`. The field names the reason itself; an error moves the focus to the input.",
      render: () => (
        <form className="flex w-(--size-step-64) flex-col gap-3" onSubmit={(event) => event.preventDefault()}>
          <CurrencyField label="Deposit" name="deposit" currency="EUR" isRequired minValue={50} maxValue={5000} description="Between 50 and 5000." />
        </form>
      ),
      code: `const refusal = useRef<CurrencyFieldRefusal | null>(null);

<Controller name="deposit" control={control}
  rules={{ validate: (value) => value !== null && refusal.current === null }}
  render={({ field, fieldState }) => (
    <CurrencyField {...field} label="Deposit" currency="EUR" isRequired isInvalid={fieldState.invalid}
      onChange={(value, details) => {
        refusal.current = details.refusal;
        field.onChange(value);
      }} />
  )} />`,
    },
    {
      name: "Locales and states",
      description: "The same amount in two locales, then invalid, disabled and read-only.",
      render: () => (
        <ExampleMatrix
          label="CurrencyField states"
          rows={["Dutch", "German", "Invalid", "Disabled", "Read-only"] as const}
          columns={["Field"] as const}
          renderCell={(row) => {
            const props = { className: "w-(--size-step-48)", "aria-label": `${row} amount`, currency: "EUR", defaultValue: 1234.5 };
            if (row === "Dutch" || row === "German") return <I18nProvider locale={row === "Dutch" ? "nl-NL" : "de-DE"}><CurrencyField {...props} /></I18nProvider>;
            if (row === "Invalid") return <CurrencyField {...props} isInvalid errorMessage="Higher than the budget." />;
            return row === "Disabled" ? <CurrencyField {...props} isDisabled /> : <CurrencyField {...props} isReadOnly />;
          }}
        />
      ),
      code: `<CurrencyField aria-label="Amount" currency="EUR" isInvalid errorMessage="Higher than the budget." />`,
    },
  ],
);
