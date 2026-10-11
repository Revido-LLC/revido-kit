import { defineExamples } from "../../lib/examples";
import { meta as splitButtonMeta } from "../split-button/split-button.examples";
import { CopyPageMenu } from "./copy-page-menu";

const markdown = "# Revido Kit\n\nCopyPageMenu is the docs preset of SplitButton. Use SplitButton for other primary actions with options.";

export const { meta, examples } = defineExamples(
  {
    component: "CopyPageMenu",
    category: "actions",
    status: "beta",
    description: "A SplitButton preset for docs pages; for any other primary-action-plus-options use SplitButton.",
    whenToUse: ["Documentation headers with a Markdown version of the current page."],
    whenNotToUse: ["Other primary-action-plus-options controls — use SplitButton.", "Copying a single value — use a labelled Button."],
    keyboard: [
      "Tab — move between the copy button and menu trigger",
      "Enter / Space — copy or open the menu",
      "ArrowDown / Alt+ArrowDown on either part — open the menu",
      "ArrowDown / ArrowUp in the menu — move between items",
      "Escape — close the menu and restore focus",
    ],
    tokens: ["primary", "primary-hover", "primary-foreground", "foreground-tertiary", "popover", "ring", "radius-pill"],
    related: ["SplitButton", "Button", "Menu"],
    // The original hub entry also exposes the reusable control, so it isn't a label-only copy demo.
    controls: splitButtonMeta.controls,
    playground: splitButtonMeta.playground,
    playgroundCode: splitButtonMeta.playgroundCode,
  },
  [
    {
      name: "Documentation page",
      description: "A SplitButton preset for docs pages; for any other primary-action-plus-options use SplitButton. The preset copies Markdown, opens its source, or copies an agent instruction.",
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
