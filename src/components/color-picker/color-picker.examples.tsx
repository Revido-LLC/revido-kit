"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { ColorPicker } from "./color-picker";

const PRESETS = ["#4460E6", "#16A34A", "#7C3AED", "#EA580C"];

function ColorPickerDemo({ presets }: { presets?: string[] }) {
  const [value, setValue] = useState(PRESETS[0]!);
  return (
    <div className="flex items-center gap-3">
      <ColorPicker aria-label="Brand color" value={value} onChange={setValue} presets={presets} />
      <span className="text-body tabular-nums text-foreground-secondary">{value}</span>
    </div>
  );
}

function InlineColor({ isDisabled }: { isDisabled?: boolean }) {
  const [value, setValue] = useState(PRESETS[0]!);
  return <ColorPicker inline aria-label={isDisabled ? "Locked color" : "Accent color"} value={value} onChange={setValue} presets={PRESETS} isDisabled={isDisabled} />;
}

function BrandColor() {
  const [value, setValue] = useState("hsl(210, 50%, 50%)");
  return <ColorPicker aria-label="Client brand color" value={value} onChange={setValue} />;
}

export const { meta, examples } = defineExamples(
  {
    component: "ColorPicker",
    category: "forms",
    status: "beta",
    description: "A color swatch opening an accessible area, hue slider, hex field and optional preset colors, or the same controls in the page.",
    whenToUse: ["Choosing a brand color in a theme builder.", "Editing an arbitrary color with visual and exact hex controls."],
    whenNotToUse: ["Named categories — use Select.", "Displaying a status — use Badge or StatusIcon."],
    keyboard: ["Enter / Space — open the picker", "Tab — move between channels, hex and presets", "Arrow keys — adjust color channels or move between presets", "Enter / blur — commit the hex field", "Escape — close and return focus to the swatch"],
    tokens: ["background-raised", "input", "popover", "shadow-popover", "ring", "radius-control", "size-control"],
    related: ["Popover", "TextField", "Select"],
    preview: () => <ColorPickerDemo presets={PRESETS} />,
    controls: { presets: { type: "boolean", default: true } },
    playground: ({ presets }) => <ColorPickerDemo presets={presets ? PRESETS : undefined} />,
  },
  [
    {
      name: "Custom color",
      description: "Pick visually or enter an exact hex value; the controlled value is always a hex string.",
      render: () => <ColorPickerDemo />,
      code: `<ColorPicker aria-label="Brand color" value={color} onChange={setColor} />`,
    },
    {
      name: "With presets",
      description: "Keep a short palette available alongside arbitrary color selection.",
      render: () => <ColorPickerDemo presets={PRESETS} />,
      code: `<ColorPicker aria-label="Brand color" value={color} onChange={setColor} presets={brandColors} />`,
    },
    {
      name: "In the page",
      description: "`inline` shows the controls without a button and a popover, for a settings panel that is about the color.",
      render: () => <div className="grid max-w-xl gap-6 sm:grid-cols-2"><InlineColor /><InlineColor isDisabled /></div>,
      code: `<ColorPicker inline aria-label="Accent color" value={color} onChange={setColor} presets={brandColors} />`,
    },
    {
      name: "Client brand color",
      description: "Save the value from onChange; the swatch and the hex field both follow it.",
      render: () => <BrandColor />,
      code: `<ColorPicker aria-label="Client brand color" value="hsl(210, 50%, 50%)" onChange={setColor} />`,
    },
  ],
);
