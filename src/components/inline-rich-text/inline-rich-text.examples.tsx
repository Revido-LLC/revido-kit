import { defineExamples } from "../../lib/examples";
import { createDataTableColumnHelper, DataTable } from "../data-table/data-table";
import { InlineRichText } from "./inline-rich-text";

type Task = { id: string; project: string; status: string };
const tasks: Task[] = [
  { id: "d-1", project: "[D-1](https://x.test/dash/deals/D-1)", status: "**on_track**" },
  { id: "d-2", project: "[D-2](https://x.test/dash/deals/D-2)", status: "Review next week" },
];
const MILESTONE = "Milestone [M-12](https://x.test/milestones/M-12) is **on track** for Friday's release.";
const helper = createDataTableColumnHelper<Task>();
const columns = helper.columns([
  helper.accessor("project", { header: "Project", cell: (info) => <InlineRichText>{String(info.getValue() ?? "")}</InlineRichText> }),
  helper.accessor("status", { header: "Status", cell: (info) => <InlineRichText>{String(info.getValue() ?? "")}</InlineRichText> }),
]);

export const { meta, examples } = defineExamples(
  {
    component: "InlineRichText",
    category: "data-display",
    status: "beta",
    description: "Render links and bold in one short string while keeping other syntax literal.",
    whenToUse: ["A table cell, field value or list row contains user- or model-written links and bold."],
    whenNotToUse: ["Multi-paragraph or rendered Markdown uses Prose.", "A known URL uses Link."],
    keyboard: ["Tab — focus each link", "Enter — follow the focused link"],
    tokens: ["primary-text", "foreground-secondary"],
    related: ["Link", "Prose", "DataTable"],
    preview: () => <InlineRichText>{MILESTONE}</InlineRichText>,
    controls: {
      text: { type: "text", default: MILESTONE },
      linkVariant: { type: "select", options: ["default", "subtle"], default: "default" },
    },
    playground: ({ text, linkVariant }) => <InlineRichText linkVariant={linkVariant as "default" | "subtle"}>{text}</InlineRichText>,
  },
  [
    {
      name: "Link and bold",
      description: "Short record links stay together and bold adds emphasis without collapsing the words around them.",
      render: () => <InlineRichText>{"Milestone [M-9002](https://x.test/milestones/M-9002) is **on track** for Friday's release."}</InlineRichText>,
      code: `<InlineRichText>{"Milestone [M-9002](https://x.test/milestones/M-9002) is **on track** for Friday's release."}</InlineRichText>`,
    },
    {
      name: "Unsupported markup stays text",
      description: "Unsupported Markdown and HTML-like text remain ordinary text.",
      render: () => <InlineRichText>{"~25–28% complete · 1. Core · <b>html</b>"}</InlineRichText>,
      code: `<InlineRichText>{"~25–28% complete · 1. Core · <b>html</b>"}</InlineRichText>`,
    },
    {
      name: "In-app links",
      description: "Resolve a URL to a local path for Kit router navigation.",
      render: () => <InlineRichText resolveHref={(url) => { const target = new URL(url); return target.origin === "https://x.test" ? `${target.pathname}${target.search}${target.hash}` : undefined; }}>[D-1](https://x.test/dash/deals/D-1)</InlineRichText>,
      code: `// Map only your own origin; a model or a user wrote this text.
<InlineRichText resolveHref={(url) => { const target = new URL(url); return target.origin === APP_ORIGIN ? target.pathname + target.search + target.hash : undefined; }}>{"[D-1](https://x.test/dash/deals/D-1)"}</InlineRichText>`,
    },
    {
      name: "In a table cell",
      description: "A column cell renderer can turn written values into safe React nodes.",
      render: () => <DataTable aria-label="Project health" data={tasks} columns={columns} hidePagination />,
      code: `type Task = { id: string; project: string; status: string };
const tasks: Task[] = [
  { id: "d-1", project: "[D-1](https://x.test/dash/deals/D-1)", status: "**on_track**" },
  { id: "d-2", project: "[D-2](https://x.test/dash/deals/D-2)", status: "Review next week" },
];
const helper = createDataTableColumnHelper<Task>();
const columns = helper.columns([
  helper.accessor("project", { header: "Project", cell: (info) => <InlineRichText>{String(info.getValue() ?? "")}</InlineRichText> }),
  helper.accessor("status", { header: "Status", cell: (info) => <InlineRichText>{String(info.getValue() ?? "")}</InlineRichText> }),
]);
<DataTable aria-label="Project health" data={tasks} columns={columns} />`,
    },
  ],
);
