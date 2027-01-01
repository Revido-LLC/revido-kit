"use client";

import { defineExamples } from "../../lib/examples";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../card/card";
import { Link } from "../link/link";
import { DescriptionList } from "./description-list";

const CONNECTION = [
  { term: "Organisation", details: "Revido Studio B.V." },
  { term: "Status", details: <Badge tone="success">Connected</Badge> },
  { term: "Connected by", details: "sam@trailhead.example" },
  { term: "Last synced", details: "24 Nov 2026, 09:12" },
] as const;

export const { meta, examples } = defineExamples(
  {
    component: "DescriptionList",
    samples: {
      DescriptionList: `<DescriptionList items={[{ term: "Status", details: "Paid" }, { term: "Due date", details: "12 October" }]} />`,
    },
    category: "data-display",
    status: "beta",
    description: "Read-only terms and details as a semantic definition list: one column in a narrow container, two from the container's md width. Long values wrap and empty details show a dash that screen readers announce as None.",
    whenToUse: [
      "Facts on a settings or summary card: connection status, account details, billing contacts.",
      "Short read-only pairs where the value may be a Badge, a Link or plain text.",
    ],
    whenNotToUse: [
      "Editable properties of a record — use PropertyGrid with PropertyField in a RecordDrawer.",
      "Headline numbers — use StatGroup or StatCard.",
      "Rows and columns of comparable records — use DataTable.",
    ],
    keyboard: ["A DescriptionList is not interactive. Tab reaches only the links and buttons you place in a value."],
    tokens: ["foreground", "foreground-tertiary", "text-body", "text-xs"],
    related: ["PropertyGrid", "StatGroup", "Card", "Badge"],
    preview: () => (
      <div className="w-(--size-step-64)">
        <DescriptionList items={CONNECTION.slice(0, 2)} />
      </div>
    ),
    controls: {
      empty: { type: "boolean", default: false, description: "Leave the last value empty" },
      long: { type: "boolean", default: false, description: "Use a value that cannot break at a space" },
    },
    playground: ({ empty, long }) => (
      <div className="w-full max-w-xl">
        <DescriptionList
          items={[
            { term: "Organisation", details: "Revido Studio B.V." },
            { term: "Tenant id", details: long ? "b6f1c2de-4a57-4d3f-9a0e-7c1e5b2f8a90-b6f1c2de-4a57-4d3f-9a0e-7c1e5b2f8a90" : "b6f1c2de" },
            { term: "Reference", details: empty ? null : "INT-PTL-374" },
          ]}
        />
      </div>
    ),
    playgroundCode: ({ empty, long }) => `<DescriptionList
  items={[
    { term: "Organisation", details: "Revido Studio B.V." },
    { term: "Tenant id", details: ${long ? '"b6f1c2de-4a57-4d3f-9a0e-7c1e5b2f8a90-b6f1c2de-4a57-4d3f-9a0e-7c1e5b2f8a90"' : '"b6f1c2de"'} },
    { term: "Reference", details: ${empty ? "null" : '"INT-PTL-374"'} },
  ]}
/>`,
  },
  [
    {
      name: "In a settings card",
      description: "Inside CardContent: the card owns the padding and the list adds none. Values can hold a Badge, a Link or a Button.",
      render: () => (
        <Card className="w-full max-w-xl">
          <CardHeader>
            <CardTitle>Tally</CardTitle>
            <CardDescription>The accounting organisation invoices are sent to.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <DescriptionList
              items={[
                ...CONNECTION,
                { term: "Dashboard", details: <Link href="https://go.tally.example" external>Open in Tally</Link> },
              ]}
            />
            <div className="flex gap-2"><Button variant="outline">Disconnect</Button></div>
          </CardContent>
        </Card>
      ),
      code: `<Card>
  <CardHeader>
    <CardTitle>Tally</CardTitle>
    <CardDescription>The accounting organisation invoices are sent to.</CardDescription>
  </CardHeader>
  <CardContent>
    <DescriptionList
      items={[
        { term: "Organisation", details: "Revido Studio B.V." },
        { term: "Status", details: <Badge tone="success">Connected</Badge> },
        { term: "Connected by", details: "sam@trailhead.example" },
        { term: "Last synced", details: "24 Nov 2026, 09:12" },
      ]}
    />
  </CardContent>
</Card>`,
    },
    {
      name: "Columns in a narrow container",
      description: "columns={2} gives two columns from a 20rem container (a half-width drawer column); columns={3} adds a third from 36rem.",
      render: () => (
        <div className="w-full max-w-sm">
          <DescriptionList columns={2} items={CONNECTION} />
        </div>
      ),
      code: `<DescriptionList columns={2} items={items} />`,
    },
    {
      name: "Term beside value",
      description: 'layout="inline" puts short terms in one column and lines the values up in the next.',
      render: () => (
        <div className="w-full max-w-md">
          <DescriptionList layout="inline" items={CONNECTION} />
        </div>
      ),
      code: `<DescriptionList layout="inline" items={items} />`,
    },
    {
      name: "Long and empty values",
      description: "A value that cannot break at a space wraps inside its column instead of widening the list. Missing values show a dash and are read as None.",
      render: () => (
        <div className="w-full max-w-md">
          <DescriptionList
            items={[
              { term: "Callback URL", details: "https://revido.example/api/integrations/tally/callback?state=b6f1c2de4a574d3f9a0e7c1e5b2f8a90b6f1c2de4a574d3f9a0e7c1e5b2f8a90" },
              { term: "Billing contact", details: null },
              { term: "Notes", details: "" },
              { term: "Open invoices", details: 0 },
            ]}
          />
        </div>
      ),
      code: `<DescriptionList
  items={[
    { term: "Callback URL", details: callbackUrl },
    { term: "Billing contact", details: null },
    { term: "Open invoices", details: 0 },
  ]}
/>`,
    },
  ],
);
