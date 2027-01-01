"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion";

const VARIANTS = ["default", "bordered", "flush"] as const;
const DENSITIES = ["default", "compact"] as const;
const TYPES = ["single", "multiple"] as const;
const VARIANT_LABELS: Record<(typeof VARIANTS)[number], string> = { default: "Default", bordered: "Bordered", flush: "Flush" };

function SettingsAccordion({
  variant = "default",
  density = "default",
  type = "single",
  isCollapsible = true,
  defaultExpandedKeys = ["general"],
}: {
  variant?: (typeof VARIANTS)[number];
  density?: (typeof DENSITIES)[number];
  type?: (typeof TYPES)[number];
  isCollapsible?: boolean;
  defaultExpandedKeys?: string[];
}) {
  return (
    <Accordion variant={variant} density={density} type={type} isCollapsible={isCollapsible} defaultExpandedKeys={defaultExpandedKeys}>
      <AccordionItem id="general">
        <AccordionTrigger>General</AccordionTrigger>
        <AccordionContent>Workspace name, timezone and default language.</AccordionContent>
      </AccordionItem>
      <AccordionItem id="members">
        <AccordionTrigger>Members</AccordionTrigger>
        <AccordionContent>Invite teammates and manage their roles.</AccordionContent>
      </AccordionItem>
      <AccordionItem id="billing">
        <AccordionTrigger>Billing</AccordionTrigger>
        <AccordionContent>Plan, invoices and payment method.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

/** One tree that shows all of them. */
const ACCORDION_SAMPLE = `<Accordion variant="bordered">
  <AccordionItem id="delivery">
    <AccordionTrigger>Delivery</AccordionTrigger>
    <AccordionContent>Orders leave the same day.</AccordionContent>
  </AccordionItem>
  <AccordionItem id="returns">
    <AccordionTrigger>Returns</AccordionTrigger>
    <AccordionContent>Send items back within 30 days.</AccordionContent>
  </AccordionItem>
</Accordion>`;

export const { meta, examples } = defineExamples(
  {
    component: "Accordion",
    samples: {
      Accordion: ACCORDION_SAMPLE,
      AccordionItem: ACCORDION_SAMPLE,
      AccordionTrigger: ACCORDION_SAMPLE,
      AccordionContent: ACCORDION_SAMPLE,
    },
    category: "layout",
    status: "beta",
    description: "A stack of collapsible sections: one open at a time by default, or several with type=\"multiple\".",
    preview: () => (
      <Accordion variant="bordered" defaultExpandedKeys={["shipping"]}>
        <AccordionItem id="shipping">
          <AccordionTrigger>Shipping</AccordionTrigger>
          <AccordionContent>Delivered in 2–4 business days.</AccordionContent>
        </AccordionItem>
        <AccordionItem id="returns">
          <AccordionTrigger>Returns</AccordionTrigger>
          <AccordionContent>Free returns within 30 days.</AccordionContent>
        </AccordionItem>
      </Accordion>
    ),
    whenToUse: [
      "Secondary detail that can hide: settings groups, filters, FAQs, property sections.",
      "Several sections a reader may compare at once: pass type=\"multiple\".",
      "A framed standalone group: variant=\"bordered\"; inside padded content or another section: variant=\"flush\".",
      "Dense property rails: density=\"compact\".",
    ],
    whenNotToUse: [
      "Switching between views of the same object — use Tabs.",
      "One lone collapsible section with a count and header actions — use Disclosure.",
      "Content that must stay visible while reading the rest of the page.",
    ],
    keyboard: [
      "Tab / Shift+Tab — move between section triggers",
      "Enter / Space — expand or collapse the focused section",
      "Each trigger is its own tab stop; there are no arrow-key moves between sections",
    ],
    tokens: ["border-subtle", "background-raised", "foreground-secondary", "foreground", "ring", "radius-card", "radius-control", "size-step-4"],
    subcomponents: ["AccordionItem", "AccordionTrigger", "AccordionContent"],
    related: ["Disclosure", "Tabs", "Card"],
    controls: {
      variant: { type: "select", options: VARIANTS, default: "default" },
      density: { type: "select", options: DENSITIES, default: "default" },
      type: { type: "select", options: TYPES, default: "single" },
      isCollapsible: { type: "boolean", default: true },
    },
    playground: ({ variant, density, type, isCollapsible }) => (
      <div className="w-full max-w-(--size-step-96)">
        <SettingsAccordion
          variant={variant as (typeof VARIANTS)[number]}
          density={density as (typeof DENSITIES)[number]}
          type={type as (typeof TYPES)[number]}
          isCollapsible={isCollapsible}
        />
      </div>
    ),
  },
  [
    {
      name: "Variants",
      description: "Default separates items with hairlines, bordered adds a card frame, flush removes both for nested content.",
      render: () => (
        <div className="flex w-full max-w-(--size-step-96) flex-col gap-4">
          {VARIANTS.map((variant) => (
            <div key={variant} className="flex flex-col gap-2">
              <p className="text-xs font-medium text-foreground-tertiary">{VARIANT_LABELS[variant]}</p>
              <SettingsAccordion variant={variant} defaultExpandedKeys={["general"]} />
            </div>
          ))}
        </div>
      ),
      code: `<Accordion variant="bordered" defaultExpandedKeys={["general"]}>
  <AccordionItem id="general">
    <AccordionTrigger>General</AccordionTrigger>
    <AccordionContent>Workspace name, timezone and default language.</AccordionContent>
  </AccordionItem>
  <AccordionItem id="members">
    <AccordionTrigger>Members</AccordionTrigger>
    <AccordionContent>Invite teammates and manage their roles.</AccordionContent>
  </AccordionItem>
</Accordion>`,
    },
    {
      name: "Multiple sections open",
      description: "type=\"multiple\" lets every section toggle on its own, for comparing settings side by side.",
      render: () => (
        <div className="w-full max-w-(--size-step-96)">
          <SettingsAccordion type="multiple" defaultExpandedKeys={["general", "billing"]} />
        </div>
      ),
      code: `<Accordion type="multiple" defaultExpandedKeys={["general", "billing"]}>
  <AccordionItem id="general">
    <AccordionTrigger>General</AccordionTrigger>
    <AccordionContent>Workspace name, timezone and default language.</AccordionContent>
  </AccordionItem>
  <AccordionItem id="billing">
    <AccordionTrigger>Billing</AccordionTrigger>
    <AccordionContent>Plan, invoices and payment method.</AccordionContent>
  </AccordionItem>
</Accordion>`,
    },
    {
      name: "Keeps the last section open",
      description: "isCollapsible={false} ignores a press on the only open section, so the reader always sees one panel.",
      render: () => (
        <div className="w-full max-w-(--size-step-96)">
          <SettingsAccordion isCollapsible={false} defaultExpandedKeys={["members"]} />
        </div>
      ),
      code: `<Accordion isCollapsible={false} defaultExpandedKeys={["members"]}>
  <AccordionItem id="members">
    <AccordionTrigger>Members</AccordionTrigger>
    <AccordionContent>Invite teammates and manage their roles.</AccordionContent>
  </AccordionItem>
</Accordion>`,
    },
    {
      name: "Compact rail",
      description: "Compact density tightens rows and type for a property rail; pair it with flush inside padded panels.",
      render: () => (
        <div className="w-full max-w-(--size-step-96) rounded-card border border-border-subtle bg-background-raised p-3">
          <SettingsAccordion variant="flush" density="compact" type="multiple" defaultExpandedKeys={["general"]} />
        </div>
      ),
      code: `<Accordion variant="flush" density="compact" type="multiple" defaultExpandedKeys={["general"]}>
  <AccordionItem id="general">
    <AccordionTrigger>General</AccordionTrigger>
    <AccordionContent>Workspace name, timezone and default language.</AccordionContent>
  </AccordionItem>
</Accordion>`,
    },
    {
      name: "Controlled expansion",
      description: "Own the open set when another view (a summary, a saved layout) must reflect or change it.",
      render: () => {
        function Controlled() {
          const [keys, setKeys] = useState<Set<string>>(new Set(["general"]));
          return (
            <div className="flex w-full max-w-(--size-step-96) flex-col gap-2">
              <p className="text-xs text-foreground-tertiary">Open: {[...keys].join(", ") || "none"}</p>
              <Accordion type="multiple" expandedKeys={keys} onExpandedChange={(next) => setKeys(new Set([...next].map(String)))}>
                <AccordionItem id="general">
                  <AccordionTrigger>General</AccordionTrigger>
                  <AccordionContent>Workspace name, timezone and default language.</AccordionContent>
                </AccordionItem>
                <AccordionItem id="members">
                  <AccordionTrigger>Members</AccordionTrigger>
                  <AccordionContent>Invite teammates and manage their roles.</AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          );
        }
        return <Controlled />;
      },
      code: `const [keys, setKeys] = useState<Set<string>>(new Set(["general"]));

<Accordion type="multiple" expandedKeys={keys} onExpandedChange={setKeys}>
  <AccordionItem id="general">
    <AccordionTrigger>General</AccordionTrigger>
    <AccordionContent>Workspace name, timezone and default language.</AccordionContent>
  </AccordionItem>
</Accordion>`,
    },
  ],
);
