"use client";

import { defineExamples } from "../../lib/examples";
import { Slot } from "../../lib/slot";
import { Button } from "../button/button";

export const { meta, examples } = defineExamples({
  component: "Slot",
  category: "layout",
  status: "stable",
  description: "Merges props into its single child for Kit asChild compositions.",
  whenToUse: ["Use when a Kit wrapper must pass its props to one existing child without adding another element."],
  whenNotToUse: ["Multiple siblings or ordinary layout containers need a real parent element."],
  keyboard: ["Slot adds no focus stop; the single child retains its own keyboard behaviour."],
  related: ["Button", "Link"],
  preview: () => <Slot><Button>Open</Button></Slot>,
}, [
  {
    name: "Single interactive child",
    description: "Merges wrapper props into one Button; use it for asChild composition while preserving the button's keyboard behavior.",
    render: () => <Slot><Button>Open</Button></Slot>,
    code: `<Slot><Button>Open</Button></Slot>`,
  },
]);
