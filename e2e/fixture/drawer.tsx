import { useState } from "react";
import { createRoot } from "react-dom/client";
import { KitProvider } from "../../src/providers/kit-provider";
import { Button } from "../../src/components/button/button";
import { createDataTableColumnHelper, DataTable } from "../../src/components/data-table";
import { RecordDrawer } from "../../src/components/record-drawer/record-drawer";
import { Select, type SelectItems } from "../../src/components/select/select";
import { statusOption } from "../../src/components/option/option";
import "./style.css";

const params = new URLSearchParams(location.search);
document.documentElement.classList.toggle("dark", params.get("theme") === "dark");
type Invoice = { id: string; number: string; client: string };
const INVOICES: Invoice[] = [
  { id: "1", number: "INV-0033", client: "City Limousines" },
  { id: "2", number: "INV-0034", client: "Acme Studio" },
  { id: "3", number: "INV-0035", client: "Northwind Traders" },
];
const helper = createDataTableColumnHelper<Invoice>();
const columns = helper.columns([helper.identifier("number", { header: "Number" }), helper.stack("client", { header: "Client", avatar: "company" })]);
const STATUSES: SelectItems = [statusOption("draft", "Draft", "todo"), statusOption("sent", "Sent", "in-progress"), statusOption("paid", "Paid", "done")];
const dirtyGuard = params.has("guard");
const optOut = params.has("optout");

/** The Finance > Invoices pattern: a list with a right-hand record drawer that a row press switches. */
function Page() {
  const [current, setCurrent] = useState<Invoice | null>(INVOICES[1]!);
  const [dirty, setDirty] = useState(false);
  const [closed, setClosed] = useState(0);
  return <main className="flex min-h-screen flex-col gap-4 bg-background p-6 text-foreground">
    <div className="flex items-center gap-2"><Button data-testid="opener" variant="outline" onPress={() => setCurrent(INVOICES[1]!)}>Open INV-0034</Button><span data-testid="closed">{closed}</span></div>
    <p data-testid="page-text">Select this sentence of page text to test a drag selection that ends outside.</p>
    <div className="max-w-md">
      <DataTable aria-label="Invoices" data={INVOICES} columns={columns} hidePagination onRowAction={(row) => setCurrent(row)} />
    </div>
    <div data-testid="blank" className="h-40" />
    <RecordDrawer
      isOpen={current !== null}
      onOpenChange={(open) => { if (!open) { setCurrent(null); setClosed((n) => n + 1); } }}
      recordType="Invoice"
      title={current?.number ?? ""}
      recordId={current ? { label: current.number, copyValue: current.number } : undefined}
      dismissOnOutsidePress={optOut ? false : undefined}
      onInteractOutside={dirtyGuard ? (event) => { if (dirty) event.preventDefault(); } : undefined}
    >
      <div className="flex flex-col gap-3 p-4">
        <p data-testid="drawer-title">{current?.client}</p>
        <Select aria-label="Status" items={STATUSES} defaultSelectedKey="sent" />
        <label className="flex items-center gap-2 text-body"><input type="checkbox" checked={dirty} onChange={(event) => setDirty(event.target.checked)} /> Unsaved edits</label>
        <p data-testid="drawer-text">Drag across this text and release outside the drawer.</p>
      </div>
    </RecordDrawer>
  </main>;
}

createRoot(document.getElementById("root")!).render(<KitProvider><Page /></KitProvider>);
