import { useState } from "react";
import { createPortal } from "react-dom";
import { createRoot } from "react-dom/client";
import { KitProvider } from "../../src/providers/kit-provider";
import { Button } from "../../src/components/button/button";
import { Peek, PeekBody, PeekClose, PeekFooter, PeekHeader, PeekTitle } from "../../src/components/peek/peek";
import { AlertDialog } from "../../src/components/alert-dialog/alert-dialog";
import { DialogTrigger } from "../../src/components/dialog/dialog";
import { Menu, MenuItem, MenuTrigger } from "../../src/components/menu/menu";
import { Select } from "../../src/components/select/select";
import "./style.css";

const expandedFromUrl = new URLSearchParams(location.search).get("expanded") === "1";

/** A page with focusable controls across the whole viewport: header, search, sidebar, filter chips, rows. */
function PeekFocusFixture() {
  const [open, setOpen] = useState(false);
  const [layer, setLayer] = useState(false);
  const [status, setStatus] = useState("Draft");
  return <>
    <header>
      <button type="button">Menu</button>
      <input aria-label="Search" placeholder="Search" />
      {Array.from({ length: 6 }, (_, index) => <button type="button" key={index}>Header {index + 1}</button>)}
    </header>
    <aside aria-label="Sidebar">{Array.from({ length: 6 }, (_, index) => <a href={`#nav-${index}`} key={index}>Nav {index + 1}</a>)}</aside>
    <main>
      <button type="button" data-testid="opener" onClick={() => setOpen(true)}>Open peek</button>
      {Array.from({ length: 8 }, (_, index) => <button type="button" key={index}>Chip {index + 1}</button>)}
      {Array.from({ length: 40 }, (_, index) => <a href={`#row-${index}`} key={index}>Row {index + 1}</a>)}
    </main>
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
        {layer ? createPortal(
          <div role="dialog" aria-label="Raw layer" style={{ position: "fixed", inset: 0, display: "flex", justifyContent: "flex-end", alignItems: "center", zIndex: 70, pointerEvents: "none" }}>
            <button type="button" style={{ pointerEvents: "auto" }} onClick={() => { setStatus("Layer used"); setLayer(false); }}>Layer action</button>
          </div>,
          document.body,
        ) : null}
        <Select aria-label="Stage" items={[{ id: "alpha", label: "Alpha" }, { id: "beta", label: "Beta" }]} onSelectionChange={(key) => setStatus(`Stage ${String(key)}`)} />
      </PeekBody>
      <PeekFooter><Button variant="ghost" onPress={() => setOpen(false)}>Cancel</Button><Button>Save</Button></PeekFooter>
    </Peek>
  </>;
}

createRoot(document.getElementById("root")!).render(<KitProvider locale="en-GB"><PeekFocusFixture /></KitProvider>);
