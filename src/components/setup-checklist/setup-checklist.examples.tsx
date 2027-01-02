"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { SetupChecklist, type SetupChecklistStep } from "./setup-checklist";

const BILLING_STEPS: SetupChecklistStep[] = [
  {
    id: "bank",
    title: "Connect bank feed",
    description: "Import daily settlement payouts automatically.",
    done: true,
    actionLabel: "Manage",
    href: "#bank",
  },
  {
    id: "clients",
    title: "Link client accounts",
    description: "Map active workspaces to invoicing contacts.",
    done: false,
    actionLabel: "Review clients",
    href: "#clients",
    pendingLabel: "Still to link",
    pending: [
      { id: "willow", name: "Willow Clinic", href: "#willow" },
      { id: "northwind", name: "Northwind", href: "#northwind" },
      { id: "solstice", name: "Solstice", href: "#solstice" },
      { id: "harbor", name: "Harbor Labs", href: "#harbor" },
    ],
  },
  {
    id: "schedule",
    title: "Schedule monthly run",
    description: "Choose the day invoices are drafted and sent.",
    done: false,
    actionLabel: "Configure",
    href: "#schedule",
  },
];

function InteractiveChecklist() {
  const [doneIds, setDoneIds] = useState<string[]>(["bank"]);
  const steps: SetupChecklistStep[] = BILLING_STEPS.map((step) => ({
    ...step,
    done: doneIds.includes(step.id),
    href: undefined,
    onAction: () => setDoneIds((prev) => (prev.includes(step.id) ? prev : [...prev, step.id])),
  }));

  return (
    <SetupChecklist
      title="Billing setup"
      description="Complete these steps to activate automated invoicing."
      steps={steps}
      className="w-full max-w-2xl"
    />
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "SetupChecklist",
    category: "feedback",
    status: "beta",
    description:
      "Collapsible onboarding or setup checklist card with progress summary, next-step primary action, and linked pending-item chips.",
    whenToUse: [
      "Module or workspace onboarding where users complete a short ordered sequence of setup tasks.",
      "Operational readiness cards that surface specific unlinked records as clickable chips under an incomplete step.",
    ],
    whenNotToUse: [
      "Inline warning banners with requirement checks inside a drawer — use Callout with Checklist.",
      "Editable user-owned task lists — use Checkbox or WorkItemList.",
    ],
    keyboard: [
      "Tab — move between the collapse chevron, pending item links, and step action buttons",
      "Enter / Space — collapse or expand the checklist, or trigger a step action",
    ],
    tokens: [
      "card",
      "border",
      "border-subtle",
      "foreground",
      "foreground-secondary",
      "foreground-tertiary",
      "success",
      "primary",
    ],
    related: ["CollapsibleCard", "Checklist", "ChecklistProgress", "Callout"],
    preview: () => (
      <SetupChecklist
        title="Billing setup"
        description="Finish before the next cycle."
        steps={BILLING_STEPS.slice(0, 2)}
        maxPending={2}
        className="w-full"
      />
    ),
    controls: {
      title: { type: "text", default: "Billing setup" },
      maxPending: { type: "number", default: 3, min: 1, max: 5, step: 1 },
      doneLabel: { type: "text", default: "Done" },
    },
    playground: ({ title, maxPending, doneLabel }) => (
      <SetupChecklist
        title={title}
        description="Complete these steps before issuing invoices."
        steps={BILLING_STEPS}
        maxPending={Number(maxPending)}
        doneLabel={doneLabel}
        className="w-full max-w-2xl"
      />
    ),
  },
  [
    {
      name: "Onboarding checklist with pending chips",
      description:
        "Shows completed steps with a Done badge, promotes the first incomplete step to primary, and caps pending chips with an overflow count.",
      render: () => (
        <SetupChecklist
          title="Billing setup"
          description="Complete these steps to activate automated invoicing."
          steps={BILLING_STEPS}
          className="w-full max-w-2xl"
        />
      ),
      code: `<SetupChecklist
  title="Billing setup"
  description="Complete these steps to activate automated invoicing."
  steps={[
    { id: "bank", title: "Connect bank feed", done: true },
    {
      id: "clients",
      title: "Link client accounts",
      description: "Map active workspaces to invoicing contacts.",
      done: false,
      actionLabel: "Review clients",
      href: "/clients",
      pendingLabel: "Still to link",
      pending: [
        { id: "willow", name: "Willow Clinic", href: "/clients/willow" },
        { id: "northwind", name: "Northwind", href: "/clients/northwind" },
        { id: "solstice", name: "Solstice", href: "/clients/solstice" },
        { id: "harbor", name: "Harbor Labs", href: "/clients/harbor" },
      ],
    },
    { id: "schedule", title: "Schedule monthly run", done: false, actionLabel: "Configure", href: "/billing/schedule" },
  ]}
/>`,
    },
    {
      name: "Interactive completion",
      description: "Updates step completion via onAction and advances primary emphasis to the next incomplete step.",
      render: () => <InteractiveChecklist />,
      code: `<SetupChecklist
  title="Billing setup"
  steps={steps}
/>`,
    },
    {
      name: "Collapsed by default",
      description: "Starts collapsed while keeping ChecklistProgress visible in the card header.",
      render: () => (
        <SetupChecklist
          title="Workspace readiness"
          description="All core integrations configured."
          defaultExpanded={false}
          steps={[
            { id: "sso", title: "Enable SSO", done: true },
            { id: "domain", title: "Verify sending domain", done: true },
          ]}
          className="w-full max-w-2xl"
        />
      ),
      code: `<SetupChecklist
  title="Workspace readiness"
  description="All core integrations configured."
  defaultExpanded={false}
  steps={[
    { id: "sso", title: "Enable SSO", done: true },
    { id: "domain", title: "Verify sending domain", done: true },
  ]}
/>`,
    },
  ],
);
