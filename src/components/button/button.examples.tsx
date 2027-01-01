"use client";

import { useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronDown, Download, ListFilter, MoreHorizontal, Plus, Share2, Sparkles, Trash2 } from "lucide-react";
import { ExampleMatrix } from "../../lib/example-matrix";
import { defineExamples } from "../../lib/examples";
import { Badge } from "../badge/badge";
import { Tooltip } from "../tooltip/tooltip";
import { Button } from "./button";
import { HoldToConfirmButton } from "./hold-to-confirm-button";

const VARIANTS = ["primary", "secondary", "outline", "primary-outline", "ghost", "quiet", "danger", "link"] as const;
const SIZES = ["xs", "sm", "md", "lg"] as const;
const SHAPES = ["button", "control", "pill"] as const;
const ICON_POSITIONS = ["none", "leading", "trailing", "only"] as const;
/** Text size → the square icon-only size of the same height. */
const ICON_SIZE = { xs: "icon-xs", sm: "icon-sm", md: "icon", lg: "icon-lg" } as const;
const ICON_SIZES = Object.values(ICON_SIZE);
const ACTION_LABELS = {
  primary: "Save", secondary: "Cancel", outline: "Export", "primary-outline": "Assign", ghost: "More",
  quiet: "Edit", danger: "Delete", link: "Learn more",
} as const;
const SIZE_LABELS = { xs: "XS · 24 px", sm: "SM · 28 px", md: "MD · 32 px", lg: "LG · 40 px" } as const;

function PressedToggleDemo() {
  const [open, setOpen] = useState(true);
  return (
    <ExampleMatrix label="Button pressed variants" rows={["ghost", "outline", "secondary"] as const} columns={["Panel"] as const}
      renderCell={(variant) => <Button variant={variant} aria-pressed={open} onPress={() => setOpen((v) => !v)}><Sparkles /> Assistant</Button>} />
  );
}

function PendingDemo() {
  const [pending, setPending] = useState(false);
  return (
    <Button
      variant="outline"
      pending={pending}
      onPress={() => {
        setPending(true);
        setTimeout(() => setPending(false), 1500);
      }}
    >
      {pending ? "Checking outcome…" : "Check outcome"}
    </Button>
  );
}

/** Live hold demo: each completed hold counts, and Reset clears the tally. */
function HoldToConfirmDemo() {
  const [confirmed, setConfirmed] = useState(0);
  const confirm = () => setConfirmed((count) => count + 1);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <HoldToConfirmButton variant="danger" onConfirm={confirm}>
        <Trash2 /> Hold to delete
      </HoldToConfirmButton>
      <HoldToConfirmButton holdDurationMs={2000} onConfirm={confirm}>
        Hold to publish (2s)
      </HoldToConfirmButton>
      <Badge tone="danger" role="status" aria-live="polite" className="tabular-nums">{confirmed} confirmed</Badge>
      <Button variant="ghost" size="sm" disabled={confirmed === 0} onPress={() => setConfirmed(0)}>
        Reset
      </Button>
    </div>
  );
}

type Variant = (typeof VARIANTS)[number];
type Size = (typeof SIZES)[number];

