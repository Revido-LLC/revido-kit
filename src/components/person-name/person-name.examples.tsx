"use client";

import { ExampleMatrix } from "../../lib/example-matrix";
import { defineExamples } from "../../lib/examples";
import { PERSON_NAME_SIZES, PersonName, type PersonNameSize } from "./person-name";

export const { meta, examples } = defineExamples(
  {
    component: "PersonName",
    samples: {
      PersonName: `<PersonName name="Alex" description="Designer" />`,
    },
    category: "data-display",
    status: "stable",
    description: "A person or company with their picture and name, and a second line for a role or email.",
    whenToUse: ["An assignee, author, owner or client in a table, list, card or record.", "Nobody yet: without a name it says \"Unassigned\"."],
    whenNotToUse: ["Choosing a person — use PropertySelect with personOption.", "Several people in one place — use AvatarGroup.", "Only the picture — use Avatar."],
    keyboard: ["Adds no focus stop. Put it in a Link or ListRowButton when it opens something."],
    tokens: ["foreground", "foreground-tertiary"],
    related: ["Avatar", "AvatarGroup", "PropertySelect"],
    preview: () => <PersonName name="Ada Lovelace" description="Engineering lead" />,
    controls: {
      name: { type: "text", default: "Ada Lovelace" },
      description: { type: "text", default: "" },
      size: { type: "select", options: PERSON_NAME_SIZES, default: "md" },
      shape: { type: "select", options: ["person", "company"], default: "person" },
    },
    playground: ({ name, description, size, shape }) => <PersonName name={name} description={description || undefined} size={size as PersonNameSize} shape={shape as "person" | "company"} />,
    playgroundCode: ({ description, size, shape }) => `<PersonName name={user.name} src={user.avatarUrl}${description ? " description={user.role}" : ""}${size === "md" ? "" : ` size="${size}"`}${shape === "person" ? "" : ` shape="${shape}"`} />`,
  },
  [
    {
      name: "Sizes",
      description: "The picture follows the text: one line, or two with a description.",
      render: () => (
        <ExampleMatrix
          label="PersonName sizes"
          rows={PERSON_NAME_SIZES}
          columns={["Name", "With a description", "Company"]}
          rowHeading="size"
          renderCell={(size, column) => column === "Company"
            ? <PersonName name="Acme Studio" shape="company" size={size} />
            : <PersonName name="Ada Lovelace" size={size} description={column === "Name" ? undefined : "ada@example.com"} />}
        />
      ),
      code: `<PersonName name={task.assignee?.name} src={task.assignee?.avatarUrl} />
<PersonName name={user.name} src={user.avatarUrl} description={user.email} size="lg" />
<PersonName name={client.name} src={client.logoUrl} shape="company" />`,
    },
    {
      name: "Nobody and long names",
      description: "No name reads \"Unassigned\", or your own words. A long name ends in \"…\" and shows whole in its title.",
      render: () => (
        <div className="flex w-(--size-step-60) flex-col gap-3">
          <PersonName name={null} />
          <PersonName name={null} fallback="No owner yet" />
          <PersonName name="Maximiliana Konstantinopolitanskaya-Featherstonehaugh" description="Senior delivery manager for the northern region" />
        </div>
      ),
      code: `<PersonName name={task.assignee?.name} />
<PersonName name={project.owner?.name} fallback="No owner yet" />`,
    },
  ],
);
