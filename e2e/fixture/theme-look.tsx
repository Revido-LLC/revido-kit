import { Plus } from "lucide-react";
import { createRoot } from "react-dom/client";
import { Badge } from "../../src/components/badge/badge";
import { Button } from "../../src/components/button/button";
import { ButtonGroup } from "../../src/components/button-group/button-group";
import { Card } from "../../src/components/card/card";
import { Input } from "../../src/components/input/input";
import { SegmentedControl } from "../../src/components/segmented-control/segmented-control";
import { KitProvider } from "../../src/providers/kit-provider";
import { clampToSrgb, createTheme, renderTokensCss } from "../../src/tokens";
import "./style.css";

const params = new URLSearchParams(location.search);
if (params.has("dark")) document.documentElement.classList.add("dark");
if (params.has("soft")) {
  // The documented recipe: one theme rendered to CSS, loaded after the Kit's own.
  const theme = createTheme({ name: "acme", radius: { button: 8, badge: 6 }, shadow: { card: 0, hover: 0 }, border: { strong: 0.6 }, surface: { page: 0 } });
  const style = document.createElement("style");
  style.textContent = renderTokensCss([theme], clampToSrgb);
  document.head.append(style);
}

createRoot(document.getElementById("root")!).render(
  <KitProvider locale="en-US">
    <main data-testid="page" className="flex flex-col items-start gap-4 bg-background p-8">
      <div className="flex items-center gap-2">
        <Button>Save</Button>
        <Button variant="primary-outline">Assign</Button>
        <Button variant="secondary" size="icon" aria-label="Add"><Plus /></Button>
        <Button variant="outline" shape="pill">Always round</Button>
        <ButtonGroup aria-label="Pages" isAttached>
          <Button variant="outline">Previous</Button>
          <Button variant="outline">Next</Button>
        </ButtonGroup>
      </div>
      <SegmentedControl aria-label="View" value="list" onChange={() => {}} options={[{ value: "list", label: "List" }, { value: "board", label: "Board" }]} />
      <Badge tone="success">Paid</Badge>
      <Input aria-label="Name" />
      <Input aria-label="Search" shape="button" />
      <Card data-testid="card" variant="interactive" padding="sm"><Button variant="link">Invoice 104</Button></Card>
    </main>
  </KitProvider>,
);
