import { FolderOpen, Inbox, Search } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { EmptyState } from "./empty-state";

export const { meta, examples } = defineExamples(
  {
    component: "EmptyState",
    category: "feedback",
    status: "stable",
    description: "Empty result: icon + one line + optional action for lists, boards and search.",
    whenToUse: [
      "A list, board, filter or search returned zero items.",
      "A first-run surface that needs a clear next step.",
    ],
    whenNotToUse: [
      "Loading — use Skeleton and the top progress bar.",
      "Errors — use an AlertDialog or an inline error, not an empty state.",
    ],
    tokens: ["muted", "foreground-tertiary", "radius-pill"],
    related: ["Skeleton", "Button", "Card"],
    controls: {
      density: { type: "select", options: ["default", "compact"], default: "default" },
      title: { type: "text", default: "No deals yet" },
      description: { type: "text", default: "Create a deal to start tracking your pipeline." },
    },
    playground: ({ density, title, description }) => (
      <EmptyState
        icon={Inbox}
        title={title}
        description={description}
        density={density as "default" | "compact"}
        actionLabel="New deal"
        onAction={() => {}}
      />
    ),
  },
  [
    {
      name: "With action",
      description: "Icon + title + one sentence + primary action.",
      render: () => (
        <EmptyState
          icon={FolderOpen}
          title="No projects"
          description="Start a project to organise modules, features and tasks."
          actionLabel="New project"
          onAction={() => {}}
        />
      ),
      code: `<EmptyState
  icon={FolderOpen}
  title="No projects"
  description="Start a project to organise modules, features and tasks."
  actionLabel="New project"
  onAction={createProject}
/>`,
    },
    {
      name: "Compact (no action)",
      description: "Denser padding for drawers and kanban columns.",
      render: () => (
        <EmptyState
          icon={Search}
          title="No matches"
          description="Try a different search or clear filters."
          density="compact"
        />
      ),
      code: `<EmptyState
  icon={Search}
  title="No matches"
  description="Try a different search or clear filters."
  density="compact"
/>`,
    },
  ],
);