export const { meta, examples } = defineExamples(
  {
    component: "Button",
    category: "actions",
    status: "stable",
    description: "Action or styled navigation: bind onPress for actions, href for navigation, loading while a save blocks the screen, and pending for an action the person just started from the keyboard. Primary, quieter and soft-tint danger intents; corners follow the theme's radius.button, a pill in the Revido theme. On coarse pointers (@media (pointer: coarse)) every size, icon sizes included, gets an invisible hit area of at least 44×44px centred on the button, with no visual or layout change; buttons placed closer than 44px apart (dense toolbars) have overlapping hit areas, the later one in DOM order winning.",
    whenToUse: [
      "The main action of a view or dialog (one primary per area).",
      "Secondary actions next to a primary one (secondary, outline or ghost).",
      "The same main action repeated on every row or card, beside one filled primary (primary-outline).",
      "Navigation that should look like an action — pass `href`.",
      "A target that must be a real page load (an API route that sets a cookie and redirects, a download, a sign-out) — pass `href` with `reloadDocument`.",
    ],
    whenNotToUse: [
      "Inline navigation in text — use a link.",
      "Toggling a setting — use Switch or SegmentedControl. (A panel/surface open-close toggle is the exception: `aria-pressed`.)",
      "Destructive actions without confirmation — pair danger with a confirm dialog.",
    ],
    keyboard: ["Enter / Space — activate (or toggle, with aria-pressed)", "Tab — move focus (soft cobalt halo)"],
    tokens: ["primary", "primary-hover", "secondary", "background-hover", "destructive-subtle", "ring", "radius-button", "radius-control", "size-control"],
    related: ["Link", "Menu", "Dialog", "AlertDialog"],
    subcomponents: ["HoldToConfirmButton"],
    preview: () => (
      <div className="flex items-center gap-2">
        <Button size="xs">Save</Button>
        <Button size="xs" variant="secondary">Cancel</Button>
        <Button size="xs" variant="outline">Edit</Button>
        <Button size="xs" variant="ghost">More</Button>
      </div>
    ),
    controls: {
      variant: { type: "select", options: VARIANTS, default: "primary" },
      size: { type: "select", options: SIZES, default: "md" },
      shape: { type: "select", options: SHAPES, default: "button" },
      label: { type: "text", default: "Save changes" },
      icon: { type: "select", options: ICON_POSITIONS, default: "none", description: "Icon position (Plus)" },
      loading: { type: "boolean", default: false },
      pending: { type: "boolean", default: false, description: "In flight but still focusable (aria-busy + aria-disabled, no disabled attribute)" },
      disabled: { type: "boolean", default: false },
    },
    playground: ({ variant, size, shape, label, icon, loading, pending, disabled }) => {
      const iconOnly = icon === "only";
      return (
        <Button
          variant={variant as Variant}
          size={iconOnly ? ICON_SIZE[size as Size] : (size as Size)}
          shape={shape as (typeof SHAPES)[number]}
          aria-label={iconOnly ? label : undefined}
          loading={loading}
          pending={pending}
          disabled={disabled}
        >
          {icon === "leading" || iconOnly ? <Plus /> : null}
          {iconOnly ? null : label}
          {icon === "trailing" ? <Plus /> : null}
        </Button>
      );
    },
    playgroundCode: ({ variant, size, shape, label, icon, loading, pending, disabled }) => {
      const iconOnly = icon === "only";
      const attrs = [
        variant !== "primary" && `variant="${variant}"`,
        shape !== "button" && `shape="${shape}"`,
        iconOnly ? `size="${ICON_SIZE[size as Size]}"` : size !== "md" && `size="${size}"`,
        iconOnly && `aria-label=${JSON.stringify(label)}`,
        loading && "loading",
        pending && "pending",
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
      description: "Compare all eight variants across the four text-button sizes.",
      render: () => (
        <ExampleMatrix label="Button variants and sizes" rowHeading="Variant" rows={VARIANTS} columns={SIZES}
          rowLabel={(variant) => variant[0]!.toUpperCase() + variant.slice(1)} columnLabel={(size) => size.toUpperCase()}
          renderCell={(variant, size) => <Button variant={variant} size={size}>{ACTION_LABELS[variant]}</Button>} />
      ),
      code: `<Button size="xs">Save</Button>
<Button size="sm">Save</Button>
<Button>Save</Button>
<Button size="lg">Save</Button>
<Button variant="secondary">Cancel</Button>
<Button variant="outline">Export</Button>
<Button variant="primary-outline">Assign</Button>
<Button variant="ghost">More</Button>
<Button variant="quiet">Edit</Button>
<Button variant="danger">Delete</Button>
<Button variant="link">Learn more</Button>`,
    },
    {
      name: "Text over more lines",
      description: "`height=\"content\"` lets a button grow with its text, for a whole block that is one button. Without it a button is one line high, so a second line would be cut off.",
      render: () => (
        <Button variant="outline" height="content" className="w-full max-w-sm">
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-medium">Use this address</span>
            <span className="text-xs text-foreground-secondary">Keizersgracht 12, 1015 CN Amsterdam</span>
          </span>
        </Button>
      ),
      code: `<Button variant="outline" height="content">
  <span className="flex min-w-0 flex-col gap-0.5">
    <span className="font-medium">Use this address</span>
    <span className="text-xs text-foreground-secondary">Keizersgracht 12, 1015 CN Amsterdam</span>
  </span>
</Button>`,
    },
    {
      name: "Sizes",
      description: "Use MD by default and SM for toolbars and dense tables.",
      render: () => (
        <ExampleMatrix label="Button sizes" rowHeading="Action" rows={["Primary"] as const} columns={SIZES}
          columnLabel={(size) => SIZE_LABELS[size]} renderCell={(_, size) => <Button size={size}>Save</Button>} />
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
      description: "Square sizes matching each text size (24, 28, 32, and 40 px). Always pass aria-label and add a Tooltip.",
      render: () => (
        <ExampleMatrix label="Icon button variants and sizes" rows={["ghost", "outline", "secondary", "primary"] as const} columns={ICON_SIZES}
          renderCell={(variant, size) => <Button variant={variant} size={size} aria-label={`More (${variant}, ${size})`}><MoreHorizontal /></Button>} />
      ),
      code: `<Button variant="ghost" size="icon" aria-label="More actions"><MoreHorizontal /></Button>
<Button variant="outline" size="icon-sm" aria-label="Add"><Plus /></Button>`,
    },
    {
      name: "Hold to confirm",
      description:
        "HoldToConfirmButton fires onConfirm only after the press is held (mouse, touch, or Space/Enter); a fill shows progress and releasing early cancels. This demo counts each confirmation, shows the tally, and resets it. AlertDialog uses it for confirmMode=\"hold\".",
      render: () => <HoldToConfirmDemo />,
      code: `const [confirmed, setConfirmed] = useState(0);
<HoldToConfirmButton variant="danger" onConfirm={() => setConfirmed((count) => count + 1)}>
  <Trash2 /> Hold to delete
</HoldToConfirmButton>
<span role="status">{confirmed} confirmed</span>
<Button variant="ghost" size="sm" disabled={confirmed === 0} onPress={() => setConfirmed(0)}>Reset</Button>`,
    },
    {
      name: "Toggle (pressed)",
      description:
        "`aria-pressed` turns a Button into an on/off toggle: the pressed tint is built in. Use it for opening and closing a panel or surface from a fixed control (for example the assistant button in an app header).",
      render: () => <PressedToggleDemo />,
      code: `const [open, setOpen] = useState(false);
<Button variant="ghost" aria-pressed={open} onPress={() => setOpen(!open)}>
  <Sparkles /> Assistant
</Button>`,
    },
    {
      name: "States",
      description: "Compares the available states of Button. Use it for the main action of a view or dialog (one primary per area).",
      render: () => (
        <ExampleMatrix label="Button states" rows={["Loading", "Disabled", "Navigation"] as const} columns={["Action"] as const}
          renderCell={(state) => state === "Loading" ? <Button loading>Saving</Button> : state === "Disabled" ? <Button disabled>Disabled</Button> : <Button href="/design">As link</Button>} />
      ),
      code: `<Button loading>Saving</Button>
<Button disabled>Disabled</Button>
<Button href="/projects">Open projects</Button>`,
    },
    {
      name: "Full page navigation",
      description:
        "`reloadDocument` with `href` renders a plain `<a href>` that the Kit router never intercepts, so the browser makes the request: use it for an API route that sets a cookie and redirects to another site, a file download or a sign-out. Variants and sizes are unchanged; `loading` or `disabled` leave it without an href and out of the tab order. `target=\"_blank\"` adds `rel=\"noopener noreferrer\"` and a screen-reader note.",
      render: () => (
        <div className="flex flex-wrap items-center gap-2">
          <Button href="/design" reloadDocument>Connect Tally</Button>
          <Button variant="outline" href="/design" reloadDocument target="_blank">Open in a new tab <ArrowUpRight /></Button>
          <Button variant="outline" href="/design" reloadDocument disabled>Connect Tally</Button>
        </div>
      ),
      code: `<Button href="/api/tally/connect" reloadDocument>Connect Tally</Button>
<Button variant="outline" href="/exports/invoices.csv" reloadDocument download>Download CSV</Button>
<Button variant="outline" href="https://login.tally.example" reloadDocument target="_blank">Open Tally <ArrowUpRight /></Button>`,
    },
    {
      name: "Link button in a tooltip",
      description: "An icon-only link needs a name and a hint. Wrap any Button form in a `Tooltip`: `href`, `href` with `reloadDocument`, `asChild` around an `<a>`, or a plain `onPress` button. The tooltip's hover, focus and keyboard handlers, `tabIndex` and ref reach the rendered anchor, so it opens on hover and keyboard focus like any other trigger.",
      render: () => (
        <div className="flex items-center gap-2">
          <Tooltip content="Open PDF"><Button variant="quiet" size="icon-xs" href="/design" reloadDocument target="_blank" aria-label="Open PDF"><ArrowUpRight /></Button></Tooltip>
          <Tooltip content="Open the design page"><Button variant="quiet" size="icon-xs" href="/design" aria-label="Open the design page"><ArrowRight /></Button></Tooltip>
          <Tooltip content="Download"><Button variant="quiet" size="icon-xs" asChild aria-label="Download"><a href="/design" download><Download /></a></Button></Tooltip>
        </div>
      ),
      code: `<Tooltip content="Open PDF">
  <Button variant="quiet" size="icon-xs" href={pdfUrl} reloadDocument target="_blank" aria-label="Open PDF"><ArrowUpRight /></Button>
</Tooltip>`,
    },
    {
      name: "Disabled with a reason",
      description:
        "`disabled` with `disabledReason` keeps the button focusable (aria-disabled), ignores presses and explains why in a tooltip on hover and focus, so keyboard and screen reader users learn the reason. Without a reason it stays a native disabled button.",
      render: () => <Button disabled disabledReason="You can send another reminder in 5 hours.">Send reminder</Button>,
      code: `<Button disabled disabledReason="You can send another reminder in 5 hours.">
  Send reminder
</Button>`,
    },
    {
      name: "Pending without disabling",
      description:
        "`pending` marks an in-flight action while keeping the button focusable: `aria-busy` and `aria-disabled` are set, `disabled` is not, and click, Enter and Space are ignored. Focus stays on the button the person pressed, so a keyboard user does not lose their place. Replace the label while it is set. Use `loading` instead when the whole screen is blocked.",
      render: () => <PendingDemo />,
      code: `<Button pending={checking} onPress={check}>
  {checking ? "Checking outcome…" : "Check outcome"}
</Button>`,
    },

    {
      name: "Hold to delete",
      description: "Use HoldToConfirmButton when a single stray click could remove someone's work.",
      render: () => <HoldToConfirmButton variant="danger" onConfirm={() => {}}>Delete project</HoldToConfirmButton>,
      code: `<HoldToConfirmButton variant="danger">Delete project</HoldToConfirmButton>`,
    },
  ],
);
