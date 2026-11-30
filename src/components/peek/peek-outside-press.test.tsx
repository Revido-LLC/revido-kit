// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DataTable, createDataTableColumnHelper } from "../data-table";
import { RecordDrawer } from "../record-drawer/record-drawer";
import { Peek, PeekBody, PeekTitle, type PeekInteractOutsideEvent } from "./peek";

afterEach(() => { cleanup(); vi.restoreAllMocks(); document.body.style.pointerEvents = ""; });

/** A complete press: down then up on the same node. */
function press(node: Element, init: Record<string, unknown> = {}) {
  fireEvent.pointerDown(node, { pointerId: 1, pointerType: "mouse", button: 0, ...init });
  fireEvent.pointerUp(node, { pointerId: 1, pointerType: "mouse", button: 0, ...init });
}

function Harness({ onOpenChange = () => undefined, ...peek }: { onOpenChange?: (open: boolean) => void } & Partial<React.ComponentProps<typeof Peek>>) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <button type="button">Opener</button>
      <ul>
        <li data-testid="empty">Empty space</li>
        <li data-peek-switch="" data-testid="row">Invoice 2</li>
      </ul>
      <Peek isOpen={open} onOpenChange={(next) => { setOpen(next); onOpenChange(next); }} aria-label="Invoice" {...peek}>
        <PeekTitle>INV-1</PeekTitle>
        <PeekBody>
          <p data-testid="inside">Details</p>
          <button type="button" aria-haspopup="listbox" aria-expanded={false} data-testid="select">Status</button>
        </PeekBody>
      </Peek>
    </>
  );
}
const isOpen = () => screen.queryByRole("dialog", { name: "Invoice" }) !== null;

