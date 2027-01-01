"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { PhoneField } from "./phone-field";

const SIZES = ["sm", "md", "lg"] as const;
const COUNTRIES = ["NL", "BE", "DE", "GB", "FR", "US"] as const;

function ControlledPhone() {
  const [phone, setPhone] = useState("+31612345678");
  const [valid, setValid] = useState(true);
  return (
    <div className="flex w-(--size-step-80) max-w-full flex-col gap-2">
      <PhoneField
        label="Mobile"
        value={phone}
        onChange={(value, { isValid }) => {
          setPhone(value);
          setValid(isValid);
        }}
      />
      <span className="text-xs text-foreground-tertiary tabular-nums">
        {phone || "—"} · {valid ? "valid" : "not valid yet"}
      </span>
    </div>
  );
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <PhoneField className="w-(--size-step-72) max-w-full" label="Phone" defaultValue="+31612345678" />,
    component: "PhoneField",
    category: "forms",
    status: "beta",
    description:
      "Phone number field: searchable country code picker plus a national number input that formats as you type; the value is E.164.",
    whenToUse: [
      "Any phone number a person enters: contact persons, sign-up, delivery and invoice addresses.",
      "Dutch apps that must also accept foreign numbers — paste `+44 20 7946 0958` or `0031 6 …` and the country follows.",
    ],
    whenNotToUse: [
      "Short codes, extensions or free-form contact notes — use TextField.",
      "Displaying a stored number — format it with `parsePhoneNumber(value)?.international`.",
    ],
    keyboard: [
      "Tab — country code picker, then the number input",
      "Type in the picker — filter by country name or dialling code (31, +31)",
      "↓ / Alt+↓ — open the country list; Enter — pick; Escape — close",
    ],
    tokens: ["background-control", "input", "ring", "destructive", "radius-control", "size-control"],
    related: ["TextField", "ComboBox", "NumberField"],
    controls: {
      size: { type: "select", options: SIZES, default: "md" },
      defaultCountry: { type: "select", options: COUNTRIES, default: "NL" },
      required: { type: "boolean", default: false },
      disabled: { type: "boolean", default: false },
      readOnly: { type: "boolean", default: false },
      invalid: { type: "boolean", default: false },
    },
    playground: ({ size, defaultCountry, required, disabled, readOnly, invalid }) => (
      <PhoneField
        className="w-(--size-step-80) max-w-full"
        label="Phone"
        description="We only call about this order."
        defaultCountry={defaultCountry as (typeof COUNTRIES)[number]}
        preferredCountries={["NL", "BE", "DE"]}
        size={size as (typeof SIZES)[number]}
        isRequired={required}
        isDisabled={disabled}
        isReadOnly={readOnly}
        isInvalid={invalid || undefined}
        {...(readOnly || disabled ? { defaultValue: "+31201234567" } : {})}
      />
    ),
    playgroundCode: ({ size, defaultCountry, required, disabled, readOnly, invalid }) =>
      `<PhoneField label="Phone" defaultCountry="${defaultCountry}" size="${size}"\n  preferredCountries={["NL", "BE", "DE"]}\n  value={phone} onChange={setPhone}${required ? " isRequired" : ""}${disabled ? " isDisabled" : ""}${readOnly ? " isReadOnly" : ""}${invalid ? " isInvalid" : ""} />`,
  },
  [
    {
      name: "Dutch default, foreign numbers welcome",
      description:
        "NL is preselected and `06 12345678` formats as typed; pasting `+44 20 7946 0958` switches the picker to GB. Neighbours are pinned on top.",
      render: () => (
        <PhoneField
          className="w-(--size-step-80) max-w-full"
          label="Telefoonnummer"
          defaultCountry="NL"
          preferredCountries={["NL", "BE", "DE"]}
          placeholder="06 12345678"
        />
      ),
      code: `<PhoneField label="Phone" defaultCountry="NL" preferredCountries={["NL", "BE", "DE"]}
  value={phone} onChange={(value, { isValid }) => setPhone(value)} />`,
    },
    {
      name: "Controlled E.164 value",
      description: "The form state holds E.164 (`+31612345678`); `onChange` also reports the country and whether the number is real.",
      render: () => <ControlledPhone />,
      code: `const [phone, setPhone] = useState("+31612345678");
<PhoneField label="Mobile" value={phone} onChange={(value) => setPhone(value)} />`,
    },
    {
      name: "States",
      description: "Invalid after leaving the field, required, disabled and read-only. Error texts come from the Kit catalog or `errorMessage`.",
      render: () => (
        <ExampleMatrix
          label="PhoneField states"
          rows={["Invalid", "Disabled", "Read-only"] as const}
          columns={["Field"] as const}
          renderCell={(row) =>
            row === "Invalid" ? (
              <PhoneField className="w-(--size-step-72) max-w-full" label="Phone" defaultValue="+3169123" isInvalid errorMessage={({ reason }) => (reason === "required" ? "Vul een telefoonnummer in." : "Vul een geldig telefoonnummer in.")} />
            ) : row === "Disabled" ? (
              <PhoneField className="w-(--size-step-72) max-w-full" label="Phone" defaultValue="+31201234567" isDisabled />
            ) : (
              <PhoneField className="w-(--size-step-72) max-w-full" label="Phone" defaultValue="+442079460958" isReadOnly />
            )
          }
        />
      ),
      code: `<PhoneField label="Phone" isRequired
  errorMessage={({ reason }) => reason === "required" ? t("phone.required") : t("phone.invalid")} />`,
    },
    {
      name: "Restricted countries and sizes",
      description: "`countries` limits and orders the list (a pasted number from another country is invalid); sizes follow the shared control scale.",
      render: () => (
        <div className="flex flex-col gap-3">
          {SIZES.map((size) => (
            <PhoneField key={size} className="w-(--size-step-80) max-w-full" aria-label={`Phone ${size}`} size={size} countries={["NL", "BE", "LU"]} defaultValue="+3225551234" />
          ))}
        </div>
      ),
      code: `<PhoneField aria-label="Phone" size="sm" countries={["NL", "BE", "LU"]} />`,
    },
  ],
);
