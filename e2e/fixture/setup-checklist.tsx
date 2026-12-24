import { createRoot } from "react-dom/client";
import { SetupChecklist } from "../../src/components/setup-checklist/setup-checklist";
import { examples } from "../../src/components/setup-checklist/setup-checklist.examples";
import { KitProvider } from "../../src/providers/kit-provider";
import "./style.css";

if (new URLSearchParams(location.search).get("theme") === "dark") document.documentElement.classList.add("dark");

/** The published example, and five open steps with long text, as on top of a page. */
createRoot(document.getElementById("root")!).render(
  <KitProvider locale="en-US">
    <main className="flex flex-col gap-4 bg-background p-4 text-foreground">
      <div data-testid="example">{examples[0]!.render()}</div>
      <SetupChecklist
        data-testid="long"
        title="Get your workspace ready for the first month"
        description="Finish these steps before you invite the rest of the team."
        steps={["company", "address", "payment", "team", "import"].map((id) => ({
          id,
          title: `Add the ${id} details that appear on every document`,
          description: "People see this on quotes, orders and invoices. You can change it later in the settings.",
          done: false,
          actionLabel: `Open the ${id} settings`,
          onAction: () => {},
        }))}
      />
    </main>
  </KitProvider>,
);
