"use client";

import { defineExamples } from "../../lib/examples";
import { KitProvider } from "../../providers/kit-provider";
import { Button } from "../button/button";

export const { meta, examples } = defineExamples({
  component: "KitProvider",
  category: "layout",
  status: "stable",
  description: "Root context for Kit messages, locale, navigation, icons and motion.",
  whenToUse: ["Wrap the application once before rendering Kit controls.", "Nest a provider to override locale or messages for a subtree."],
  whenNotToUse: ["Individual controls should consume the existing provider instead of creating another root."],
  keyboard: ["The provider adds no focus stop or shortcut; descendants keep their own keyboard behaviour."],
  related: ["Button", "OverlayHost"],
  preview: () => <KitProvider motion={false}><Button>Save</Button></KitProvider>,
}, [
  {
    name: "Application root",
    description: "Wraps a Kit action in the shared context; use this at the application root before rendering Kit components.",
    render: () => <KitProvider motion={false}><Button>Save</Button></KitProvider>,
    code: `<KitProvider><Button>Save</Button></KitProvider>`,
  },
]);
