// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../components/button/button";
import { Dialog, DialogClose, DialogDescription, DialogTitle } from "../components/dialog/dialog";
import { Menu, MenuItem } from "../components/menu/menu";
import { Popover } from "../components/popover/popover";
import { Sheet, SheetClose, SheetDescription, SheetTitle } from "../components/sheet/sheet";

afterEach(cleanup);

interface Inline { isOpen?: boolean; onOpenChange?: (isOpen: boolean) => void }
const SURFACES: [name: string, draw: (props: Inline) => ReactElement, closeWith: string][] = [
  ["Popover", (props) => <Popover inline aria-label="Terms" {...props}><DialogClose>Done</DialogClose></Popover>, "Done"],
  ["Menu", (props) => <Menu inline aria-label="Terms" {...props}><MenuItem id="a">Done</MenuItem></Menu>, "Done"],
  ["Dialog", (props) => <Dialog inline {...props}><DialogTitle>Terms</DialogTitle><DialogDescription>More</DialogDescription><DialogClose>Done</DialogClose></Dialog>, "Done"],
  ["Sheet", (props) => <Sheet inline {...props}><SheetTitle>Terms</SheetTitle><SheetDescription>More</SheetDescription><SheetClose>Done</SheetClose></Sheet>, "Done"],
  ["Bottom sheet", (props) => <Sheet inline side="bottom" {...props}><SheetTitle>Terms</SheetTitle><SheetClose>Done</SheetClose></Sheet>, "Done"],
];

describe("Overlays with inline", () => {
  it.each(SURFACES)("%s is open in the page, leaves the rest in use and does not take the focus", (name, draw) => {
    const { container } = render(<><Button autoFocus>Other</Button>{draw({})}</>);
    const surface = within(container).getByRole(name === "Menu" ? "menu" : "dialog", { name: "Terms" });
    expect(surface).toBeVisible();
    expect(surface).not.toHaveAttribute("aria-modal");
    // Not hidden from screen readers, as the page behind a real dialog is.
    expect(screen.getByRole("button", { name: "Other" })).toHaveFocus();
    expect(document.documentElement.style.overflow).toBe("");
  });

  it.each(SURFACES)("%s stays when something in it closes it, and tells the app", (_name, draw, closeWith) => {
    const onOpenChange = vi.fn();
    const { container, rerender } = render(draw({ onOpenChange }));
    fireEvent.click(screen.getByText(closeWith));
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
    expect(screen.getByText(closeWith)).toBeVisible();
    rerender(draw({ isOpen: false }));
    expect(container).toBeEmptyDOMElement();
  });

  it("wires the title and description as an open dialog does", () => {
    render(<Dialog inline><DialogTitle>Terms</DialogTitle><DialogDescription>More</DialogDescription></Dialog>);
    expect(screen.getByRole("dialog", { name: "Terms" })).toHaveAccessibleDescription("More");
  });
});
