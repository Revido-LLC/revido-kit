import { createRoot } from "react-dom/client";
import { KitProvider } from "../../src/providers/kit-provider";
import { Button } from "../../src/components/button/button";
import { Tooltip } from "../../src/components/tooltip/tooltip";
import "./style.css";

/** Every Button form that renders an anchor, each inside a Tooltip (an icon-only link needs a name and a hint). */
createRoot(document.getElementById("root")!).render(
  <KitProvider locale="en-US">
    <main className="flex items-center gap-4 p-8">
      <Tooltip content="Plain"><Button variant="quiet" size="icon-xs" aria-label="Plain" onPress={() => {}}>P</Button></Tooltip>
      <Tooltip content="Document link"><Button variant="quiet" size="icon-xs" href="/x" reloadDocument target="_blank" aria-label="Document link">D</Button></Tooltip>
      <Tooltip content="Router link"><Button variant="quiet" size="icon-xs" href="/x" aria-label="Router link">R</Button></Tooltip>
      <Tooltip content="As child"><Button variant="quiet" size="icon-xs" asChild aria-label="As child"><a href="/x">A</a></Button></Tooltip>
    </main>
  </KitProvider>,
);
