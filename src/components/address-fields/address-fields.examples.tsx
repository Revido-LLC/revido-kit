"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { KitProvider } from "../../providers/kit-provider";
import { AddressFields } from "./address-fields";
import { formatAddressLines, type AddressValue } from "./address-format";
import { addressMessagesNl } from "./address-messages";

const COUNTRIES = ["NL", "BE", "DE", "GB", "FR", "US", "CA", "IT", "ES", "AU", "JP"] as const;
const SIZES = ["sm", "md", "lg"] as const;
const HOUSE_NUMBER = ["auto", "separate", "inline"] as const;

function ControlledAddress({ initial }: { initial: AddressValue }) {
  const [address, setAddress] = useState(initial);
  const [valid, setValid] = useState(false);
  return (
    <div className="flex w-(--size-step-96) flex-col gap-3">
      <AddressFields
        value={address}
        preferredCountries={["NL", "BE", "DE"]}
        onChange={(value, { isValid }) => {
          setAddress(value);
          setValid(isValid);
        }}
      />
      <span className="text-xs whitespace-pre-line text-foreground-tertiary">
        {formatAddressLines(address).join("\n") || "—"}
        {"\n"}
        {valid ? "valid" : "not complete yet"}
      </span>
    </div>
  );
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <AddressFields className="w-(--size-step-80)" value={{ country: "NL", street: "Damrak", houseNumber: "1", postalCode: "1012 LG", city: "Amsterdam" }} />,
    component: "AddressFields",
    category: "forms",
    status: "beta",
    description:
      "Postal address form that follows the selected country: fields, order, required parts, labels, postcode pattern, state list and house number split, from Google's address metadata.",
    whenToUse: [
      "Any postal address a person enters: delivery, pickup, invoice, warehouse.",
      "Apps that ship abroad: NL gets street + house number + addition, the US gets one street line, City, State and ZIP code.",
    ],
    whenNotToUse: [
      "A single free-text location or a search query — use TextField or SearchField.",
      "Showing a stored address — print it with `formatAddressLines(value)`.",
      "Recipient name, company or phone — compose TextField and PhoneField beside it.",
    ],
    keyboard: [
      "Tab — country, then each address field in the country's order",
      "Type in the country field — filter by country name or ISO code",
      "↓ / Alt+↓ — open the country or state list; Enter — pick; Escape — close",
    ],
    tokens: ["background-control", "input", "ring", "destructive", "radius-control", "size-control"],
    related: ["TextField", "ComboBox", "Select", "PhoneField"],
    controls: {
      country: { type: "select", options: COUNTRIES, default: "NL" },
      houseNumber: { type: "select", options: HOUSE_NUMBER, default: "auto" },
      size: { type: "select", options: SIZES, default: "md" },
      disabled: { type: "boolean", default: false },
      readOnly: { type: "boolean", default: false },
    },
    playground: ({ country, houseNumber, size, disabled, readOnly }) => (
      <div className="w-(--size-step-96)">
        <ControlledPlayground key={`${country}`} country={country as string} houseNumber={houseNumber as (typeof HOUSE_NUMBER)[number]} size={size as (typeof SIZES)[number]} isDisabled={disabled as boolean} isReadOnly={readOnly as boolean} />
      </div>
    ),
    playgroundCode: ({ country, houseNumber, size, disabled, readOnly }) =>
      `<AddressFields value={address} onChange={(value, { isValid }) => setAddress(value)}${houseNumber === "auto" ? "" : ` houseNumber="${houseNumber}"`}${size === "md" ? "" : ` size="${size}"`}${disabled ? " isDisabled" : ""}${readOnly ? " isReadOnly" : ""} />\n// const [address, setAddress] = useState<AddressValue>({ country: "${country}" });`,
  },
  [
    {
      name: "Follows the country",
      description:
        "The same component in four countries: NL splits house number and addition off the street, GB asks for a post town, the US adds a state list and ZIP code, JP a prefecture. Placeholders are real postcodes.",
      render: () => (
        <ExampleMatrix
          label="AddressFields by country"
          rows={["NL", "GB", "US", "JP"] as const}
          columns={["Form"] as const}
          renderCell={(row) => <div className="w-(--size-step-96)"><AddressFields value={{ country: row }} /></div>}
        />
      ),
      code: `<AddressFields value={{ country: "US" }} onChange={setAddress} />`,
    },
    {
      name: "Controlled value",
      description: "The form state holds plain fields (`street`, `houseNumber`, `postalCode` …); `onChange` also says whether the address is valid for its country. Switching country keeps what still applies.",
      render: () => <ControlledAddress initial={{ country: "NL", street: "Damrak", houseNumber: "1", city: "Amsterdam" }} />,
      code: `const [address, setAddress] = useState<AddressValue>({ country: "NL" });
<AddressFields value={address} preferredCountries={["NL", "BE", "DE"]}
  onChange={(value, { isValid }) => { setAddress(value); setValid(isValid); }} />`,
    },
    {
      name: "Errors",
      description: "Built-in errors appear after a field is left or the form is submitted; `errors` shows server messages at once.",
      render: () => (
        <div className="w-(--size-step-96)">
          <AddressFields value={{ country: "NL", street: "Damrak", houseNumber: "1", postalCode: "1012", city: "Amsterdam" }} errors={{ postalCode: "PostNL doesn't know this postcode.", houseNumber: "This house number doesn't exist on Damrak." }} />
        </div>
      ),
      code: `<AddressFields value={address} onChange={setAddress}
  errors={{ postalCode: serverErrors.postalCode }} />`,
    },
    {
      name: "Dutch labels",
      description: "Field labels and errors are Kit messages; `addressMessagesNl` is the Dutch catalog. Country names follow the locale.",
      render: () => (
        <KitProvider locale="nl-NL" messages={addressMessagesNl} motion={false}>
          <div className="w-(--size-step-96)">
            <AddressFields value={{ country: "BE" }} preferredCountries={["NL", "BE", "DE"]} />
          </div>
        </KitProvider>
      ),
      code: `<KitProvider locale="nl-NL" messages={{ ...addressMessagesNl, ...appMessages }}>
  <AddressFields value={address} onChange={setAddress} />
</KitProvider>`,
    },
  ],
);

function ControlledPlayground({ country, ...props }: { country: string } & Pick<Parameters<typeof AddressFields>[0], "houseNumber" | "size" | "isDisabled" | "isReadOnly">) {
  const [address, setAddress] = useState<AddressValue>({ country });
  return <AddressFields {...props} value={address} onChange={setAddress} />;
}
