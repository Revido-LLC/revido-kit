// @vitest-environment jsdom
import {cleanup,fireEvent,render,screen} from "@testing-library/react";
import {afterEach,expect,it,vi} from "vitest";
import {ListRowButton} from "./list-row-button";
afterEach(cleanup);
it("opens the row with accessible content and selection",()=>{const open=vi.fn();render(<ListRowButton title="Enquiry" description="A long summary" meta="10:32" selected onPress={open}/>); const button=screen.getByRole("button",{name:/Enquiry/});expect(button).toHaveAttribute("aria-current","true");fireEvent.click(button);expect(open).toHaveBeenCalledOnce();});
it("keeps a disabled item readable without firing its action",()=>{const open=vi.fn();render(<ListRowButton title="Loading template" disabled onPress={open}/>);fireEvent.click(screen.getByRole("button"));expect(open).not.toHaveBeenCalled();});
