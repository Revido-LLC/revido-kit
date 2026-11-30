import { createRoot } from "react-dom/client";
import { KitProvider } from "../../src/providers/kit-provider";
import { Badge, BADGE_TONES, BADGE_VARIANTS } from "../../src/components/badge/badge";
import { Button } from "../../src/components/button/button";
import { Callout } from "../../src/components/callout/callout";
import "./style.css";

const params = new URLSearchParams(location.search);
document.documentElement.classList.toggle("dark", params.get("theme") === "dark");
// Every surface tier a control can sit on, with the Kit's own fill class.
const TIERS = { background: "bg-background", raised: "bg-background-raised", sunken: "bg-background-sunken", canvas: "bg-background-canvas", popover: "bg-popover", dialog: "bg-background-dialog" } as const;
const VARIANTS = ["primary", "secondary", "outline", "ghost", "quiet", "danger", "link"] as const;
const CALLOUTS = ["neutral", "info", "success", "warning", "danger"] as const;

createRoot(document.getElementById("root")!).render(<KitProvider>
  <main className="flex flex-col gap-3 p-4">
    {Object.entries(TIERS).map(([tier, fill]) => <section key={tier} data-tier={tier} className={`flex flex-col gap-3 rounded-card p-4 text-foreground ${fill}`}>
      <div className="flex flex-wrap items-center gap-3">
        {VARIANTS.map((variant) => <Button key={variant} variant={variant} size="sm" data-m={`button:${variant}`}>Label</Button>)}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {BADGE_VARIANTS.flatMap((variant) => BADGE_TONES.map((tone) => <Badge key={`${variant}-${tone}`} variant={variant} tone={tone} data-m={`badge:${variant}:${tone}`}>Label</Badge>))}
      </div>
      <div className="flex flex-col gap-2">
        {CALLOUTS.map((tone) => <Callout key={tone} tone={tone} title="Heading" description="Supporting text" data-m={`callout:${tone}`} />)}
      </div>
    </section>)}
  </main>
</KitProvider>);
