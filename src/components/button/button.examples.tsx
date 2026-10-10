import { Plus, Trash2 } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Button } from "./button";

const VARIANTS = ["primary", "secondary", "outline", "ghost", "danger", "link"] as const;
const SIZES = ["xs", "sm", "md", "lg"] as const;

export const { meta, examples } = defineExamples(
  {
    component: "Button",
    category: "actions",
    status: "stable",
    description: "Triggers an action. Pill-shaped; cobalt primary, soft-tint danger.",
    whenToUse: [
      "The main action of a view or dialog (one primary per area).",
      "Secondary actions next to a primary one (secondary, outline or ghost).",
      "Navigation that should look like an action — pass `href`.",
    ],
    whenNotToUse: [
      "Inline navigation in text — use a link.",
      "Toggling a setting — use Switch or a segmented Tabs.",
      "Destructive actions without confirmation — pair danger with a confirm dialog.",
    ],
    keyboard: ["Enter / Space — activate", "Tab — move focus (soft cobalt halo)"],
    tokens: ["primary", "primary-hover", "secondary", "background-hover", "destructive-subtle", "ring", "radius-pill", "size-control"],
    related: ["Link", "Menu", "Dialog"],
    controls: {
      variant: { type: "select", options: VARIANTS, default: "primary" },
      size: { type: "select", options: SIZES, default: "md" },
      label: { type: "text", default: "Save changes" },
      loading: { type: "boolean", default: false },
      disabled: { type: "boolean", default: false },
    },
    playground: ({ variant, size, label, loading, disabled }) => (
      <Button
        variant={variant as (typeof VARIANTS)[number]}
        size={size as (typeof SIZES)[number]}
        loading={loading}
        disabled={disabled}
      >
        {label}
      </Button>
    ),
  },
  [
    {
      name: "Variants",
      description: "One primary per area; danger is a soft tint, never a filled red.",
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          {VARIANTS.map((variant) => (
            <Button key={variant} variant={variant}>
              {variant[0]!.toUpperCase() + variant.slice(1)}
            </Button>
          ))}
        </div>
      ),
      code: `<Button>Save</Button>
<Button variant="secondary">Cancel</Button>
<Button variant="outline">Export</Button>
<Button variant="ghost">More</Button>
<Button variant="danger">Delete</Button>
<Button variant="link">Learn more</Button>`,
    },
    {
      name: "Sizes",
      description: "md (32px) is the default; sm (28px) for toolbars and dense tables.",
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          {SIZES.map((size) => (
            <Button key={size} size={size}>
              Size {size}
            </Button>
          ))}
        </div>
      ),
      code: `<Button size="sm">Filter</Button>
<Button>Save</Button>
<Button size="lg">Create project</Button>`,
    },
    {
      name: "With icon",
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <Button>
            <Plus /> New task
          </Button>
          <Button variant="danger">
            <Trash2 /> Delete
          </Button>
          <Button variant="ghost" size="icon" aria-label="Add">
            <Plus />
          </Button>
        </div>
      ),
      code: `<Button><Plus /> New task</Button>
<Button variant="ghost" size="icon" aria-label="Add"><Plus /></Button>`,
    },
    {
      name: "States",
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <Button loading>Saving</Button>
          <Button disabled>Disabled</Button>
          <Button href="/design">As link</Button>
        </div>
      ),
      code: `<Button loading>Saving</Button>
<Button disabled>Disabled</Button>
<Button href="/projects">Open projects</Button>`,
    },
  ],
);
