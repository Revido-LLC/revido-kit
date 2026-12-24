import { createRoot } from "react-dom/client";
import { Card } from "../../src/components/card/card";
import { ComboChart } from "../../src/components/combo-chart/combo-chart";
import { examples as comboExamples } from "../../src/components/combo-chart/combo-chart.examples";
import { GroupedBarChart } from "../../src/components/grouped-bar-chart/grouped-bar-chart";
import { examples as groupedExamples } from "../../src/components/grouped-bar-chart/grouped-bar-chart.examples";
import { KitProvider } from "../../src/providers/kit-provider";
import "./style.css";

if (new URLSearchParams(location.search).get("theme") === "dark") document.documentElement.classList.add("dark");

const SHOWN = ["Positive and negative values", "Logged hours against plan", "Billing months", "Tasks opened and closed"];
const tones = [1, 2, 3, 4, 5] as const;
const series = tones.map((tone) => ({ id: `s${tone}`, label: `Series ${tone}`, tone }));
const data = ["Q1", "Q2"].map((label, index) => ({ label, values: Object.fromEntries(tones.map((tone) => [`s${tone}`, 40 + tone * 10 + index * 5])) }));

/** The published examples, and every tone at once. */
createRoot(document.getElementById("root")!).render(
  <KitProvider locale="en-US">
    <main className="flex flex-col gap-4 bg-background p-4 text-foreground">
      {[...comboExamples, ...groupedExamples].filter(({ name }) => SHOWN.includes(name)).map(({ name, render }) => (
        <Card key={name} data-testid="chart" className="p-4">{render()}</Card>
      ))}
      <Card data-testid="chart" className="p-4"><ComboChart data={data} series={series} interactiveLegend={false} highlight="Q2" /></Card>
      <Card data-testid="chart" className="p-4"><GroupedBarChart data={data} series={series} orientation="horizontal" highlight="Q2" /></Card>
    </main>
  </KitProvider>,
);
