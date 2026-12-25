import { createRoot } from "react-dom/client";
import { KitProvider } from "../../src/providers/kit-provider";
import { examples as comboChart } from "../../src/components/combo-chart/combo-chart.examples";
import { examples as groupedBarChart } from "../../src/components/grouped-bar-chart/grouped-bar-chart.examples";
import { examples as setupChecklist } from "../../src/components/setup-checklist/setup-checklist.examples";
import "./style.css";

/** The examples a component ships, one under the other: `?component=combo-chart&theme=dark`. */
const EXAMPLES = { "combo-chart": comboChart, "grouped-bar-chart": groupedBarChart, "setup-checklist": setupChecklist };
const params = new URLSearchParams(location.search);
document.documentElement.classList.toggle("dark", params.get("theme") === "dark");
const examples = EXAMPLES[params.get("component") as keyof typeof EXAMPLES];

createRoot(document.getElementById("root")!).render(
  <KitProvider locale="en">
    <main className="flex min-h-screen flex-col gap-8 bg-background p-4 text-foreground">
      {examples.map(({ name, render }) => <section key={name} aria-label={name} className="min-w-0">{render()}</section>)}
    </main>
  </KitProvider>,
);
