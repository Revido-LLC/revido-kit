import { Bell, Inbox, Settings, Sparkles } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { Icon, ICON_SIZES, ICON_TONES, type IconSize, type IconTone } from "./icon";
import { IconTile, type IconTileShape, type IconTileSize, type IconTileVariant } from "./icon-tile";

const TILE_SIZES = ["sm", "md", "lg"] as const;
const SHAPES = ["square", "circle"] as const;
const VARIANTS = ["soft", "outline", "solid"] as const;

export const { meta, examples } = defineExamples(
  {
    component: "Icon",
    subcomponents: ["IconTile"],
    category: "data-display",
    status: "beta",
    description: "Optically sized Lucide glyphs and tinted tiles with semantic tones and accessible labels.",
    whenToUse: [
      "Icon beside text, in a labelled action, or as a standalone labelled image.",
      "IconTile for empty states, settings rows, notifications and entity markers.",
    ],
    whenNotToUse: [
      "Actions without a Button — these display primitives have no keyboard interaction.",
      "Colour alone to communicate status — keep a visible text label.",
    ],
    tokens: ["foreground", "foreground-secondary", "foreground-tertiary", "primary-text", "primary-subtle", "primary-foreground", "background-sunken", "success", "warning", "destructive", "info", "radius-control", "radius-card", "radius-pill"],
    related: ["Button", "EmptyState", "StatusIcon"],
    controls: {
      kind: { type: "select", options: ["plain", "tile"], default: "plain" },
      size: { type: "select", options: ICON_SIZES, default: "md" },
      tone: { type: "select", options: ICON_TONES, default: "default" },
      tileSize: { type: "select", options: TILE_SIZES, default: "md" },
      shape: { type: "select", options: SHAPES, default: "square" },
      variant: { type: "select", options: VARIANTS, default: "soft" },
      label: { type: "text", default: "", description: "Omit beside visible text; set for a standalone image." },
    },
    playground: ({ kind, size, tone, tileSize, shape, variant, label }) => kind === "tile" ? (
      <IconTile as={Inbox} size={tileSize as IconTileSize} iconSize={size as IconSize} tone={tone as IconTone} shape={shape as IconTileShape} variant={variant as IconTileVariant} label={label} />
    ) : <Icon as={Inbox} size={size as IconSize} tone={tone as IconTone} label={label} />,
    playgroundCode: ({ kind, size, tone, tileSize, shape, variant, label }) => {
      const name = kind === "tile" ? "IconTile" : "Icon";
      const props = kind === "tile"
        ? `size="${tileSize}" iconSize="${size}" tone="${tone}" shape="${shape}" variant="${variant}"`
        : `size="${size}" tone="${tone}"`;
      return `import { ${name} } from "@revido-llc/kit";\nimport { Inbox } from "lucide-react";\n\n<${name} as={Inbox} ${props}${label ? ` label=${JSON.stringify(label)}` : ""} />`;
    },
  },
  [
    {
      name: "Sizes × tones",
      description: "12 / 14 / 16 / 20 / 24px glyphs use non-scaling 1.25 / 1.5 / 1.75px strokes.",
      render: () => (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-4 text-xs text-foreground-tertiary">
            <span className="w-8">Size</span>
            {ICON_TONES.map((tone) => <span key={tone} className="w-16">{tone}</span>)}
          </div>
          {ICON_SIZES.map((size) => (
            <div key={size} className="flex flex-wrap items-center gap-4">
              <span className="w-8 text-xs text-foreground-tertiary">{size}</span>
              {ICON_TONES.map((tone) => <span key={tone} className="flex w-16 items-center"><Icon as={Inbox} size={size} tone={tone} label={`${size} ${tone}`} /></span>)}
            </div>
          ))}
        </div>
      ),
      code: `<Icon as={Inbox} />\n<Icon as={Sparkles} size="xl" tone="primary" label="AI assistance" />`,
    },
    {
      name: "Tile shapes × variants",
      description: "Soft tints, outlined markers and solid fills, with square or circular containers.",
      render: () => (
        <div className="flex flex-col gap-4">
          {SHAPES.flatMap((shape) => VARIANTS.map((variant) => (
            <div key={`${shape}-${variant}`} className="flex flex-wrap items-center gap-3">
              <span className="w-24 text-xs text-foreground-tertiary">{shape} / {variant}</span>
              {ICON_TONES.map((tone) => <IconTile key={tone} as={Sparkles} shape={shape} variant={variant} tone={tone} label={`${tone} ${shape} ${variant}`} />)}
            </div>
          )))}
        </div>
      ),
      code: `<IconTile as={Inbox} tone="primary" />\n<IconTile as={Check} tone="success" shape="circle" variant="solid" />`,
    },
    {
      name: "Tile sizes",
      description: "24 / 32 / 40px containers use 12 / 16 / 20px glyphs by default.",
      render: () => (
        <div className="flex items-center gap-4">
          {TILE_SIZES.map((size) => <IconTile key={size} as={Inbox} size={size} tone="primary" label={`${size} tile`} />)}
        </div>
      ),
      code: `<IconTile as={Inbox} size="sm" />\n<IconTile as={Inbox} size="lg" />`,
    },
    {
      name: "In context",
      description: "An empty inbox, a settings row and a notification keep their meaning in nearby text.",
      render: () => (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col items-center gap-3 rounded-card border border-border p-6 text-center">
            <IconTile as={Inbox} size="lg" tone="secondary" shape="circle" />
            <h3 className="text-sm font-medium text-foreground">Your inbox is clear</h3>
            <p className="text-body text-foreground-tertiary">New updates will appear here.</p>
            <Button variant="outline" size="sm"><Icon as={Settings} /> Notification settings</Button>
          </div>
          <div className="flex flex-col gap-4 rounded-card border border-border p-4">
            <div className="flex items-center gap-3">
              <IconTile as={Settings} tone="primary" />
              <div><h3 className="text-body font-medium text-foreground">Workspace settings</h3><p className="text-xs text-foreground-tertiary">Manage members and preferences</p></div>
            </div>
            <div className="flex items-center gap-3">
              <IconTile as={Bell} tone="success" variant="solid" shape="circle" />
              <div><h3 className="text-body font-medium text-foreground">Proposal approved</h3><p className="text-xs text-foreground-tertiary">Acme · Just now</p></div>
            </div>
          </div>
        </div>
      ),
      code: `<IconTile as={Settings} tone="primary" />\n<span>Workspace settings</span>\n\n<IconTile as={Bell} tone="success" variant="solid" shape="circle" />\n<span>Proposal approved</span>`,
    },
  ],
);
