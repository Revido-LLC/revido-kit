"use client";

import { Bold, Italic, Underline } from "lucide-react";
import { Button } from "../button/button";
import { defineExamples } from "../../lib/examples";
import {
  ButtonGroup,
  BUTTON_GROUP_GAPS,
  BUTTON_GROUP_ORIENTATIONS,
  BUTTON_GROUP_SHAPES,
  BUTTON_GROUP_SIZES,
  BUTTON_GROUP_VARIANTS,
  type ButtonGroupGap,
  type ButtonGroupOrientation,
  type ButtonGroupShape,
  type ButtonGroupSize,
  type ButtonGroupVariant,
} from "./button-group";

export const { meta, examples } = defineExamples(
  {
    component: "ButtonGroup",
    keyboard: [
      "Tab moves through the group's buttons in order; each button keeps its own Enter and Space behaviour.",
      "The group itself adds no focus stop and no arrow-key navigation: that is SegmentedControl's job.",
    ],
    category: "actions",
    status: "beta",
    description: "Arranges related Buttons in one row or column, optionally attached into a single segmented control.",
    whenToUse: [
      "Two to five related actions that read as one unit (Cancel/Save, Previous/Next, formatting tools).",
      "Attached mode for a segmented-looking control built from real Buttons (each one keeps its own action and label).",
      "Passing a shared size, variant or shape down to the buttons through the group's style context.",
    ],
    whenNotToUse: [
      "One action: use a single Button.",
      "Exclusive selection with arrow-key navigation and one selected value: use SegmentedControl or Tabs.",
      "Unrelated actions spread across a page: place them with the page layout instead.",
    ],
    tokens: ["radius-button", "radius-control"],
    related: ["Button", "Toolbar", "SegmentedControl", "SplitButton"],
    preview: () => (
      <ButtonGroup isAttached>
        <Button variant="outline" size="sm">Cancel</Button>
        <Button size="sm">Save</Button>
      </ButtonGroup>
    ),
    controls: {
      orientation: { type: "select", options: BUTTON_GROUP_ORIENTATIONS, default: "horizontal" },
      attached: { type: "boolean", default: false, description: "Join the buttons and ignore the gap" },
      gap: { type: "select", options: BUTTON_GROUP_GAPS, default: "sm" },
      size: { type: "select", options: BUTTON_GROUP_SIZES, default: "md" },
      variant: { type: "select", options: BUTTON_GROUP_VARIANTS, default: "secondary" },
      shape: { type: "select", options: BUTTON_GROUP_SHAPES, default: "button" },
    },
    playground: ({ orientation, attached, gap, size, variant, shape }) => (
      <ButtonGroup
        aria-label="Playground actions"
        orientation={orientation as ButtonGroupOrientation}
        isAttached={attached}
        gap={gap as ButtonGroupGap}
        size={size as ButtonGroupSize}
        variant={variant as ButtonGroupVariant}
        shape={shape as ButtonGroupShape}
      >
        <Button variant={variant as ButtonGroupVariant} size={size as ButtonGroupSize} shape={shape as ButtonGroupShape}>Back</Button>
        <Button variant={variant as ButtonGroupVariant} size={size as ButtonGroupSize} shape={shape as ButtonGroupShape}>Next</Button>
      </ButtonGroup>
    ),
  },
  [
    {
      name: "Row",
      description: "The default: a horizontal group with a small gap between its actions.",
      render: () => (
        <ButtonGroup aria-label="Document actions">
          <Button variant="secondary">Cancel</Button>
          <Button>Save</Button>
        </ButtonGroup>
      ),
      code: `<ButtonGroup aria-label="Document actions">
  <Button variant="secondary">Cancel</Button>
  <Button>Save</Button>
</ButtonGroup>`,
    },
    {
      name: "Attached",
      description: "Interior corners square off and neighbouring borders collapse into one seam. Give the group a name; each button keeps its own label.",
      render: () => (
        <ButtonGroup aria-label="Text alignment" isAttached>
          <Button variant="outline">Start</Button>
          <Button variant="outline">Center</Button>
          <Button variant="outline">End</Button>
        </ButtonGroup>
      ),
      code: `<ButtonGroup aria-label="Text alignment" isAttached>
  <Button variant="outline">Start</Button>
  <Button variant="outline">Center</Button>
  <Button variant="outline">End</Button>
</ButtonGroup>`,
    },
    {
      name: "Vertical",
      description: "A column, attached here so the buttons read as one stacked control.",
      render: () => (
        <ButtonGroup aria-label="Record actions" orientation="vertical" isAttached>
          <Button variant="outline">Edit</Button>
          <Button variant="outline">Duplicate</Button>
          <Button variant="outline">Archive</Button>
        </ButtonGroup>
      ),
      code: `<ButtonGroup aria-label="Record actions" orientation="vertical" isAttached>
  <Button variant="outline">Edit</Button>
  <Button variant="outline">Duplicate</Button>
  <Button variant="outline">Archive</Button>
</ButtonGroup>`,
    },
    {
      name: "Gaps",
      description: "sm (4px, default) keeps tight actions together; md (8px) gives them more air. Attached mode ignores the gap.",
      render: () => (
        <div className="flex flex-col gap-4">
          <ButtonGroup aria-label="Tight actions" gap="sm">
            <Button variant="secondary" size="sm">Copy</Button>
            <Button variant="secondary" size="sm">Paste</Button>
          </ButtonGroup>
          <ButtonGroup aria-label="Loose actions" gap="md">
            <Button variant="secondary" size="sm">Copy</Button>
            <Button variant="secondary" size="sm">Paste</Button>
          </ButtonGroup>
        </div>
      ),
      code: `<ButtonGroup aria-label="Tight actions" gap="sm">…</ButtonGroup>
<ButtonGroup aria-label="Loose actions" gap="md">…</ButtonGroup>`,
    },
    {
      name: "Sizes",
      description: "The group can scope a size for the buttons inside it; read it with useButtonGroupStyle in your own wrapper.",
      render: () => (
        <div className="flex flex-col items-start gap-3">
          {(["xs", "sm", "md", "lg"] as const).map((size) => (
            <ButtonGroup key={size} aria-label={`${size} actions`} size={size}>
              <Button variant="outline" size={size}>Previous</Button>
              <Button variant="outline" size={size}>Next</Button>
            </ButtonGroup>
          ))}
        </div>
      ),
      code: `<ButtonGroup aria-label="Paging" size="sm">
  <Button variant="outline" size="sm">Previous</Button>
  <Button variant="outline" size="sm">Next</Button>
</ButtonGroup>`,
    },
    {
      name: "Icon toolbar",
      description: "Icon-only buttons still need a label each; the group names the set.",
      render: () => (
        <ButtonGroup aria-label="Text formatting" gap="sm">
          <Button variant="ghost" size="icon-sm" aria-label="Bold"><Bold aria-hidden /></Button>
          <Button variant="ghost" size="icon-sm" aria-label="Italic"><Italic aria-hidden /></Button>
          <Button variant="ghost" size="icon-sm" aria-label="Underline"><Underline aria-hidden /></Button>
        </ButtonGroup>
      ),
      code: `<ButtonGroup aria-label="Text formatting">
  <Button variant="ghost" size="icon-sm" aria-label="Bold"><Bold aria-hidden /></Button>
  <Button variant="ghost" size="icon-sm" aria-label="Italic"><Italic aria-hidden /></Button>
  <Button variant="ghost" size="icon-sm" aria-label="Underline"><Underline aria-hidden /></Button>
</ButtonGroup>`,
    },
  ],
);
