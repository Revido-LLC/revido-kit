import { defineExamples } from "../../lib/examples";
import { Input } from "../input/input";
import { Label } from "./label";

export const { meta, examples } = defineExamples(
  {
    component: "Label",
    category: "forms",
    status: "stable",
    description: "Field label: 12px medium text, wired automatically inside React Aria fields.",
    whenToUse: [
      "Naming a form control — every input needs a visible label or an aria-label.",
      "Inside TextField/Select etc. (wired automatically), or with `htmlFor` next to a bare Input.",
    ],
    whenNotToUse: ["Section titles or headings — use heading text styles.", "Helper text — use the field description."],
    tokens: ["foreground-secondary"],
    related: ["TextField", "Input"],
    controls: { text: { type: "text", default: "Email" } },
    playground: ({ text }) => <Label>{text}</Label>,
  },
  [
    {
      name: "With an input",
      description: "Bare Input + Label pair, linked with `htmlFor`/`id`.",
      render: () => (
        <div className="flex w-64 flex-col gap-1.5">
          <Label htmlFor="example-email">Email</Label>
          <Input id="example-email" type="email" placeholder="name@company.com" />
        </div>
      ),
      code: `<Label htmlFor="email">Email</Label>
<Input id="email" type="email" />`,
    },
  ],
);
