import { defineExamples } from "../../lib/examples";
import { TypingIndicator } from "./typing-indicator";

export const { meta, examples } = defineExamples(
  {
    component: "TypingIndicator",
    keyboard: ["The typing indicator adds no focus stop or keyboard action; its status is announced politely."],
    category: "feedback",
    status: "beta",
    description: "An assistant mark and three quiet dots before the first words of a reply.",
    whenToUse: ["Show that the assistant is preparing a reply before any message text appears."],
    whenNotToUse: ["Once the assistant reports what it is doing, use WorkSteps.", "For page loading, use Skeleton."],
    tokens: ["muted", "primary-subtle", "primary-text", "duration-ambient", "foreground-tertiary", "radius-pill"],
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
    {
      name: "Assistant working and reduced motion",
      description: "The brand ring breathes while the assistant waits; the same ring is static when the visitor prefers reduced motion.",
      render: () => <div className="flex flex-col gap-4"><TypingIndicator busy label="The assistant is responding" /><div className="[&_[data-slot=message-mark-ring]]:animate-none"><TypingIndicator busy label="The assistant is responding, reduced motion" /></div></div>,
      code: `<TypingIndicator busy label="The assistant is responding" />`,
    },
    {
      name: "Inline reply in a comment",
      description: "A compact status keeps the assistant's mark, dots and visible words together at phone widths. Motion preferences still the mark and dots.",
      render: () => <TypingIndicator variant="inline" busy label="The assistant is replying…" />,
      code: `<TypingIndicator variant="inline" busy label="The assistant is replying…" />`,
    },
  ],
);
