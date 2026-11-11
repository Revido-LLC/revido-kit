import { defineExamples } from "../../lib/examples";
import { Prose } from "./prose";

export const { meta, examples } = defineExamples(
  {
    component: "Prose",
    category: "data-display",
    status: "beta",
    description: "Typography for rendered rich text in documents and conversation replies.",
    whenToUse: ["An assistant answer, document body or release note has headings, lists and other HTML elements."],
    whenNotToUse: ["Editable text uses the Kit editor (`@revido-llc/kit/editor`).", "A single line of text needs no Prose."],
    tokens: ["foreground", "foreground-secondary", "primary-text", "muted", "border", "radius-card"],
    related: ["Message", "InlineRichText", "Link"],
    preview: () => <Prose density="compact"><h2>Summary</h2><p>Three items need review.</p></Prose>,
    controls: {
      density: { type: "select", options: ["default", "compact"], default: "default" },
      measure: { type: "select", options: ["full", "readable"], default: "full" },
    },
    playground: ({ density, measure }) => <Prose density={density as "default" | "compact"} measure={measure as "full" | "readable"}><h2>Project update</h2><p>Review the next milestone.</p><ul><li>Confirm scope</li><li>Assign owners</li></ul></Prose>,
  },
  [
    {
      name: "Document",
      description: "Document scale for headings, links, inline code, lists and quotations.",
      render: () => <Prose><h1>Release notes</h1><p>Read the <a href="https://example.com/guide">guide</a> before running <code>pnpm update</code>.</p><ul><li>Improved search</li><li>Faster reports</li></ul><blockquote>Changes are available to all teams.</blockquote></Prose>,
      code: `<Prose><h1>Release notes</h1><p>Read the <a href="https://example.com/guide">guide</a> before running <code>pnpm update</code>.</p><ul><li>Improved search</li><li>Faster reports</li></ul><blockquote>Changes are available to all teams.</blockquote></Prose>`,
    },
    {
      name: "Conversation reply",
      description: "Compact headings keep a reply subordinate to the page title.",
      render: () => <Prose density="compact"><h2>Delivery status</h2><p>The work is on track.</p><ul><li>Design approved</li><li>QA scheduled</li></ul><table><thead><tr><th>Item</th><th>Owner</th></tr></thead><tbody><tr><td>Review</td><td>Ada</td></tr></tbody></table></Prose>,
      code: `<Prose density="compact"><h2>Delivery status</h2><p>The work is on track.</p><ul><li>Design approved</li><li>QA scheduled</li></ul><table><tbody><tr><th>Item</th><th>Owner</th></tr><tr><td>Review</td><td>Ada</td></tr></tbody></table></Prose>`,
    },
    {
      name: "Readable measure",
      description: "Limit long assistant paragraphs on wide pages while adjacent cards and tables can fill the message width.",
      render: () => <Prose density="compact" measure="readable"><h2>Review summary</h2><p>The delivery plan is ready for review. Confirm the milestones and owners before sharing the final update with the team.</p></Prose>,
      code: `<Prose density="compact" measure="readable"><h2>Review summary</h2><p>{summary}</p></Prose>`,
    },
    {
      name: "Already-sanitised HTML",
      description: "Use DOM HTML props only with content sanitised before it reaches Prose.",
      render: () => <Prose dangerouslySetInnerHTML={{ __html: "<h2>Imported note</h2><p>Approved content.</p>" }} />,
      code: `<Prose dangerouslySetInnerHTML={{ __html: sanitisedHtml }} />`,
    },
  ],
);
