import { defineExamples } from "../../lib/examples";
import { Prose } from "./prose";

export const { meta, examples } = defineExamples(
  {
    component: "Prose",
    samples: {
      Prose: `<Prose>Orders leave the same day.</Prose>`,
    },
    keyboard: ["Prose is read in document order; embedded links retain standard Tab and Enter behavior."],
    category: "data-display",
    status: "beta",
    description: "Typography for rendered rich text in documents and conversation replies.",
    whenToUse: ["An assistant answer, document body or release note has headings, lists and other HTML elements.", "Prose owns its vertical rhythm with a flex gap; headings and blocks use padding for extra space, so child elements need no margins."],
    whenNotToUse: ["Editable text uses the Kit editor (`@revido/kit/editor`).", "A single line of text needs no Prose."],
    tokens: ["foreground", "foreground-secondary", "primary-text", "background-sunken", "border-subtle", "radius-card"],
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
      render: () => <Prose><h1>Release notes</h1><p>Read the <a href="https://trailhead.example/guide">guide</a> before running <code>pnpm update</code>.</p><ul><li>Improved search</li><li>Faster reports</li></ul><blockquote>Changes are available to all teams.</blockquote></Prose>,
      code: `<Prose><h1>Release notes</h1><p>Read the <a href="https://trailhead.example/guide">guide</a> before running <code>pnpm update</code>.</p><ul><li>Improved search</li><li>Faster reports</li></ul><blockquote>Changes are available to all teams.</blockquote></Prose>`,
    },
    {
      name: "Conversation reply",
      description: "A final answer starts with a lead, then a heading, list and framed five-column module table in the conversation body.",
      render: () => <div className="max-w-(--conversation-width) ps-10"><Prose density="compact" lead><p>Nothing is currently flagged at risk.</p><p>Of the 10 projects, only one has a health status, so the absence of a risk flag should not be read as a clean bill of health. The module estimates and actual points show most of the delivery work remains ahead; confirm owners before sharing this update.</p><h3>Willow Mobile App · the only project in flight</h3><ul><li>27 features across 10 modules</li><li>The great majority are still unbuilt</li></ul><table><thead><tr><th>Module</th><th>Status</th><th>SP est.</th><th>Actual</th><th>Note</th></tr></thead><tbody><tr><td>Core (WIL-APP-M1)</td><td>In Progress</td><td>74–86</td><td>21</td><td>Authentication and access review</td></tr><tr><td>Reporting</td><td>Planned</td><td>34–40</td><td>0</td><td>Awaiting owner</td></tr></tbody></table><p>Signed in as <a href="mailto:admin@trailhead.example">admin@trailhead.example</a>.</p></Prose></div>,
      code: `<Prose density="compact"><h2>Delivery status</h2><p>The work is on track.</p><ul><li>Design approved</li><li>QA scheduled</li></ul><table><tbody><tr><th>Item</th><th>Owner</th></tr><tr><td>Review</td><td>Nora</td></tr></tbody></table></Prose>`,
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
    {
      name: "Wide six-column reply table",
      description: "A six-column table wraps cells inside the body frame; the page itself does not gain horizontal scroll.",
      render: () => <div className="max-w-(--conversation-width) ps-10"><Prose density="compact"><p>Six signals for the current module review:</p><table><thead><tr><th>Module</th><th>Status</th><th>Owner</th><th>Estimate</th><th>Actual</th><th>Next step</th></tr></thead><tbody><tr><td>Core Platform</td><td>In progress</td><td>Ana Silva</td><td>74–86</td><td>21</td><td>Review access</td></tr></tbody></table></Prose></div>,
      code: `<Prose density="compact" measure="full"><p>Six signals for the current module review:</p><table>{rows}</table></Prose>`,
    },
  ],
);