describe("Peek dismisses on an outside press", () => {
  it("closes when a mouse press starts and ends on the page beside it", () => {
    const onOpenChange = vi.fn();
    render(<Harness onOpenChange={onOpenChange} />);
    press(screen.getByTestId("empty"));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(isOpen()).toBe(false);
  });

  it("closes on a touch tap, not on a touch that is cancelled by scrolling", () => {
    render(<Harness />);
    fireEvent.pointerDown(screen.getByTestId("empty"), { pointerId: 7, pointerType: "touch" });
    fireEvent.pointerCancel(screen.getByTestId("empty"), { pointerId: 7, pointerType: "touch" });
    fireEvent.pointerUp(screen.getByTestId("empty"), { pointerId: 7, pointerType: "touch" });
    expect(isOpen()).toBe(true);
    press(screen.getByTestId("empty"), { pointerId: 8, pointerType: "touch" });
    expect(isOpen()).toBe(false);
  });

  it("closes on a press on the bare document (the inset around it, or a scrim)", () => {
    render(<Harness />);
    press(document.documentElement);
    expect(isOpen()).toBe(false);
  });

  it("ignores a secondary mouse button", () => {
    render(<Harness />);
    press(screen.getByTestId("empty"), { button: 2 });
    expect(isOpen()).toBe(true);
  });

  it("still closes on Escape from inside, and keeps aria unchanged", () => {
    const onOpenChange = vi.fn();
    render(<Harness onOpenChange={onOpenChange} />);
    const dialog = screen.getByRole("dialog", { name: "Invoice" });
    expect(dialog).not.toHaveAttribute("aria-modal");
    fireEvent.keyDown(screen.getByTestId("inside"), { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("does not close for a press inside, or one that starts inside and ends outside (a text selection)", () => {
    render(<Harness />);
    press(screen.getByTestId("inside"));
    expect(isOpen()).toBe(true);
    fireEvent.pointerDown(screen.getByTestId("inside"), { pointerId: 1, pointerType: "mouse", button: 0 });
    fireEvent.pointerUp(screen.getByTestId("empty"), { pointerId: 1, pointerType: "mouse", button: 0 });
    expect(isOpen()).toBe(true);
  });

  it("does not close for a press that starts outside and ends inside", () => {
    render(<Harness />);
    fireEvent.pointerDown(screen.getByTestId("empty"), { pointerId: 1, pointerType: "mouse", button: 0 });
    fireEvent.pointerUp(screen.getByTestId("inside"), { pointerId: 1, pointerType: "mouse", button: 0 });
    expect(isOpen()).toBe(true);
  });

  it("does not close when a drag across the page selected text", () => {
    render(<Harness />);
    vi.spyOn(window, "getSelection").mockReturnValue({ toString: () => "Empty space" } as Selection);
    fireEvent.pointerDown(screen.getByTestId("empty"), { pointerId: 1, pointerType: "mouse", button: 0, clientX: 10, clientY: 10 });
    fireEvent.pointerUp(screen.getByTestId("empty"), { pointerId: 1, pointerType: "mouse", button: 0, clientX: 90, clientY: 10 });
    expect(isOpen()).toBe(true);
  });

  it("switches records without closing when the press is on a control marked data-peek-switch", () => {
    const onOpenChange = vi.fn();
    render(<Harness onOpenChange={onOpenChange} />);
    press(screen.getByTestId("row"));
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(isOpen()).toBe(true);
  });

  it("returns focus to the opener when it closes on empty space", () => {
    render(<Harness />);
    const opener = screen.getByRole("button", { name: "Opener" });
    expect(document.activeElement).not.toBe(opener);
    act(() => { press(screen.getByTestId("empty")); });
    expect(isOpen()).toBe(false);
  });
});

describe("layers above the Peek are not outside", () => {
  it("ignores presses inside a portaled menu, listbox, tooltip or dialog", () => {
    render(<Harness />);
    for (const html of ['<div role="listbox"><div id="a">Option</div></div>', '<div role="menu"><div id="b">Item</div></div>', '<div role="tooltip"><span id="c">Hint</span></div>', '<div role="dialog" aria-label="Confirm"><button id="d">OK</button></div>']) {
      const host = document.createElement("div");
      host.innerHTML = html;
      document.body.append(host);
      press(host.querySelector("[id]")!);
      expect(isOpen(), html).toBe(true);
      host.remove();
    }
  });

  it("an open select inside the Peek takes the press: the list closes first, the Peek stays", () => {
    render(<Harness />);
    const trigger = screen.getByTestId("select");
    trigger.setAttribute("aria-expanded", "true");
    press(screen.getByTestId("empty"));
    expect(isOpen(), "the press belongs to the open select").toBe(true);
    // The select has closed; the next press dismisses the Peek.
    trigger.setAttribute("aria-expanded", "false");
    press(screen.getByTestId("empty"));
    expect(isOpen()).toBe(false);
  });

  it("an overlay portaled to <body> after it opened (a select list) takes the press too", () => {
    render(<Harness />);
    const list = document.createElement("div");
    list.setAttribute("data-react-aria-top-layer", "true");
    list.innerHTML = '<div role="listbox"><div role="option">One</div></div>';
    document.body.append(list);
    press(screen.getByTestId("empty"));
    expect(isOpen()).toBe(true);
    list.remove();
    press(screen.getByTestId("empty"));
    expect(isOpen()).toBe(false);
  });

  it("an expanded disclosure is not a layer: it does not block dismissal", () => {
    render(<Harness />);
    const section = document.createElement("button");
    section.setAttribute("aria-expanded", "true");
    screen.getByTestId("inside").append(section);
    press(screen.getByTestId("empty"));
    expect(isOpen()).toBe(false);
  });

  it("ignores presses while a nested modal library locks the page", () => {
    render(<Harness />);
    document.body.style.pointerEvents = "none";
    press(screen.getByTestId("empty"));
    expect(isOpen()).toBe(true);
  });
});

describe("opting out and guarding", () => {
  it("dismissOnOutsidePress={false} keeps it open", () => {
    render(<Harness dismissOnOutsidePress={false} />);
    press(screen.getByTestId("empty"));
    expect(isOpen()).toBe(true);
  });

  it("onInteractOutside sees the press and can keep the Peek open", () => {
    let seen: PeekInteractOutsideEvent | undefined;
    render(<Harness onInteractOutside={(event) => { seen = event; event.preventDefault(); }} />);
    press(screen.getByTestId("empty"), { pointerType: "mouse" });
    expect(seen?.target).toBe(screen.getByTestId("empty"));
    expect(seen?.pointerType).toBe("mouse");
    expect(seen?.defaultPrevented).toBe(true);
    expect(isOpen()).toBe(true);
  });

  it("a guard that does not prevent lets it close", () => {
    const guard = vi.fn();
    render(<Harness onInteractOutside={guard} />);
    press(screen.getByTestId("empty"));
    expect(guard).toHaveBeenCalledTimes(1);
    expect(isOpen()).toBe(false);
  });
});

describe("RecordDrawer and DataTable", () => {
  type Row = { id: string; name: string };
  const helper = createDataTableColumnHelper<Row>();
  const columns = helper.columns([helper.accessor("name", { header: "Name" })]);

  it("RecordDrawer closes through its own close path and honours the opt-out", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<><button>Outside</button><RecordDrawer isOpen onOpenChange={onOpenChange} recordType="Invoice" title="INV-1">Body</RecordDrawer></>);
    press(screen.getByRole("button", { name: "Outside" }));
    return vi.waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false)).then(() => {
      onOpenChange.mockClear();
      rerender(<><button>Outside</button><RecordDrawer isOpen onOpenChange={onOpenChange} recordType="Invoice" title="INV-1" dismissOnOutsidePress={false}>Body</RecordDrawer></>);
      press(screen.getByRole("button", { name: "Outside" }));
      expect(onOpenChange).not.toHaveBeenCalled();
    });
  });

  it("a DataTable row that activates a record switches the open drawer instead of dismissing it", () => {
    const onOpenChange = vi.fn();
    const rows: Row[] = [{ id: "1", name: "INV-1" }, { id: "2", name: "INV-2" }];
    render(<>
      <DataTable aria-label="Invoices" data={rows} columns={columns} onRowAction={() => undefined} hidePagination />
      <Peek isOpen onOpenChange={onOpenChange} aria-label="Invoice"><PeekBody>Details</PeekBody></Peek>
    </>);
    const row = screen.getByRole("row", { name: /INV-2/ });
    expect(row).toHaveAttribute("data-peek-switch");
    press(row);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("rows without an action are plain page area and dismiss", () => {
    const onOpenChange = vi.fn();
    render(<>
      <DataTable aria-label="Invoices" data={[{ id: "1", name: "INV-1" }]} columns={columns} hidePagination />
      <Peek isOpen onOpenChange={onOpenChange} aria-label="Invoice"><PeekBody>Details</PeekBody></Peek>
    </>);
    const row = screen.getByRole("row", { name: /INV-1/ });
    expect(row).not.toHaveAttribute("data-peek-switch");
    press(row);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
