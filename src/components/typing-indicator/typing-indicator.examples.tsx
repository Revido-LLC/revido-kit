import { defineExamples } from "../../lib/examples";
import { TypingIndicator } from "./typing-indicator";

export const { meta, examples } = defineExamples(
  {
    component: "TypingIndicator",
    category: "feedback",
    status: "beta",
    description: "An assistant mark and three quiet dots before the first words of a reply.",
    whenToUse: ["Show that the assistant is preparing a reply before any message text appears."],
    whenNotToUse: ["Once the assistant reports what it is doing, use WorkSteps.", "For page loading, use Skeleton."],
    tokens: ["muted", "secondary", "foreground-tertiary", "radius-pill"],
    related: ["Message", "WorkSteps", "Spinner"],
    preview: () => <TypingIndicator />,
    controls: { label: { type: "text", default: "Assistant is responding" } },
    playground: ({ label }) => <TypingIndicator label={label} />,
  },
  [
    {
      name: "Waiting for a reply",
      description: "The default mark lines up with assistant messages in the transcript.",
      render: () => <TypingIndicator />,
      code: `<TypingIndicator />`,
    },
    {
      name: "Without the mark",
      description: "Omit the leading mark when the surrounding layout already identifies the assistant.",
      render: () => <TypingIndicator avatar={null} />,
      code: `<TypingIndicator avatar={null} />`,
    },
    {
      name: "Custom label",
      description: "Translate the status text for the UI locale.",
      render: () => <TypingIndicator label="Assistent antwoordt" />,
      code: `<TypingIndicator label="Assistent antwoordt" />`,
    },
  ],
);
