import { useState } from "react";
import { createPortal } from "react-dom";
import { createRoot } from "react-dom/client";
import { KitProvider } from "../../src/providers/kit-provider";
import { Button } from "../../src/components/button/button";
import { Peek, PeekBody, PeekClose, PeekFooter, PeekHeader, PeekTitle } from "../../src/components/peek/peek";
import { AlertDialog } from "../../src/components/alert-dialog/alert-dialog";
import { DialogTrigger } from "../../src/components/dialog/dialog";
import { Menu, MenuItem, MenuTrigger } from "../../src/components/menu/menu";
import { ComboBox } from "../../src/components/combobox/combobox";
import { ListRow, ListView } from "../../src/components/list-view/list-view";
import { Select } from "../../src/components/select/select";
import { toast, Toaster } from "../../src/components/toast/toast";
import "./style.css";

const expandedFromUrl = new URLSearchParams(location.search).get("expanded") === "1";
/** A page-wide list and field behind a Peek that is open from the first render, as with a shared link. `last`: at the end of the page. */
const list = new URLSearchParams(location.search).get("list");
/** A ComboBox as the last control of the Peek, or of the page, where a choice closes the Peek. */
const end = new URLSearchParams(location.search).get("end");
const OWNERS = [{ id: "ada", label: "Ada" }, { id: "ben", label: "Ben" }];
/** Where the app mounts its Toaster: in its own tree, straight in the body, or in its tree with the first message (and more content). */
const toaster = new URLSearchParams(location.search).get("toaster");

/** A page with focusable controls across the whole viewport: header, search, sidebar, filter chips, rows. */
function PeekFocusFixture() {
  const [open, setOpen] = useState(list !== null);
  const [layer, setLayer] = useState(false);
  const [isLate, setIsLate] = useState(false);
  const [status, setStatus] = useState("Draft");
  const records = <section style={{ position: "fixed", left: 500, right: 20, top: 320 }}>
    <input aria-label="Filter" style={{ display: "block", width: "100%" }} />
    <ListView aria-label="Records" renderEmptyState={() => "No records"} onAction={(key) => setStatus((before) => `${before}, ${String(key)}`)}>
      {["one", "two", "three"].map((name) => <ListRow key={name} id={name} title={`Record ${name}`} />)}
    </ListView>
  </section>;
  return <>
    <header>
      <button type="button">Menu</button>
      <input aria-label="Search" placeholder="Search" />
      {Array.from({ length: 6 }, (_, index) => <button type="button" key={index}>Header {index + 1}</button>)}
    </header>
    <aside aria-label="Sidebar">{Array.from({ length: 6 }, (_, index) => <a href={`#nav-${index}`} key={index}>Nav {index + 1}</a>)}</aside>
    <main>
      {list === "1" ? records : null}
      <button type="button" data-testid="opener" onClick={() => setOpen(true)}>Open peek</button>
      {Array.from({ length: 8 }, (_, index) => <button type="button" key={index}>Chip {index + 1}</button>)}
      {Array.from({ length: 40 }, (_, index) => <a href={`#row-${index}`} key={index}>Row {index + 1}</a>)}
      {list === "last" ? records : null}
      {end === "page-combo" ? <ComboBox aria-label="Owner" items={OWNERS} onSelectionChange={() => setOpen(false)} /> : null}
    </main>
    {toaster === "late" && isLate ? <div><button type="button" data-testid="added">Added later</button><Toaster /></div> : toaster === "app" ? <div><Toaster /></div> : toaster === "body" ? createPortal(<Toaster />, document.body) : null}
    <Peek isOpen={open} onOpenChange={setOpen} aria-label="Record" defaultExpanded={expandedFromUrl}>
      <PeekHeader><PeekTitle>Record</PeekTitle><PeekClose>Close</PeekClose></PeekHeader>
      <PeekBody>
        <input aria-label="Note" /><a href="#inside">Inside link</a>
        <p role="status" data-testid="status">{status}</p>
        <DialogTrigger>
          <Button>Move to PO Review</Button>
          <AlertDialog title="Move to PO Review?" description="The status will change." confirmLabel="Confirm move" onConfirm={() => setStatus("PO Review")} />
        </DialogTrigger>
        <MenuTrigger>
          <Button>Actions</Button>
          <Menu aria-label="Actions" onAction={(key) => setStatus(String(key))}>
            <MenuItem id="Archived">Archive</MenuItem>
            <MenuItem id="Escalated">Escalate</MenuItem>
          </Menu>
        </MenuTrigger>
        <Button onPress={() => setLayer(true)}>Open layer</Button>
        {toaster ? <Button onPress={() => { setIsLate(true); toast("Status changed", { duration: Infinity, action: { label: "Undo", onClick: () => setStatus("Undone") } }); }}>Change status</Button> : null}
        {layer ? createPortal(
          <div role="dialog" aria-label="Raw layer" style={{ position: "fixed", inset: 0, display: "flex", justifyContent: "flex-end", alignItems: "center", zIndex: 70, pointerEvents: "none" }}>
            <button type="button" style={{ pointerEvents: "auto" }} onClick={() => { setStatus("Layer used"); setLayer(false); }}>Layer action</button>
          </div>,
          document.body,
        ) : null}
        <Select aria-label="Stage" items={[{ id: "alpha", label: "Alpha" }, { id: "beta", label: "Beta" }]} onSelectionChange={(key) => setStatus(`Stage ${String(key)}`)} />
      </PeekBody>
      {end === "combo" ? <ComboBox aria-label="Owner" items={OWNERS} onSelectionChange={(key) => setStatus(`Owner ${String(key)}`)} /> : <PeekFooter><Button variant="ghost" onPress={() => setOpen(false)}>Cancel</Button><Button>Save</Button></PeekFooter>}
    </Peek>
  </>;
}

createRoot(document.getElementById("root")!).render(<KitProvider locale="en-GB"><PeekFocusFixture /></KitProvider>);
