"use client";

import { FolderOpen, Inbox, Search } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { RecordSection } from "../record-drawer/record-section";
import { EmptyState } from "./empty-state";

export const { meta, examples } = defineExamples(
  {
    component: "EmptyState",
    keyboard: ["Tab focuses the optional action button; Enter or Space activates it. A disabled action stays focusable so its reason can be read."],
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
    preview: () => <EmptyState icon={FolderOpen} title="No projects" description={null} density="compact" actionLabel="New" onAction={() => {}}  />,
    controls: {
      density: { type: "select", options: ["default", "compact", "inline"], default: "default" },
      title: { type: "text", default: "No deals yet" },
      description: { type: "text", default: "Create a deal to start tracking your pipeline." },
    },
    playground: ({ density, title, description }) => (
      <EmptyState
        icon={Inbox}
        title={title}
        description={description}
        density={density as "default" | "compact" | "inline"}
        actionLabel="New deal"
        onAction={() => {}}
      />
    ),
  },
  [
    {
      name: "No projects yet",
      description: "Name an icon from the Kit set, then say what belongs here and how to start.",
      render: () => (
        <EmptyState
          icon="folder-open"
          title="No projects yet"
          description="Start a project to plan its features and tasks in one place."
        />
      ),
      code: `<EmptyState
  icon="folder-open"
  title="No projects yet"
  description="Start a project to plan its features and tasks in one place."
/>`,
    },
    {
      name: "Collapsed empty default",
      description: "RecordSection owns disclosure and chooses the compact body automatically; the empty state starts hidden.",
      render: () => <RecordSection title="Bugs" count={0} addAction={{ label: "Add bug", onPress: () => {} }}>{null}</RecordSection>,
      code: `<RecordSection title="Bugs" count={0} addAction={{ label: "Add bug", onPress: addBug }}>{null}</RecordSection>`,
    },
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
      name: "Your own action",
      description: "`action` takes the place of the built-in button. `headingLevel` puts the title one level under the heading above it; the default is 3.",
      render: () => (
        <EmptyState
          icon={FolderOpen}
          headingLevel={4}
          title="No projects"
          description="Start from scratch or bring your projects along."
          action={<div className="flex flex-wrap justify-center gap-2"><Button size="sm">New project</Button><Button size="sm" variant="outline">Import</Button></div>}
        />
      ),
      code: `<EmptyState
  icon={FolderOpen}
  headingLevel={2}
  title="No projects"
  description="Start from scratch or bring your projects along."
  action={<div className="flex flex-wrap justify-center gap-2"><Button size="sm">New project</Button><Button size="sm" variant="outline">Import</Button></div>}
/>`,
    },
    {
      name: "Record section with action",
      description: "Main section: centered icon tile, sentence-case title and secondary sm action with tight padding.",
      render: () => <EmptyState icon={Inbox} title="No attachments yet" density="compact" actionLabel="Add attachment" actionVariant="secondary" onAction={() => {}} />,
      code: `<EmptyState icon={Inbox} title="No attachments yet" density="compact" actionLabel="Add attachment" actionVariant="secondary" onAction={addAttachment} />`,
    },
    {
      name: "Expanded empty rail",
      description: "Rail section: one muted line without the icon tile or a duplicate add action.",
      render: () => (
        <EmptyState
          icon={Search}
          title="No matches"
          description="Try a different search or clear filters."
          density="inline"
        />
      ),
      code: `<EmptyState
  icon={Search}
  title="No matches"
  description="Try a different search or clear filters."
  density="inline"
/>`,
    },
  ],
);
