// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandLoading,
  CommandSeparator,
  scrollWithinList,
} from "./command";

afterEach(cleanup);

function Palette({ onSelect = () => {} }: { onSelect?: (value: string) => void }) {
  return (
    <>
      <CommandInput placeholder="Search…" />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
        <CommandGroup heading="Navigate">
          <CommandItem onSelect={onSelect} shortcut="G P">
            Projects
          </CommandItem>
          <CommandItem onSelect={onSelect}>Leads</CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Actions">
          <CommandItem onSelect={onSelect}>New task</CommandItem>
        </CommandGroup>
      </CommandList>
    </>
  );
}

describe("Command", () => {
  it("uses the shared popover surface and foreground tokens", () => {
    const { container } = render(<Command label="Commands"><Palette /></Command>);
    expect(container.querySelector('[data-slot="command"]')).toHaveClass("bg-popover", "text-popover-foreground");
  });

  it("keeps the command field borderless, including focus", () => {
    render(<Command label="Filters"><CommandInput placeholder="Filter…" /></Command>);
    const input = screen.getByPlaceholderText("Filter…");
    expect(input).toHaveAttribute("cmdk-input", "");
    expect(input.className).toContain("border-0!");
    expect(input.className).toContain("focus:border-0!");
    expect(input.className).toContain("focus-visible:border-0!");
    expect(input.className).not.toMatch(/(?:^|\s)border(?:\s|$)/);
  });

  it("renders its status leading and shortcut with the shared item content", () => {
    render(<Command label="Statuses"><CommandInput /><CommandList><CommandItem leading={{ kind: "status", category: "in-progress" }} shortcut="G S">In progress</CommandItem></CommandList></Command>);
    const item = screen.getByRole("option", { name: /In progress/ });
    expect(item.querySelector('[data-slot="option-item-content"]')).not.toBeNull();
    expect(item.querySelector('[data-slot="option-leading"]')).toHaveClass("size-(--size-step-4)");
    expect(item.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "status");
    expect(item.querySelector('[data-slot="status-icon"]')).toHaveAttribute("data-category", "in-progress");
    expect(item.querySelector('[data-slot="option-label"]')).toHaveClass("truncate");
    expect(item.querySelector('[data-slot="option-shortcut"]')).toHaveTextContent("G S");
    expect(item.querySelector('[data-slot="option-shortcut"]')?.tagName).toBe("KBD");
  });

  it("keeps a disabled result's reason accessible and never runs its action", () => {
    const onSelect = vi.fn();
    render(<Command label="Commands"><CommandInput /><CommandList><CommandItem disabled disabledReason="Only owners can archive" onSelect={onSelect}>Archive</CommandItem><CommandItem>Open</CommandItem></CommandList></Command>);
    const archive = screen.getByRole("option", { name: /Archive/ });
    expect(archive).toHaveAttribute("aria-disabled", "true");
    expect(archive).toHaveAccessibleDescription("Only owners can archive");
    fireEvent.click(archive);
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("filters items as you type and shows the empty state", () => {
    render(
      <Command label="Commands">
        <Palette />
      </Command>,
    );
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "lea" } });
    expect(screen.getByRole("option", { name: "Leads" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /Projects/ })).toBeNull();
    fireEvent.change(input, { target: { value: "zzz" } });
    expect(screen.getByText("No results.")).toBeInTheDocument();
  });

  it("moves the selection with arrow keys and runs onSelect on Enter", () => {
    const onSelect = vi.fn();
    render(
      <Command label="Commands">
        <Palette onSelect={onSelect} />
      </Command>,
    );
    const input = screen.getByRole("combobox");
    expect(screen.getByRole("option", { name: /Projects/ })).toHaveAttribute("data-selected", "true");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    const leads = screen.getByRole("option", { name: "Leads" });
    expect(leads).toHaveAttribute("data-selected", "true");
    expect(leads.className).toContain("data-[selected=true]:bg-background-hover");
    expect(leads.className).toContain("active:bg-background-active");
    expect(leads.className).toContain("duration-(--duration-fast) ease-standard motion-reduce:transition-none");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("Leads");
  });

  it("keeps the selected item in view by scrolling only its list, never the page", () => {
    const pageScroll = vi.spyOn(Element.prototype, "scrollIntoView");
    render(
      <Command>
        <Palette />
      </Command>,
    );
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowDown" });
    expect(pageScroll).not.toHaveBeenCalled();
    pageScroll.mockRestore();
  });

  it("scrollWithinList scrolls the list by the overflow, nothing else", () => {
    const list = document.createElement("div");
    list.setAttribute("cmdk-list", "");
    const item = document.createElement("div");
    list.append(item);
    document.body.append(list);
    list.getBoundingClientRect = () => ({ top: 100, bottom: 200 }) as DOMRect;
    item.getBoundingClientRect = () => ({ top: 190, bottom: 226 }) as DOMRect;
    scrollWithinList(item);
    expect(list.scrollTop).toBe(26);
    list.remove();
  });

  it("matches keywords, not just the visible label", () => {
    render(
      <Command label="Commands">
        <CommandInput />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          <CommandItem keywords={["companies"]}>Clients</CommandItem>
        </CommandList>
      </Command>,
    );
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "compan" } });
    expect(screen.getByRole("option", { name: "Clients" })).toBeInTheDocument();
  });

  it("lets the app own filtering with shouldFilter={false} and shows CommandLoading as plain text in the listbox", () => {
    render(
      <Command label="Commands" shouldFilter={false}>
        <CommandInput />
        <CommandList>
          <CommandLoading>Searching…</CommandLoading>
        </CommandList>
      </Command>,
    );
    expect(screen.getByRole("listbox").querySelector('[data-slot="command-loading"]')).toHaveTextContent("Searching…");
    expect(screen.queryByRole("progressbar")).toBeNull();
  });

  it("names the search through the label for assistive tech", () => {
    render(
      <Command label="Search the Kit">
        <CommandInput />
        <CommandList />
      </Command>,
    );
    expect(screen.getByRole("combobox")).toHaveAccessibleName("Search the Kit");
  });

  it("renders group headings and item shortcuts", () => {
    render(
      <Command label="Commands">
        <Palette />
      </Command>,
    );
    expect(screen.getByText("Navigate")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /Projects/ })).toHaveTextContent("G P");
  });
});

