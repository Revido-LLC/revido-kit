"use client";

import { Truck } from "lucide-react";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Avatar } from "../avatar/avatar";
import { RadioCard, RadioCardGroup } from "./radio-card";

function Carriers() {
  const [value, setValue] = useState("dpd");
  return (
    <RadioCardGroup label="Carrier" value={value} onChange={setValue}>
      <RadioCard value="dpd" title="DPD Classic" description="Delivered in 1-2 days" leading={<Avatar name="DPD" shape="company" />} trailing="€6.20" />
      <RadioCard value="ups" title="UPS Standard" description="Delivered in 2-3 days" leading={<Avatar name="UPS" shape="company" />} trailing="€7.10" />
      <RadioCard value="pickup" title="Collect yourself" description="At the warehouse" leading={<Truck aria-hidden />} trailing="Free" />
    </RadioCardGroup>
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "RadioCard",
    category: "forms",
    status: "beta",
    description: "Radio options as cards with a leading logo, a title, a description and a trailing price.",
    whenToUse: ["Choosing one option that needs a logo, a description or a price: carrier, plan, delivery method."],
    whenNotToUse: ["Short text-only options — use RadioGroup.", "Many options — use Select."],
    subcomponents: ["RadioCardGroup"],
    keyboard: ["Arrow keys — move and select", "Tab — enter and leave the group"],
    tokens: ["primary", "primary-subtle", "border", "radius-card"],
    related: ["RadioGroup", "Select"],
    preview: () => <Carriers />,
    playground: () => <Carriers />,
  },
  [
    {
      name: "Carrier choice",
      description: "Each card has the carrier logo, a title, a line of description and the price; the selected card is tinted.",
      render: () => <Carriers />,
      code: `<RadioCardGroup label="Carrier" value={value} onChange={setValue}>
  <RadioCard value="dpd" title="DPD Classic" description="1-2 days" leading={<Logo />} trailing="€6.20" />
</RadioCardGroup>`,
    },
  ],
);
