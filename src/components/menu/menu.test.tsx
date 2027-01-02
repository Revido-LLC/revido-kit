// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { Key } from "react-aria-components";
import { Inbox } from "lucide-react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { Button } from "../button/button";
import { DialogTrigger } from "../dialog/dialog";
import { Popover } from "../popover/popover";
import { Sheet } from "../sheet/sheet";
import {
  ContextMenu,
  Menu,
  MenuItem,
  MenuSection,
  MenuSeparator,
  MenuTrigger,
  SubmenuTrigger,
  useContextMenu,
} from "./menu";

afterEach(cleanup);

function Actions({ onAction }: { onAction?: (key: Key) => void }) {
  return (
    <MenuTrigger>
      <Button>Actions</Button>
      <Menu onAction={onAction}>
        <MenuItem id="edit" shortcut="E">
          Edit
        </MenuItem>
        <MenuItem id="duplicate" shortcut="⌘D">
          Duplicate
        </MenuItem>
        <MenuSeparator />
        <MenuItem id="delete" tone="danger">
          Delete
        </MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

describe("Menu", () => {
  it("has items 44px high on touch", () => {
    render(<MenuTrigger defaultOpen><Button>Actions</Button><Menu aria-label="Actions"><MenuItem>Archive</MenuItem></Menu></MenuTrigger>);
    expect(screen.getByRole("menuitem", { name: "Archive" })).toHaveClass("min-h-control-compact", "pointer-coarse:min-h-(--size-step-11)");
  });

  it.each(["mouse", "touch"])("runs a real %s action once", (pointerType) => {
    const onAction = vi.fn();
    render(<MenuTrigger defaultOpen><Button>Actions</Button><Menu aria-label="Actions" onAction={onAction}><MenuItem id="archive">Archive</MenuItem></Menu></MenuTrigger>);
    const option = screen.getByRole("menuitem", { name: "Archive" });
    const init = { pointerType, pointerId: 1, button: 0, buttons: 1, width: 1, height: 1, clientX: 1, clientY: 1 };
    fireEvent.pointerDown(option, init);
    fireEvent.pointerUp(option, { ...init, buttons: 0 });
    fireEvent.click(option, { ...init, detail: 1, buttons: 0 });
    expect(onAction).toHaveBeenCalledExactlyOnceWith("archive", undefined);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("keeps custom rich labels accessible and ellipsizes text alongside child icons", () => {
    function RichLabel() { return <span>Custom label</span>; }
    render(
      <MenuTrigger defaultOpen>
        <Button>Sections</Button>
        <Menu aria-label="Sections">
          <MenuItem id="custom" textValue="Custom label"><RichLabel /></MenuItem>
          <MenuItem id="long" textValue="A long label"><Inbox />A long label</MenuItem>
        </Menu>
      </MenuTrigger>,
    );
    expect(screen.getByRole("menuitem", { name: "Custom label" })).toBeInTheDocument();
    expect(screen.getByText("A long label")).toHaveClass("truncate", "min-w-0");
  });
  it("keeps the leading icon beside a truncating label and its description below", () => {
    render(
      <MenuTrigger defaultOpen>
        <Button>Sections</Button>
        <Menu aria-label="Sections">
          <MenuItem id="prop" leading={{ kind: "icon", icon: <Inbox /> }} description="Secondary text">Leading icon</MenuItem>
          <MenuItem id="children" leading={{ kind: "icon", icon: <Inbox /> }}>Another icon</MenuItem>
        </Menu>
      </MenuTrigger>,
    );
    for (const name of ["Leading icon", "Another icon"]) {
      const item = screen.getByRole("menuitem", { name });
      const label = screen.getByText(name);
      const row = label.closest('[data-slot="option-item-content"]');
      expect(row).toHaveClass("flex", "gap-2", "min-w-0");
      // A row with a description aligns its icon with the label's first line; a one-line row centres it.
      expect(row).toHaveClass(name === "Leading icon" ? "items-start" : "items-center");
      expect(label).toHaveClass("truncate", "min-w-0");
      expect(item.querySelector('[data-slot="option-leading"]')).toHaveClass("size-(--size-step-4)");
      expect(item.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "icon");
      expect(row).toContainElement(item.querySelector("svg"));
    }
    const description = screen.getByText("Secondary text").closest('[data-slot="option-description"]');
    expect(description).toHaveAttribute("slot", "description");
    expect(description).toHaveAttribute("data-slot", "option-description");
  });
  it("opens from its trigger with menu roles on the popover layer", () => {
    render(<Actions />);
    const trigger = screen.getByRole("button", { name: "Actions" });
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getAllByRole("menuitem")).toHaveLength(3);
    expect(screen.getByRole("separator")).toBeInTheDocument();
    const popover = document.querySelector('[data-slot="menu-popover"]') as HTMLElement;
    expect(popover.className).toContain("z-popover");
    expect(popover.style.zIndex).toBe("");
  });

  it("renders shortcuts and the danger tone", () => {
    render(<Actions />);
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    expect(screen.getByRole("menuitem", { name: /Duplicate/ })).toHaveTextContent("⌘D");
    expect(screen.getByRole("menuitem", { name: /Duplicate/ }).querySelector('[data-slot="option-shortcut"]')).toHaveTextContent("⌘D");
    expect(screen.getByRole("menuitem", { name: /Duplicate/ }).querySelector('[data-slot="option-shortcut"]')?.tagName).toBe("KBD");
    expect(screen.getByRole("menuitem", { name: /Duplicate/ })).toHaveClass(
      "pressed:bg-background-active",
      "duration-(--duration-fast)",
      "ease-standard",
      "motion-reduce:transition-none",
    );
    expect(screen.getByRole("menuitem", { name: /Delete/ })).toHaveAttribute("data-tone", "danger");
  });

  it("explains a disabled item and blocks its action", () => {
    const onAction = vi.fn();
    render(<MenuTrigger defaultOpen><Button>Actions</Button><Menu aria-label="Actions"><MenuItem id="archive" isDisabled disabledReason="Only owners can archive" onAction={onAction}>Archive</MenuItem></Menu></MenuTrigger>);
    const item = screen.getByRole("menuitem", { name: "Archive" });
    expect(item).toHaveAttribute("aria-disabled", "true");
    expect(item).toHaveAccessibleDescription("Only owners can archive");
    fireEvent.click(item);
    expect(onAction).not.toHaveBeenCalled();
  });

  it("moves focus with arrow keys and runs the action on Enter", async () => {
    const onAction = vi.fn();
    render(<Actions onAction={onAction} />);
    const trigger = screen.getByRole("button", { name: "Actions" });
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyUp(trigger, { key: "ArrowDown" });
    const items = screen.getAllByRole("menuitem");
    await waitFor(() => expect(items[0]).toHaveFocus());
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(items[1]).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Enter" });
    fireEvent.keyUp(document.activeElement!, { key: "Enter" });
    expect(onAction.mock.calls[0]?.[0]).toBe("duplicate");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("closes on Escape", async () => {
    render(<Actions />);
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("supports checkbox-style and radio-style selection", () => {
    render(
      <MenuTrigger defaultOpen>
        <Button>Display</Button>
        <Menu aria-label="Display">
          <MenuSection title="Group by" selectionMode="single" defaultSelectedKeys={["status"]}>
            <MenuItem id="status">Status</MenuItem>
            <MenuItem id="owner">Owner</MenuItem>
          </MenuSection>
          <MenuSection title="Show" selectionMode="multiple" defaultSelectedKeys={["id"]}>
            <MenuItem id="id">ID</MenuItem>
            <MenuItem id="due">Due date</MenuItem>
          </MenuSection>
        </Menu>
      </MenuTrigger>,
    );
    expect(screen.getByRole("menuitemradio", { name: "Status" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("menuitemradio", { name: "Owner" })).toHaveAttribute("aria-checked", "false");
    expect(screen.getByRole("menuitemcheckbox", { name: "ID" })).toHaveAttribute("aria-checked", "true");
    const radio = screen.getByRole("menuitemradio", { name: "Status" });
    const checkbox = screen.getByRole("menuitemcheckbox", { name: "ID" });
    const radioContent = radio.querySelector('[data-slot="option-item-content"]');
    const checkboxContent = checkbox.querySelector('[data-slot="option-item-content"]');
    expect(radio.querySelectorAll('[data-slot="option-selection"]')).toHaveLength(1);
    expect(checkbox.querySelectorAll('[data-slot="option-selection"]')).toHaveLength(1);
    expect(radioContent?.lastElementChild).toHaveAttribute("data-slot", "option-selection");
    expect(radioContent?.lastElementChild).toHaveAttribute("data-mode", "single");
    expect(checkboxContent?.firstElementChild).toHaveAttribute("data-slot", "option-selection");
    expect(checkboxContent?.firstElementChild).toHaveAttribute("data-mode", "multiple");
    expect(screen.getByText("Group by")).toBeInTheDocument();
  });

  it("marks submenu triggers", () => {
    render(
      <MenuTrigger defaultOpen>
        <Button>More</Button>
        <Menu aria-label="More">
          <MenuItem>Rename</MenuItem>
          <SubmenuTrigger>
            <MenuItem>Move to</MenuItem>
            <Menu aria-label="Projects">
              <MenuItem>Alpha</MenuItem>
            </Menu>
          </SubmenuTrigger>
        </Menu>
      </MenuTrigger>,
    );
    expect(screen.getByRole("menuitem", { name: "Move to" })).toHaveAttribute("aria-haspopup", "menu");
  });

  it("keeps the submenu keys of the language where the reading direction is unknown, as in some versions of jsdom", () => {
    const real = window.getComputedStyle.bind(window);
    const unknown = vi.spyOn(window, "getComputedStyle").mockImplementation((...args) => new Proxy(real(...args), {
      get(style, name) {
        if (name === "direction") return "";
        const value: unknown = Reflect.get(style, name, style);
        return typeof value === "function" ? value.bind(style) : value;
      },
    }));
    try {
      render(
        <MenuTrigger defaultOpen>
          <Button>Open</Button>
          <Menu>
            <SubmenuTrigger>
              <MenuItem id="move">Move to</MenuItem>
              <Menu><MenuItem id="archive">Archive</MenuItem></Menu>
            </SubmenuTrigger>
          </Menu>
        </MenuTrigger>,
      );
      const item = screen.getByRole("menuitem", { name: "Move to" });
      fireEvent.keyDown(item, { key: "ArrowLeft" });
      expect(screen.queryByRole("menuitem", { name: "Archive" })).toBeNull();
      fireEvent.keyDown(item, { key: "ArrowRight" });
      expect(screen.getByRole("menuitem", { name: "Archive" })).toBeInTheDocument();
    } finally {
      unknown.mockRestore();
    }
  });

  it("opens submenus beside their item, not below it (root menus keep bottom start)", () => {
    render(
      <MenuTrigger defaultOpen>
        <Button>More</Button>
        <Menu aria-label="More">
          <SubmenuTrigger>
            <MenuItem>Move to</MenuItem>
            <Menu aria-label="Projects">
              <MenuItem>Alpha</MenuItem>
            </Menu>
          </SubmenuTrigger>
        </Menu>
      </MenuTrigger>,
    );
    fireEvent.keyDown(screen.getByRole("menuitem", { name: "Move to" }), { key: "ArrowRight" });
    const [root, submenu] = document.querySelectorAll('[data-slot="menu-popover"]');
    expect(root).toHaveAttribute("data-placement", "bottom");
    expect(submenu).toHaveAttribute("data-placement", "right");
  });
});

function Row({ onAction }: { onAction?: (key: Key) => void }) {
  const menu = useContextMenu();
  return (
    <>
      <div data-testid="row" {...menu.triggerProps}>
        Row
      </div>
      <ContextMenu {...menu.menuProps} onAction={onAction}>
        <MenuItem id="open">Open</MenuItem>
        <MenuItem id="archive">Archive</MenuItem>
      </ContextMenu>
    </>
  );
}

describe("a sheet opened from a menu item", () => {
  it("gives focus back to the menu button, also when the menu has a ref of its own", async () => {
    const list = { current: null as HTMLDivElement | null };
    const own = { ref: list };
    function Page() {
      const [open, setOpen] = useState(false);
      return (
        <KitProvider>
          <MenuTrigger>
            <Button>More</Button>
            <Menu aria-label="More" {...own}><MenuItem onAction={() => setOpen(true)}>Details</MenuItem></Menu>
          </MenuTrigger>
          <Sheet isOpen={open} onOpenChange={setOpen} aria-label="Details" />
        </KitProvider>
      );
    }
    render(<Page />);
    const button = screen.getByRole("button", { name: "More" });
    button.focus();
    fireEvent.click(button);
    const item = await screen.findByRole("menuitem", { name: "Details" });
    expect(list.current).toBe(screen.getByRole("menu"));
    item.focus();
    fireEvent.click(item);
    const sheet = await screen.findByRole("dialog", { name: "Details" });
    await waitFor(() => expect(sheet.contains(document.activeElement)).toBe(true));
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(document.activeElement).toBe(button));
  });
});

describe("ContextMenu", () => {
  it("opens at the pointer on right-click and focuses the first item", async () => {
    render(<Row />);
    fireEvent.contextMenu(screen.getByTestId("row"), { clientX: 120, clientY: 80 });
    expect(screen.getByRole("menu", { name: "Context menu" })).toBeInTheDocument();
    const anchor = document.querySelector('[data-slot="context-menu-anchor"]') as HTMLElement;
    expect(anchor.style.left).toBe("120px");
    expect(anchor.style.top).toBe("80px");
    expect(document.querySelector('[data-slot="context-menu"]')?.className).toContain("z-popover");
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Open" })).toHaveFocus());
  });

  it("runs the action and closes", async () => {
    const onAction = vi.fn();
    render(<Row onAction={onAction} />);
    fireEvent.contextMenu(screen.getByTestId("row"), { clientX: 10, clientY: 10 });
    fireEvent.click(screen.getByRole("menuitem", { name: "Archive" }));
    expect(onAction.mock.calls[0]?.[0]).toBe("archive");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("closes on Escape", async () => {
    render(<Row />);
    fireEvent.contextMenu(screen.getByTestId("row"), { clientX: 10, clientY: 10 });
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });
});

describe("Menu inside a Popover", () => {
  const items = [<MenuItem key="edit" id="edit">Edit</MenuItem>, <SubmenuTrigger key="move"><MenuItem id="move">Move to</MenuItem><Menu><MenuItem id="archive">Archive</MenuItem></Menu></SubmenuTrigger>];

  it.each([["MenuTrigger", MenuTrigger], ["DialogTrigger", DialogTrigger]] as const)("is the list of that popover in a %s, and closes it", async (_, Trigger) => {
    const onAction = vi.fn();
    const onClose = vi.fn();
    render(<Trigger><Button>Actions</Button><Popover aria-label="Actions"><Menu onAction={onAction} onClose={onClose}>{items}</Menu></Popover></Trigger>);
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    expect(screen.getAllByRole("menu")).toHaveLength(1);
    expect(document.querySelector('[data-slot="popover"]')).toContainElement(screen.getByRole("menu"));
    expect(document.querySelector('[data-slot="menu-popover"]')).toBeNull();
    fireEvent.click(screen.getByRole("menuitem", { name: "Edit" }));
    expect(onAction.mock.calls[0]![0]).toBe("edit");
    expect(onClose).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("names the dialog around it after the trigger, and still opens a submenu", () => {
    render(<MenuTrigger><Button>Actions</Button><Popover><Menu>{items}</Menu></Popover></MenuTrigger>);
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    expect(screen.getByRole("dialog", { name: "Actions" })).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("menuitem", { name: "Move to" }), { key: "ArrowRight" });
    expect(screen.getByRole("menuitem", { name: "Archive" })).toBeInTheDocument();
  });
});
