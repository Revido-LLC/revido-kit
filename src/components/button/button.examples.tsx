import { ArrowRight, ArrowUpRight, ChevronDown, Download, ListFilter, MoreHorizontal, Plus, Share2, Trash2 } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Button } from "./button";

const VARIANTS = ["primary", "secondary", "outline", "ghost", "danger", "link"] as const;
const SIZES = ["xs", "sm", "md", "lg"] as const;
const ICON_POSITIONS = ["none", "leading", "trailing", "only"] as const;
/** Text size → the square icon-only size of the same height. */
const ICON_SIZE = { xs: "icon-xs", sm: "icon-sm", md: "icon", lg: "icon-lg" } as const;
const ICON_SIZES = Object.values(ICON_SIZE);

type Variant = (typeof VARIANTS)[number];
type Size = (typeof SIZES)[number];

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
      icon: { type: "select", options: ICON_POSITIONS, default: "none", description: "Icon position (Plus)" },
      loading: { type: "boolean", default: false },
      disabled: { type: "boolean", default: false },
    },
    playground: ({ variant, size, label, icon, loading, disabled }) => {
      const iconOnly = icon === "only";
      return (
        <Button
          variant={variant as Variant}
          size={iconOnly ? ICON_SIZE[size as Size] : (size as Size)}
          aria-label={iconOnly ? label : undefined}
          loading={loading}
          disabled={disabled}
        >
          {icon === "leading" || iconOnly ? <Plus /> : null}
          {iconOnly ? null : label}
          {icon === "trailing" ? <Plus /> : null}
        </Button>
      );
    },
    playgroundCode: ({ variant, size, label, icon, loading, disabled }) => {
      const iconOnly = icon === "only";
      const attrs = [
        variant !== "primary" && `variant="${variant}"`,
        iconOnly ? `size="${ICON_SIZE[size as Size]}"` : size !== "md" && `size="${size}"`,
        iconOnly && `aria-label=${JSON.stringify(label)}`,
        loading && "loading",
        disabled && "disabled",
      ].filter(Boolean);
      const open = ["Button", ...attrs].join(" ");
      const body = iconOnly
        ? "<Plus />"
        : icon === "leading"
          ? `<Plus /> ${label}`
          : icon === "trailing"
            ? `${label} <Plus />`
            : label;
      return `<${open}>${body}</Button>`;
    },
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
      name: "Leading icon",
      description: "Icon before the label for creation and file actions; 16px, stroke follows the text colour.",
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <Button>
            <Plus /> New task
          </Button>
          <Button variant="secondary">
            <ListFilter /> Filter
          </Button>
          <Button variant="outline">
            <Download /> Export
          </Button>
          <Button variant="ghost">
            <Share2 /> Share
          </Button>
          <Button variant="danger">
            <Trash2 /> Delete
          </Button>
        </div>
      ),
      code: `<Button><Plus /> New task</Button>
<Button variant="secondary"><ListFilter /> Filter</Button>
<Button variant="danger"><Trash2 /> Delete</Button>`,
    },
    {
      name: "Trailing icon",
      description: "After the label for menus (chevron), next steps (arrow) and external destinations.",
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary">
            Status <ChevronDown />
          </Button>
          <Button>
            Continue <ArrowRight />
          </Button>
          <Button variant="link">
            Open docs <ArrowUpRight />
          </Button>
        </div>
      ),
      code: `<Button variant="secondary">Status <ChevronDown /></Button>
<Button>Continue <ArrowRight /></Button>`,
    },
    {
      name: "Icon only",
      description: "Square sizes matching each text size (24/28/32/36). Always pass aria-label; add a Tooltip.",
      render: () => (
        <div className="grid gap-2">
          {(["ghost", "outline", "secondary", "primary"] as const).map((variant) => (
            <div key={variant} className="flex items-center gap-2">
              {ICON_SIZES.map((size) => (
                <Button key={size} variant={variant} size={size} aria-label={`More (${variant}, ${size})`}>
                  <MoreHorizontal />
                </Button>
              ))}
              <span className="ml-2 text-xs text-foreground-tertiary">{variant}</span>
            </div>
          ))}
        </div>
      ),
      code: `<Button variant="ghost" size="icon" aria-label="More actions"><MoreHorizontal /></Button>
<Button variant="outline" size="icon-sm" aria-label="Add"><Plus /></Button>`,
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