describe("CommandDialog", () => {
  it("opens as a top-aligned dialog with the input focused, and closes on Escape", async () => {
    const onOpenChange = vi.fn();
    render(
      <CommandDialog defaultOpen onOpenChange={onOpenChange}>
        <Palette />
      </CommandDialog>,
    );
    const dialog = screen.getByRole("dialog", { name: "Command palette" });
    expect(dialog).toHaveAttribute("data-size", "md");
    expect(document.querySelector('[data-slot="dialog-overlay"]')?.className).toContain("pt-[15vh]");
    expect(screen.getByRole("combobox")).toHaveFocus();
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("leaves Ctrl+K to the app's toggle shortcut (no cmdk vim bindings)", () => {
    render(
      <CommandDialog defaultOpen>
        <Palette />
      </CommandDialog>,
    );
    const keyDown = new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true, cancelable: true });
    screen.getByRole("combobox").dispatchEvent(keyDown);
    expect(keyDown.defaultPrevented).toBe(false);
  });

  it("closes after an item runs, unless the item opts out", async () => {
    const run = vi.fn();
    render(
      <CommandDialog defaultOpen>
        <CommandInput />
        <CommandList>
          <CommandItem onSelect={run}>Projects</CommandItem>
          <CommandItem closeOnSelect={false} onSelect={run}>
            Drill in
          </CommandItem>
        </CommandList>
      </CommandDialog>,
    );
    fireEvent.click(screen.getByRole("option", { name: "Drill in" }));
    expect(run).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("option", { name: "Projects" }));
    expect(run).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("starts with a fresh search each time it opens", async () => {
    function Harness() {
      const [open, setOpen] = useState(true);
      return (
        <>
          <button onClick={() => setOpen(true)}>open</button>
          <CommandDialog isOpen={open} onOpenChange={setOpen}>
            <Palette />
          </CommandDialog>
        </>
      );
    }
    render(<Harness />);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "lea" } });
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    fireEvent.click(screen.getByText("open"));
    expect(await screen.findByRole("combobox")).toHaveValue("");
  });

  it("lets a CommandDialog grow its results list with size lg", () => {
    render(
      <CommandDialog isOpen onOpenChange={() => {}} size="lg" label="Search">
        <CommandInput />
        <CommandList>
          <CommandItem>One</CommandItem>
        </CommandList>
      </CommandDialog>,
    );
    const list = document.querySelector('[data-slot="command-list"]')!;
    expect(list).toHaveAttribute("data-size", "lg");
    expect(list.className).toContain("max-h-[60vh]");
  });
});

