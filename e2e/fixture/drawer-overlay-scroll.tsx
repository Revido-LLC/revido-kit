import { useState } from "react";
import { createRoot } from "react-dom/client";
import { KitProvider } from "../../src/providers/kit-provider";
import { Button } from "../../src/components/button/button";
import { RecordDrawer } from "../../src/components/record-drawer/record-drawer";
import { RecordSection } from "../../src/components/record-drawer/record-section";
import { Popover, PopoverTrigger } from "../../src/components/popover/popover";
import { Select } from "../../src/components/select/select";
import "./style.css";

const PRIORITIES = ["P0 · Outage", "P1 · Critical", "P2 · Major", "P3 · Questions and small issues", "P4 · Cosmetic"].map((label, index) => ({ id: `p${index}`, label }));

/** A record drawer whose property bar holds a chip that opens a Popover with a Select (the SLA clock pattern). */
function DrawerOverlayScrollFixture() {
  const [open, setOpen] = useState(true);
  const chip = (
    <PopoverTrigger>
      <Button data-testid="chip" size="sm" variant="secondary">SLA priority: not set</Button>
      <Popover size="sm" aria-label="SLA response clock">
        <div className="flex flex-col gap-2">
          <p>SLA response clock</p>
          <Select label="SLA priority" placeholder="Choose an SLA priority" items={PRIORITIES} />
          <p>Set an SLA priority to start the response clock.</p>
        </div>
      </Popover>
    </PopoverTrigger>
  );
  return (
    <RecordDrawer isOpen={open} onOpenChange={setOpen} recordType="issue" title="Checkout fails on Safari" propertyBar={chip}>
      <RecordSection title="Acceptance criteria">{Array.from({ length: 6 }, (_, index) => <p key={index}>Criterion {index + 1}</p>)}</RecordSection>
      <RecordSection title="Bugs">{Array.from({ length: 6 }, (_, index) => <p key={index}>Bug {index + 1}</p>)}</RecordSection>
      <RecordSection title="Activity">{Array.from({ length: 30 }, (_, index) => <p key={index}>Activity line {index + 1}</p>)}</RecordSection>
    </RecordDrawer>
  );
}

createRoot(document.getElementById("root")!).render(<KitProvider locale="en-GB"><DrawerOverlayScrollFixture /></KitProvider>);
