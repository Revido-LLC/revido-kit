// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "../components/button/button";
import { ComboBox } from "../components/combobox/combobox";
import { Dialog, DialogTitle, DialogTrigger } from "../components/dialog/dialog";
import { ContextMenu, Menu, MenuItem, MenuTrigger, useContextMenu } from "../components/menu/menu";
import { Popover, PopoverTrigger } from "../components/popover/popover";
import { Select } from "../components/select/select";
import { Sheet, SheetTitle } from "../components/sheet/sheet";
import { Tooltip } from "../components/tooltip/tooltip";

afterEach(cleanup);

const ITEMS = [{ id: "a", label: "First" }];
const press = () => {
  const button = screen.getByRole("button", { name: /Open/ });
  act(() => button.focus());
  fireEvent.click(button);
};

function RightClick() {
  const { triggerProps, menuProps } = useContextMenu();
  return <><div {...triggerProps}>Row</div><ContextMenu {...menuProps}><MenuItem>First</MenuItem></ContextMenu></>;
}

const LAYERS: [name: string, layer: ReactElement, open: () => void, find: () => Element | null][] = [
  ["Popover", <PopoverTrigger><Button>Open</Button><Popover aria-label="Layer">Text</Popover></PopoverTrigger>, press, () => screen.getByRole("dialog")],
  ["Menu", <MenuTrigger><Button>Open</Button><Menu><MenuItem>First</MenuItem></Menu></MenuTrigger>, press, () => screen.getByRole("menu")],
  ["ContextMenu", <RightClick />, () => fireEvent.contextMenu(screen.getByText("Row"), { clientX: 5, clientY: 5 }), () => screen.getByRole("menu")],
  ["Select", <Select aria-label="Open" items={ITEMS} />, press, () => screen.getByRole("listbox")],
  ["ComboBox", <ComboBox aria-label="Open" items={ITEMS} menuTrigger="focus" />, () => act(() => screen.getByRole("combobox").focus()), () => screen.getByRole("listbox")],
  ["Dialog", <DialogTrigger><Button>Open</Button><Dialog><DialogTitle>Title</DialogTitle></Dialog></DialogTrigger>, press, () => screen.getByRole("dialog")],
  ["Sheet", <DialogTrigger><Button>Open</Button><Sheet><SheetTitle>Title</SheetTitle></Sheet></DialogTrigger>, press, () => screen.getByRole("dialog")],
  ["Tooltip", <Tooltip content="Hint" isOpen><Button>Open</Button></Tooltip>, () => undefined, () => screen.getByRole("tooltip")],
];

describe("The reading direction of a layer", () => {
  it.each(LAYERS)("%s follows the part of the page it opens from", (_name, layer, open, find) => {
    render(<div dir="rtl">{layer}</div>);
    open();
    expect(getComputedStyle(find()!).direction).toBe("rtl");
  });

  it.each(LAYERS)("%s keeps the direction of a page without such a part", (_name, layer, open, find) => {
    render(layer);
    open();
    expect(getComputedStyle(find()!).direction).not.toBe("rtl");
  });
});
