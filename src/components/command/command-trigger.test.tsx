// @vitest-environment jsdom
import {cleanup, fireEvent, render, screen} from "@testing-library/react";
import {afterEach,expect,it,vi} from "vitest";
import {CommandTrigger} from "./command-trigger";
afterEach(cleanup);
it("opens explicitly and seeds a typed query without treating keyboard shortcuts as text",()=>{
 const open=vi.fn(), typed=vi.fn(); render(<CommandTrigger label="Search commands" shortcut="⌘ K" onPress={open} onSearchText={typed} />);
 const button=screen.getByRole("button",{name:"Search commands"}); expect(button).toHaveAttribute("aria-haspopup","dialog");
 fireEvent.click(button); expect(open).toHaveBeenCalledOnce(); fireEvent.keyDown(button,{key:"a"}); expect(typed).toHaveBeenCalledWith("a"); fireEvent.keyDown(button,{key:"k",metaKey:true}); expect(typed).toHaveBeenCalledOnce();
});
it("uses a caller's accessible name and respects disabled state",()=>{
 const open=vi.fn(); render(<CommandTrigger label="Search" aria-label="Find anything" disabled onPress={open} />); fireEvent.click(screen.getByRole("button",{name:"Find anything"})); expect(open).not.toHaveBeenCalled();
});

it("does not seed search from a focusable disabled trigger with an explanation",()=>{const typed=vi.fn();render(<CommandTrigger label="Search unavailable" disabled disabledReason="Loading permissions" onSearchText={typed}/>);fireEvent.keyDown(screen.getByRole("button",{name:"Search unavailable"}),{key:"a"});expect(typed).not.toHaveBeenCalled();});

it("keeps the control radius by default and takes Button shape", () => {
  const { rerender } = render(<CommandTrigger label="Search" />);
  expect(screen.getByRole("button", { name: "Search" })).toHaveClass("rounded-control");
  rerender(<CommandTrigger label="Search" shape="pill" />);
  expect(screen.getByRole("button", { name: "Search" })).toHaveClass("rounded-pill");
  expect(screen.getByRole("button", { name: "Search" })).not.toHaveClass("rounded-control");
});
