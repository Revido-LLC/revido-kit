import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server.browser";
import { Button } from "../../src/components/button/button";
import { Peek, PeekBody, PeekTitle } from "../../src/components/peek/peek";
import { Sheet, SheetBody, SheetHeader, SheetTitle } from "../../src/components/sheet/sheet";
import { NextTopProgressBar } from "../../src/next/progress";
import { KitProvider } from "../../src/providers/kit-provider";
import "./style.css";

const params = new URLSearchParams(location.search);
if (params.get("theme") === "dark") document.documentElement.classList.add("dark");

/** A root layout with a record open on load: the page, the drawer and the progress bar are children of `<body>`. */
function Layout() {
  return (
    <KitProvider locale="en-US">
      <main className="flex flex-col items-start gap-4 bg-background p-4 text-foreground">
        <Button data-testid="behind">Behind the drawer</Button>
        <a href="/hydration.html?next">Next page</a>
      </main>
      {params.has("sheet") ? (
        <Sheet defaultOpen aria-label="Record">
          <SheetHeader><SheetTitle>Record</SheetTitle></SheetHeader>
          <SheetBody><Button>Inside the drawer</Button></SheetBody>
        </Sheet>
      ) : (
        <Peek defaultOpen defaultExpanded={params.has("expanded")} aria-label="Record">
          <PeekTitle>Record</PeekTitle>
          <PeekBody><Button>Inside the drawer</Button></PeekBody>
        </Peek>
      )}
      <NextTopProgressBar />
    </KitProvider>
  );
}

declare global { interface Window { hydration: { errors: string[]; framesWithDrawer: number; reachableFrames: number } } }
window.hydration = { errors: [], framesWithDrawer: 0, reachableFrames: 0 };
const consoleError = console.error;
console.error = (...args: unknown[]) => { window.hydration.errors.push(args.join(" ")); consoleError(...args); };

/** On every frame with an open drawer, the page behind must refuse focus. */
function sample() {
  const behind = document.querySelector<HTMLElement>('[data-testid="behind"]');
  if (behind && document.querySelector('[data-slot="peek"], [data-slot="sheet-panel"]')) {
    const before = document.activeElement as HTMLElement | null;
    window.hydration.framesWithDrawer += 1;
    behind.focus();
    if (document.activeElement === behind) { window.hydration.reachableFrames += 1; before?.focus(); }
  }
  requestAnimationFrame(sample);
}

document.body.innerHTML = renderToString(<Layout />);
requestAnimationFrame(sample);
hydrateRoot(document.body, <Layout />);
