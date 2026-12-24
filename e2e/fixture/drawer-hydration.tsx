import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server.browser";
import { NextTopProgressBar } from "../../src/next/progress";
import { KitProvider } from "../../src/providers/kit-provider";
import { RecordDrawer } from "../../src/components/record-drawer/record-drawer";
import { Sheet, SheetBody, SheetHeader, SheetTitle } from "../../src/components/sheet/sheet";
import "./style.css";

/**
 * A server-rendered page that loads with a drawer open (`?drawer=record|sheet`), hydrated the way Next does it:
 * the progress bar's Suspense boundary after the rest. `window.reached` lists every page control that took focus
 * or lay under the pointer while the drawer was open, probed after every commit and on every frame.
 */
declare global { interface Window { reached: string[]; frames: number } }
const params = new URLSearchParams(location.search);
document.documentElement.classList.toggle("dark", params.get("theme") === "dark");

function Page() {
  return (
    <KitProvider locale="en">
      <NextTopProgressBar />
      <main className="flex min-h-screen flex-col items-start gap-4 bg-background p-6 text-foreground">
        <h1>Records</h1>
        <button type="button">Page button</button>
        <a href="#page">Page link</a>
      </main>
      {params.get("drawer") === "sheet"
        ? <Sheet defaultOpen><SheetHeader><SheetTitle>Record</SheetTitle></SheetHeader><SheetBody>Details</SheetBody></Sheet>
        : <RecordDrawer isOpen onOpenChange={() => {}} recordType="demo" title="Record" expanded>Details</RecordDrawer>}
    </KitProvider>
  );
}

document.body.innerHTML = renderToString(<Page />);
window.reached = [];
window.frames = 0;
const isOpen = () => !!document.querySelector('[role="dialog"]');
const probe = () => {
  if (!isOpen()) return;
  window.frames += 1;
  for (const control of document.querySelectorAll<HTMLElement>("main button, main a")) {
    const before = document.activeElement as HTMLElement | null;
    control.focus();
    if (document.activeElement === control) { window.reached.push(`focus ${control.textContent}`); before?.focus(); }
    const box = control.getBoundingClientRect();
    if (control.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2))) window.reached.push(`click ${control.textContent}`);
  }
};
// Once right after React's commit that opens the drawer, then on every frame.
new MutationObserver(probe).observe(document.body, { childList: true });
const everyFrame = () => { probe(); requestAnimationFrame(everyFrame); };
requestAnimationFrame(everyFrame);
hydrateRoot(document.body, <Page />);
