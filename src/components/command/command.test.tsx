// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  scrollWithinList,
} from "./command";

beforeAll(() => {
  // cmdk scrolls the active item into view; jsdom has no layout.
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});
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
});
