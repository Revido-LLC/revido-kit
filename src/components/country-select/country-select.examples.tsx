"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { CountrySelect } from "./country-select";

function ControlledCountry() {
  const [country, setCountry] = useState<string | null>("NL");
  return (
    <div className="flex w-(--size-step-80) max-w-full flex-col gap-2">
      <CountrySelect label="Country of origin" value={country} onChange={setCountry} />
      <span className="text-xs text-foreground-tertiary">Value: {country ?? "none"}</span>
    </div>
  );
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <CountrySelect className="w-(--size-step-72) max-w-full" aria-label="Country" defaultValue="NL" countries={["NL", "BE", "DE", "FR"]} />,
    component: "CountrySelect",
    category: "forms",
    status: "beta",
    description: "Searchable country picker: the flag shows on every option and before the selected name; the value is an ISO 3166-1 alpha-2 code and names are localized.",
    whenToUse: [
      "Any standalone country field: customs country of origin, shipping destinations, filters.",
      "Restrict the list with `countries` and pin the usual ones with `preferredCountries`.",
    ],
    whenNotToUse: [
      "A postal address: AddressFields has its own country picker with the same flags and changes the form to the country.",
      "A dialling code: use PhoneField.",
    ],
    keyboard: [
      "Type — search by country name or code",
      "↓ / Alt+↓ — open the list; Enter — pick; Escape — close",
    ],
    tokens: ["background-control", "input", "ring", "radius-control", "size-control"],
    related: ["CountryFlag", "ComboBox", "AddressFields", "PhoneField"],
    controls: {
      size: { type: "select", options: ["md", "sm"], default: "md" },
      disabled: { type: "boolean", default: false },
      invalid: { type: "boolean", default: false },
    },
    playground: ({ size, disabled, invalid }) => (
      <CountrySelect
        className="w-(--size-step-80) max-w-full"
        label="Country of origin"
        defaultValue="NL"
        preferredCountries={["NL", "BE", "DE"]}
        size={size as "md" | "sm"}
        isDisabled={disabled}
        isInvalid={invalid || undefined}
        errorMessage={invalid ? "Choose a country." : undefined}
      />
    ),
    playgroundCode: ({ size, disabled, invalid }) =>
      `<CountrySelect label="Country of origin" value={country} onChange={setCountry}\n  preferredCountries={["NL", "BE", "DE"]} size="${size}"${disabled ? " isDisabled" : ""}${invalid ? " isInvalid" : ""} />`,
  },
  [
    {
      name: "Controlled ISO code",
      description: "The state holds the ISO alpha-2 code (`NL`); `onChange` reports `null` when the field is cleared.",
      render: () => <ControlledCountry />,
      code: `const [country, setCountry] = useState<string | null>("NL");
<CountrySelect label="Country of origin" value={country} onChange={setCountry} />`,
    },
    {
      name: "Restricted list with preferred countries",
      description: "Only the shipping countries are listed, in the given order; `preferredCountries` pins a group above the rest.",
      render: () => <CountrySelect className="w-(--size-step-80) max-w-full" label="Ship to" countries={["NL", "BE", "DE", "FR", "GB", "CH", "NO", "US"]} preferredCountries={["NL", "BE"]} />,
      code: `<CountrySelect label="Ship to" countries={["NL", "BE", "DE", "FR", "GB", "CH", "NO", "US"]} preferredCountries={["NL", "BE"]} />`,
    },
  ],
);
