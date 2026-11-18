import { useState } from "react";
import { createRoot } from "react-dom/client";
import { KitProvider } from "../../src/providers/kit-provider";
import { Button } from "../../src/components/button/button";
import { CitationMarker } from "../../src/components/citation-marker/citation-marker";
import { Sheet, SheetBody, SheetFooter, SheetHeader, SheetTitle } from "../../src/components/sheet/sheet";
import "./style.css";

function DecisionSheetFixture() {
  const [open, setOpen] = useState(true);
  const [veto, setVeto] = useState(true);
  const [requests, setRequests] = useState(0);
  const [sourceOpened, setSourceOpened] = useState<number | null>(null);
  return <main>
    <p data-testid="close-requests">{requests}</p>
    <Sheet side="bottom" isOpen={open} onOpenChange={setOpen} onRequestClose={() => { setRequests((count) => count + 1); return !veto; }}>
      <SheetHeader><SheetTitle>Estimate review</SheetTitle></SheetHeader>
      <SheetBody>
        <Button onPress={() => setVeto(false)}>Allow close</Button>
        <p>Similar work took eight points <CitationMarker number={2} title="Planning call" passage="The listing pages were added." onOpen={setSourceOpened} />.</p>
        {sourceOpened !== null ? <p role="status">Opened source {sourceOpened}</p> : null}
        {Array.from({ length: 40 }, (_, index) => <p key={index}>Decision detail {index + 1}</p>)}
      </SheetBody>
      <SheetFooter aria-label="Decide"><Button>Approve</Button><Button variant="secondary">Send back to Rev</Button></SheetFooter>
    </Sheet>
  </main>;
}

createRoot(document.getElementById("root")!).render(<KitProvider locale="en-GB"><DecisionSheetFixture /></KitProvider>);
