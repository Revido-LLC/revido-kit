import { defineExamples } from "../../lib/examples";
import { WorkSteps, type WorkStep } from "./work-steps";

const runningSteps: readonly WorkStep[] = [
  { label: "Read 10 projects", status: "done" },
  { label: "Check open invoices", status: "done" },
  { label: "Draft a reply", status: "running" },
];

const finishedSteps: readonly WorkStep[] = [
  { label: "Read 10 projects", status: "done" },
  { label: "Check open invoices", status: "done" },
  { label: "Draft a reply", status: "done" },
];

export const { meta, examples } = defineExamples(
  {
    component: "WorkSteps",
    category: "feedback",
    status: "beta",
    description: "Shows the steps an assistant takes during a reply and a compact summary when finished.",
    whenToUse: ["An assistant has short, meaningful steps to report while answering or after its reply."],
    whenNotToUse: ["A wait with nothing to report — use TypingIndicator.", "A multi-day record history — use Timeline."],
    keyboard: ["Enter / Space — expand or collapse the finished steps"],
    tokens: ["foreground-tertiary", "success", "warning", "border-subtle"],
    related: ["Message", "TypingIndicator", "Timeline", "Spinner"],
    preview: () => <WorkSteps state="finished" steps={finishedSteps} durationMs={6400} defaultOpen />,
    controls: {
      state: { type: "select", options: ["running", "finished"], default: "running" },
      defaultOpen: { type: "boolean", default: false },
    },
    playground: ({ state, defaultOpen }) => state === "finished"
      ? <WorkSteps state="finished" steps={finishedSteps} durationMs={6400} defaultOpen={defaultOpen} />
      : <WorkSteps state="running" steps={runningSteps} startedAt={Date.now() - 4000} />,
  },
  [
    {
      name: "Running",
      description: "The latest active step and elapsed time appear above the ordered list.",
      render: () => <WorkSteps state="running" steps={runningSteps} startedAt={Date.now() - 4000} />,
      code: `<WorkSteps state="running" steps={steps} startedAt={Date.now() - 4000} />`,
    },
    {
      name: "Finished",
      description: "A compact summary expands to the completed steps.",
      render: () => <WorkSteps state="finished" steps={finishedSteps} durationMs={6400} />,
      code: `<WorkSteps state="finished" steps={steps} durationMs={6400} />`,
    },
    {
      name: "Finished with a failed step",
      description: "The summary calls out steps that could not be completed.",
      render: () => <WorkSteps state="finished" steps={[...finishedSteps.slice(0, 2), { label: "Check invoices", status: "error" }]} durationMs={6400} defaultOpen />,
      code: `<WorkSteps state="finished" steps={steps} durationMs={6400} defaultOpen />`,
    },
    {
      name: "Thinking",
      description: "Before the first step, the status line shows a short waiting label.",
      render: () => <WorkSteps state="running" steps={[]} />,
      code: `<WorkSteps state="running" steps={[]} />`,
    },
  ],
);
