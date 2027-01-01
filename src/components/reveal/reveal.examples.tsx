import { defineExamples } from "../../lib/examples";
import { Reveal } from "./reveal";

export const { meta, examples } = defineExamples({
  component: "Reveal",
  samples: {
    Reveal: `<Reveal><Callout title="Your report is ready" /></Reveal>`,
  },
  keyboard: ["Reveal adds no focus stop; interactive children retain their own keyboard behavior."],
  category: "feedback",
  status: "stable",
  description: "CSS-only entrance for server-rendered content. Content becomes visible even when JavaScript does not run.",
  whenToUse: ["Introducing page content that should gently enter after first paint."],
  whenNotToUse: ["Hover affordances or content whose visibility depends on interaction."],
  tokens: ["duration-base", "ease-emphasized"],
  related: ["Skeleton"],
  preview: () => <Reveal as="p">Content stays available without hydration.</Reveal>,
}, [
  {
    name: "Direct utility",
    description: "Use the CSS class when no wrapper component is needed.",
    render: () => <p className="animate-enter">Ready to read</p>,
    code: '<p className="animate-enter">Ready to read</p>',
  },
  {
    name: "Staggered cards",
    description: "The stagger variable sets a small delay between CSS entrances.",
    render: () => <div className="animate-enter-stagger flex gap-2"><Reveal>First</Reveal><Reveal>Second</Reveal></div>,
    code: '<div className="animate-enter-stagger"><Reveal>First</Reveal><Reveal>Second</Reveal></div>',
  },
]);
