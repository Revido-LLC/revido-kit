import { defineExamples } from "../../lib/examples";
import { CopyPageMenu } from "./copy-page-menu";

const markdown = "# Revido Kit\n\nBuild documentation actions with CopyPageMenu.";

export const { meta, examples } = defineExamples(
  {
    component: "CopyPageMenu",
    category: "actions",
    status: "beta",
    description: "Copy documentation as Markdown, view its source, or hand its link to an AI agent.",
    whenToUse: ["Documentation headers with a Markdown version of the current page."],
    whenNotToUse: ["Ordinary product actions — use Button and Menu.", "Copying a single value — use a labelled Button."],
    keyboard: [
      "Tab — move between the copy button and menu trigger",
      "Enter / Space — copy or open the menu",
      "ArrowDown / ArrowUp — open the menu and move between items",
      "Escape — close the menu and restore focus",
    ],
    tokens: ["primary", "primary-hover", "primary-foreground", "foreground-tertiary", "popover", "ring", "radius-pill"],
    related: ["Button", "Menu"],
    controls: { label: { type: "text", default: "Copy page" } },
    playground: ({ label }) => <CopyPageMenu label={label} markdownUrl="/design/docs/copy-page-menu.md" getMarkdown={async () => markdown} />,
    playgroundCode: ({ label }) => `<CopyPageMenu label=${JSON.stringify(label)} markdownUrl="/design/docs/copy-page-menu.md" />`,
  },
  [
    {
      name: "Documentation page",
      description: "The main action copies Markdown; the menu offers viewing and agent instructions.",
      render: () => <CopyPageMenu markdownUrl="/design/docs/copy-page-menu.md" getMarkdown={async () => markdown} />,
      code: `<CopyPageMenu markdownUrl="/design/docs/button.md" />`,
    },
    {
      name: "Custom content and instruction",
      description: "Provide Markdown already held by the page and customize what agents should do with the link.",
      render: () => (
        <CopyPageMenu
          label="Copy guide"
          markdownUrl="/design/docs/copy-page-menu.md"
          getMarkdown={async () => markdown}
          agentInstruction={(url) => `Read ${url} before building the documentation header.`}
        />
      ),
      code: `<CopyPageMenu
  label="Copy guide"
  markdownUrl="/docs/guide.md"
  getMarkdown={async () => markdown}
  agentInstruction={(url) => \`Read \${url} before building the documentation header.\`}
/>`,
    },
  ],
);