describe("Command listbox structure", () => {
  it("puts only options and groups in the listbox, with or without a search", () => {
    render(<Command label="Actions"><CommandInput /><CommandList><CommandGroup heading="One"><CommandItem>Open</CommandItem></CommandGroup><CommandSeparator /><CommandGroup heading="Two"><CommandItem>Close</CommandItem></CommandGroup></CommandList></Command>);
    const listbox = screen.getByRole("listbox");
    expect(listbox.querySelectorAll('[role="separator"], [role="progressbar"]')).toHaveLength(0);
    expect(listbox.querySelector("[cmdk-separator]")).toHaveAttribute("aria-hidden", "true");
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "open" } });
    expect(listbox.querySelector("[cmdk-separator]")).toBeNull();
  });
});

describe("CommandItem height", () => {
  it("has room above and below two lines, and keeps the row height of one", () => {
    render(<Command label="Go to"><CommandList>
      <CommandItem>Home</CommandItem>
      <CommandItem description="Everything you sent">Invoices</CommandItem>
      <CommandItem disabled disabledReason="Ask an admin">Billing</CommandItem>
      <CommandItem disabledReason="Ask an admin">Team</CommandItem>
    </CommandList></Command>);
    const item = (text: string) => screen.getByText(text).closest('[data-slot="command-item"]');
    expect(item("Invoices")).toHaveClass("py-1");
    expect(item("Billing")).toHaveClass("py-1");
    expect(item("Home")).not.toHaveClass("py-1");
    expect(item("Team")).not.toHaveClass("py-1");
  });
});

describe("CommandDialog width and preview", () => {
  const palette = (props: object) => <CommandDialog isOpen onOpenChange={() => {}} label="Search" {...props}><CommandInput /><CommandList><CommandItem>Projects</CommandItem></CommandList></CommandDialog>;
  const size = () => document.querySelector('[data-slot="dialog"]')!.getAttribute("data-size");

  it("is medium, as wide as asked, and wide by itself beside a preview", () => {
    const { rerender } = render(palette({}));
    expect(size()).toBe("md");
    expect(document.querySelector('[data-slot="command-columns"]')).toBeNull();
    rerender(palette({ width: "lg" }));
    expect(size()).toBe("lg");
    // null: nothing to show yet, but the place is kept.
    rerender(palette({ preview: null }));
    expect(size()).toBe("xl");
    expect(document.querySelector('[data-slot="command-preview"]')).toBeEmptyDOMElement();
  });

  it("leaves the keys of a control in the preview to that control", () => {
    const onSelect = vi.fn();
    render(<CommandDialog isOpen onOpenChange={() => {}} label="Search" preview={<button type="button">Pin</button>}><CommandInput /><CommandList><CommandItem onSelect={onSelect}>Projects</CommandItem></CommandList></CommandDialog>);
    fireEvent.keyDown(screen.getByText("Pin"), { key: "Enter" });
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
    expect(onSelect).toHaveBeenCalledOnce();
  });
});

describe("CommandEmpty", () => {
  it("is not in the page a server sends, and shows once a search finds nothing", async () => {
    const list = <Command><CommandInput /><CommandList><CommandEmpty>Nothing found</CommandEmpty><CommandItem>Projects</CommandItem></CommandList></Command>;
    const host = document.body.appendChild(document.createElement("div"));
    host.innerHTML = renderToString(list);
    expect(host).toHaveTextContent("Projects");
    expect(host).not.toHaveTextContent("Nothing found");
    const onRecoverableError = vi.fn();
    const root = await act(async () => hydrateRoot(host, list, { onRecoverableError }));
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(host).not.toHaveTextContent("Nothing found");
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "zzz" } });
    await waitFor(() => expect(host).toHaveTextContent("Nothing found"));
    act(() => root.unmount());
    host.remove();
  });
});
