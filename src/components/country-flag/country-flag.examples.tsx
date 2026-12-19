"use client";

import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { CountryFlag } from "./country-flag";
import { COUNTRY_FLAG_SIZES, type CountryFlagSize } from "./country-flag-sizes";

const COUNTRIES = ["NL", "BE", "DE", "FR", "GB", "US", "CH", "NO"] as const;

export const { meta, examples } = defineExamples(
  {
    preview: () => <div className="flex items-center gap-2"><CountryFlag country="NL" size="md" /><CountryFlag country="GB" size="md" /><CountryFlag country="US" size="md" /></div>,
    component: "CountryFlag",
    category: "data-display",
    status: "beta",
    description: "A small SVG flag for an ISO 3166-1 alpha-2 country code. Decorative: the country name beside it is the label.",
    whenToUse: [
      "Next to a country name in a table, a card or a summary line.",
      "Anywhere a flag must show on Windows: emoji flags render there as two letters.",
    ],
    whenNotToUse: [
      "Picking a country: use CountrySelect, which shows the flag on every option and on the selected value.",
      "A language switcher: a flag is a country, not a language.",
    ],
    keyboard: ["The flag has no focus stop or keyboard action; it is hidden from assistive technology and the country name beside it is read."],
    tokens: ["border-subtle", "background-sunken", "radius-sm"],
    related: ["CountrySelect", "AddressFields", "PhoneField"],
    controls: {
      country: { type: "select", options: COUNTRIES, default: "NL" },
      size: { type: "select", options: COUNTRY_FLAG_SIZES, default: "sm" },
    },
    playground: ({ country, size }) => <CountryFlag country={country as string} size={size as CountryFlagSize} />,
    playgroundCode: ({ country, size }) => `<CountryFlag country="${country}" size="${size}" />`,
  },
  [
    {
      name: "Sizes",
      description: "16, 20 and 24 px wide; the height follows the 3:2 ratio.",
      render: () => (
        <ExampleMatrix label="CountryFlag sizes" rows={COUNTRY_FLAG_SIZES} columns={["Flag"] as const} renderCell={(size) => <CountryFlag country="NL" size={size} />} />
      ),
      code: `<CountryFlag country="NL" size="md" />`,
    },
    {
      name: "Beside a country name",
      description: "The flag is hidden from assistive technology; the visible name is the accessible label.",
      render: () => (
        <ul className="flex flex-col gap-2 text-body text-foreground">
          {COUNTRIES.map((country) => (
            <li key={country} className="flex items-center gap-2">
              <CountryFlag country={country} />
              <span>{new Intl.DisplayNames(["en"], { type: "region" }).of(country)}</span>
            </li>
          ))}
        </ul>
      ),
      code: `<span className="flex items-center gap-2"><CountryFlag country="GB" />United Kingdom</span>`,
    },
  ],
);
