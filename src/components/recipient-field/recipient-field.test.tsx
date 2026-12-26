// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { RecipientField, type RecipientFieldProps } from "./recipient-field";
import { RecipientFields, type RecipientFieldsProps, type RecipientFieldsValue } from "./recipient-fields";
import type { Recipient } from "./recipients";

afterEach(() => { cleanup(); vi.useRealTimers(); });

const MARK: Recipient = { name: "Mark Visser", email: "mark@example.com", id: "m1" };
const LISA: Recipient = { name: "Lisa Bos", email: "lisa@example.com" };
const AMIR: Recipient = { name: "Amir Haddad", email: "amir@example.org" };

let last: Recipient[] | undefined;
function One({ initial = [], ...props }: Partial<RecipientFieldProps> & { initial?: Recipient[] }) {
  const [value, setValue] = useState(initial);
  last = value;
  return <RecipientField label="Send to" value={value} onChange={setValue} {...props} />;
}
let people: RecipientFieldsValue;
function Group({ initial = { to: [] }, ...props }: Partial<RecipientFieldsProps> & { initial?: RecipientFieldsValue }) {
  const [value, setValue] = useState(initial);
  people = value;
  return <><RecipientFields value={value} onChange={setValue} {...props} /><button type="button">Elsewhere</button></>;
}

const input = (name = "Send to") => screen.getByRole<HTMLInputElement>("combobox", { name });
const focus = (element: HTMLElement) => act(() => element.focus());
function type(text: string, name?: string) {
  focus(input(name));
  fireEvent.change(input(name), { target: { value: text } });
}
const press = (key: string, init: object = {}) => fireEvent.keyDown(document.activeElement!, { key, ...init });
const paste = (text: string, name?: string) => { focus(input(name)); fireEvent.paste(input(name), { clipboardData: { getData: () => text } }); };
const chips = () => screen.queryAllByRole("row").map((chip) => chip.getAttribute("aria-label"));
const chip = (name: RegExp) => screen.getByRole("row", { name });
const emails = (list = last) => list!.map(({ email }) => email);
const announced = () => screen.getAllByRole("status").map((node) => node.textContent).join("|");
const leave = () => { vi.useFakeTimers(); focus(screen.getByRole("button", { name: "Elsewhere" })); act(() => { vi.runAllTimers(); }); vi.useRealTimers(); };

describe("typing", () => {
  it.each([["Enter"], [","], [";"], ["Tab"], [" "]])("%j turns an address into a chip", (key) => {
    render(<One />);
    type("mark@example.com");
    press(key);
    expect(emails()).toEqual(["mark@example.com"]);
    expect(input()).toHaveValue("");
    expect(input()).toHaveFocus();
  });
  it("reads a separator from the text, for phones that do not report keys", () => {
    render(<One />);
    type("mark@example.com,");
    type("lisa@example.com ");
    expect(emails()).toEqual(["mark@example.com", "lisa@example.com"]);
  });
  it("leaves a space alone while the text is not a complete address", () => {
    render(<One />);
    type("Mark");
    press(" ");
    type("Mark ");
    expect(last).toEqual([]);
    expect(input()).toHaveValue("Mark ");
  });
  it("adds the text on leaving the field, and keeps it when only the window loses focus", () => {
    render(<One />);
    type("mark@example.com");
    fireEvent.blur(input());
    expect(last).toEqual([]);
    act(() => input().blur());
    expect(emails()).toEqual(["mark@example.com"]);
  });
  it("waits for the mouse button to go up, so a button under the field does not move away from the click", () => {
    render(<One />);
    type("mark@example.com");
    fireEvent.pointerDown(document.body);
    act(() => input().blur());
    expect(last).toEqual([]);
    fireEvent.pointerUp(document.body);
    expect(emails()).toEqual(["mark@example.com"]);
  });
  it("lets an empty Tab and Shift+Tab go on", () => {
    render(<One />);
    focus(input());
    expect(press("Tab")).toBe(true);
    type("mark@example.com");
    expect(press("Tab", { shiftKey: true })).toBe(true);
  });
  it("does not take Enter from a word that is still being composed", () => {
    render(<One />);
    type("まるこ");
    press("Enter", { isComposing: true });
    expect(last).toEqual([]);
  });
  it("adds the address before a send shortcut of the app runs", () => {
    const onSend = vi.fn();
    function Composer() {
      const [value, setValue] = useState<Recipient[]>([]);
      return <div onKeyDown={(event) => { if (event.key === "Enter" && event.ctrlKey) onSend(value.map(({ email }) => email)); }}><RecipientField label="Send to" value={value} onChange={setValue} /></div>;
    }
    render(<Composer />);
    type("mark@example.com");
    press("Enter", { ctrlKey: true });
    expect(onSend).toHaveBeenCalledWith(["mark@example.com"]);
  });
});

describe("suggestions", () => {
  it("filters by name and address, leaves out people who are there, and adds the chosen one whole", async () => {
    render(<One initial={[LISA]} suggestions={[MARK, LISA, AMIR]} />);
    type("example");
    expect(screen.getAllByRole("option")).toHaveLength(2);
    type("viss");
    fireEvent.click(screen.getByRole("option", { name: /Mark Visser/ }));
    expect(last).toEqual([LISA, MARK]);
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
    expect(input()).toHaveValue("");
  });
  it("takes the highlighted suggestion with Enter, and the best one for a name", () => {
    render(<One suggestions={[MARK, LISA, AMIR]} />);
    type("example");
    press("ArrowDown");
    press("ArrowDown");
    press("Enter");
    type("ami");
    press("Tab");
    expect(emails()).toEqual(["lisa@example.com", "amir@example.org"]);
  });
  it("adds a known person when their address is typed", () => {
    render(<One suggestions={[MARK, { name: "Ann", email: "x.mark@example.com" }]} />);
    type("MARK@example.com");
    press("Enter");
    expect(last).toEqual([{ ...MARK }]);
    type("new.mark@example.com");
    press("Enter");
    expect(emails()).toEqual(["mark@example.com", "new.mark@example.com"]);
  });
  it("searches with a loading state, ignores old answers and offers a retry", async () => {
    const answers = new Map<string, (people: Recipient[]) => void>();
    const onSearch = vi.fn((text: string) => (text === "bad" ? Promise.reject(new Error("Search is down")) : new Promise<Recipient[]>((done) => answers.set(text, done))));
    render(<One onSearch={(text) => onSearch(text)} />);
    expect(onSearch).not.toHaveBeenCalled();
    type("m");
    expect(screen.getByRole("status", { name: "Loading options" })).toBeInTheDocument();
    type("mi");
    await waitFor(() => expect(onSearch).toHaveBeenCalledTimes(2));
    await act(async () => { answers.get("m")!([LISA]); answers.get("mi")!([AMIR]); });
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([expect.stringContaining("Amir Haddad")]);
    expect(screen.queryByRole("status", { name: "Loading options" })).toBeNull();
    type("bad");
    expect(await screen.findByRole("alert")).toHaveTextContent("Search is down");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    await waitFor(() => expect(onSearch).toHaveBeenCalledTimes(4));
  });
  it("accepts a search that answers at once", async () => {
    render(<One onSearch={() => [AMIR]} />);
    type("a");
    expect(await screen.findByRole("option", { name: /Amir/ })).toBeInTheDocument();
  });
  it("closes the list with Escape and keeps the text", () => {
    const onKeyDown = vi.fn();
    render(<div onKeyDown={onKeyDown}><One suggestions={[MARK]} /></div>);
    type("mar");
    press("Escape");
    expect(onKeyDown).not.toHaveBeenCalled();
    expect(input()).toHaveValue("mar");
  });
});

describe("paste", () => {
  it("adds names, quoted names and lists", () => {
    render(<One />);
    paste('Mark Visser <mark@example.com>, "Bos, Lisa" <lisa@example.com>;amir@example.org\nsofia@example.net');
    expect(last).toEqual([{ name: "Mark Visser", email: "mark@example.com" }, { name: "Bos, Lisa", email: "lisa@example.com" }, { email: "amir@example.org" }, { email: "sofia@example.net" }]);
    expect(announced()).toContain("4 recipients added");
  });
  it("leaves a word to the browser", () => {
    render(<One />);
    focus(input());
    expect(fireEvent.paste(input(), { clipboardData: { getData: () => "mark" } })).toBe(true);
  });
});

describe("wrong and double addresses", () => {
  it("keeps a wrong address as an error chip that can be corrected", () => {
    render(<One />);
    type("mark@example");
    press("Enter");
    expect(chips()).toEqual(["mark@example, Not a valid address"]);
    expect(input()).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("“mark@example” is not a valid email address")).toBeInTheDocument();
    expect(announced()).toContain("mark@example added, not a valid address");
    focus(chip(/mark/));
    press("Enter");
    expect(input()).toHaveValue("mark@example");
    type("mark@example.com");
    press("Enter");
    expect(chips()).toEqual(["mark@example.com"]);
    expect(input()).not.toHaveAttribute("aria-invalid");
  });
  it("names a double address, whatever its case", () => {
    render(<One initial={[MARK]} />);
    type("Mark@Example.com");
    press("Enter");
    expect(last).toEqual([MARK]);
    expect(screen.getAllByText("Mark@Example.com is already added").length).toBeGreaterThan(0);
  });
  it("shows an address the app passes twice, twice", () => {
    render(<One initial={[MARK, { email: "MARK@example.com" }]} />);
    expect(chips()).toHaveLength(2);
    focus(chip(/^MARK/));
    press("Delete");
    expect(last).toEqual([MARK]);
  });
});

describe("the maximum", () => {
  it("keeps what does not fit in the input, with the reason", () => {
    render(<One initial={[MARK]} maxRecipients={2} />);
    paste('lisa@example.com, "Haddad, Amir" <amir@example.org>, sofia@example.net');
    expect(emails()).toEqual(["mark@example.com", "lisa@example.com"]);
    expect(input()).toHaveValue('"Haddad, Amir" <amir@example.org>, sofia@example.net');
    expect(input()).toHaveAttribute("aria-invalid", "true");
    expect(screen.getAllByText("You can add up to 2 recipients").length).toBeGreaterThan(0);
    act(() => input().blur());
    expect(input()).toHaveValue('"Haddad, Amir" <amir@example.org>, sofia@example.net');
  });
  it("still lets a chip be corrected when the field is full", () => {
    render(<One initial={[MARK, LISA]} maxRecipients={2} />);
    focus(chip(/Mark/));
    press("Enter");
    type("mark.visser@example.com");
    press("Enter");
    expect(emails()).toEqual(["mark.visser@example.com", "lisa@example.com"]);
  });
});

describe("chips", () => {
  it("selects the last chip with Backspace, then removes it", () => {
    render(<One initial={[MARK, LISA]} />);
    focus(input());
    press("Backspace", { repeat: true });
    expect(input()).toHaveFocus();
    press("Backspace");
    expect(chip(/Lisa/)).toHaveFocus();
    expect(last).toHaveLength(2);
    press("Backspace", { repeat: true });
    expect(last).toHaveLength(2);
    press("Backspace");
    expect(last).toEqual([MARK]);
    expect(input()).toHaveFocus();
    expect(announced()).toContain("Lisa Bos removed");
  });
  it("moves with the arrow keys and stops at the first chip", () => {
    render(<One initial={[MARK, LISA]} />);
    focus(input());
    press("ArrowLeft");
    expect(chip(/Lisa/)).toHaveFocus();
    press("ArrowLeft");
    expect(chip(/Mark/)).toHaveFocus();
    press("ArrowLeft");
    expect(chip(/Mark/)).toHaveFocus();
    press("ArrowRight");
    press("ArrowRight");
    expect(input()).toHaveFocus();
  });
  it("mirrors the arrow keys in right-to-left text", () => {
    render(<KitProvider motion={false} locale="ar-EG"><One initial={[MARK, LISA]} /></KitProvider>);
    focus(input());
    press("ArrowRight");
    expect(chip(/Lisa/)).toHaveFocus();
    press("ArrowRight");
    expect(chip(/Mark/)).toHaveFocus();
    press("ArrowLeft");
    press("ArrowLeft");
    expect(input()).toHaveFocus();
  });
  it("moves to the chip that takes the place of a deleted one", () => {
    render(<One initial={[MARK, LISA, AMIR]} />);
    focus(chip(/Lisa/));
    press("Delete");
    expect(emails()).toEqual(["mark@example.com", "amir@example.org"]);
    expect(chip(/Amir/)).toHaveFocus();
  });
  it("has a remove button with the name of the person", () => {
    render(<One initial={[MARK, LISA]} />);
    fireEvent.click(screen.getByRole("button", { name: /Remove Mark Visser/ }));
    expect(last).toEqual([LISA]);
  });
  it("gives a letter typed on a chip to the input", () => {
    render(<One initial={[MARK]} />);
    focus(chip(/Mark/));
    press("l");
    expect(input()).toHaveFocus();
  });
  it("edits in place with Enter or a double click, keeping the photo and id", () => {
    render(<One initial={[MARK, LISA]} />);
    fireEvent.doubleClick(chip(/Mark/));
    expect(input()).toHaveValue("Mark Visser <mark@example.com>");
    expect(input()).toHaveFocus();
    expect(last).toHaveLength(2);
    type("Mark V <mark@example.com>");
    press("Enter");
    expect(last).toEqual([{ ...MARK, name: "Mark V" }, LISA]);
  });
  it("puts an edited chip back with Escape, and on leaving without a change", () => {
    const onChange = vi.fn();
    render(<One initial={[MARK, LISA]} />);
    fireEvent.doubleClick(chip(/Mark/));
    type("nonsense");
    press("Escape");
    expect(last).toEqual([MARK, LISA]);
    expect(chip(/Mark/)).toHaveFocus();
    press("Enter");
    act(() => input().blur());
    expect(last).toEqual([MARK, LISA]);
    expect(onChange).not.toHaveBeenCalled();
  });
  it("removes an edited chip when its text is cleared", () => {
    render(<One initial={[MARK, LISA]} />);
    fireEvent.doubleClick(chip(/Mark/));
    type("");
    act(() => input().blur());
    expect(last).toEqual([LISA]);
  });
  // That keyboard focus shows it too is in e2e/recipients.spec.ts: jsdom does not know :focus-visible.
  it("names the whole address on the chip", () => {
    render(<One initial={[MARK]} />);
    expect(chips()).toEqual(["Mark Visser, mark@example.com"]);
  });
  it("shows the whole address on hover", () => {
    vi.useFakeTimers();
    render(<One initial={[MARK]} />);
    fireEvent.mouseOver(within(chip(/Mark/)).getByText("Mark Visser"));
    act(() => { vi.advanceTimersByTime(500); });
    expect(screen.getByRole("tooltip")).toHaveTextContent("mark@example.com");
    fireEvent.mouseOver(document.body);
    fireEvent.mouseLeave(chip(/Mark/).closest('[data-slot="recipient-field-control"]')!);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});

describe("states and forms", () => {
  it("read only: chips can be reached and copied, not changed", async () => {
    render(<One initial={[MARK]} isReadOnly />);
    expect(screen.queryByRole("button", { name: /Remove/ })).toBeNull();
    focus(chip(/Mark/));
    press("Delete");
    press("Enter");
    expect(last).toEqual([MARK]);
    press(" ");
    expect((await screen.findAllByRole("menuitem")).map((item) => item.textContent)).toEqual(["Copy address"]);
  });
  it("disabled: nothing can be used", () => {
    render(<One initial={[MARK]} isDisabled />);
    expect(input()).toBeDisabled();
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("sends one form entry per address, also for one that is still text", () => {
    const { container } = render(<form><One name="people" initial={[MARK, LISA]} /></form>);
    type("amir@example.org");
    expect(new FormData(container.querySelector("form")!).getAll("people")).toEqual(["mark@example.com", "lisa@example.com", "amir@example.org"]);
  });
  it("blocks a form without the required recipient or with a wrong address", () => {
    const { container } = render(<form><One isRequired /></form>);
    const form = container.querySelector("form")!;
    expect(form.checkValidity()).toBe(false);
    type("mark@example");
    press("Enter");
    expect(form.checkValidity()).toBe(false);
    fireEvent.doubleClick(chip(/mark/));
    type("mark@example.com");
    press("Enter");
    expect(form.checkValidity()).toBe(true);
  });
  it("works uncontrolled and shows the error of the form first", () => {
    const onChange = vi.fn();
    render(<RecipientField label="Send to" defaultValue={[MARK]} onChange={onChange} errorMessage="Add someone from sales" description="Help" />);
    expect(screen.getByText("Add someone from sales")).toBeInTheDocument();
    expect(screen.queryByText("Help")).toBeNull();
    type("lisa@example.com");
    press("Enter");
    expect(onChange).toHaveBeenCalledWith([MARK, { email: "lisa@example.com" }]);
    expect(chips()).toHaveLength(2);
  });
  it("translates its text", () => {
    render(<KitProvider motion={false} locale="nl-NL" messages={{ Recipients: "Ontvangers", Remove: "Verwijderen", "Not a valid address": "Geen geldig adres", "“{address}” is not a valid email address": "“{address}” klopt niet" }}><One initial={[{ email: "mark" }]} /></KitProvider>);
    expect(screen.getByRole("grid", { name: "Ontvangers" })).toBeInTheDocument();
    expect(chips()).toEqual(["mark, Geen geldig adres"]);
    expect(screen.getByText("“mark” klopt niet")).toBeInTheDocument();
  });
});

describe("RecipientFields", () => {
  it("opens Cc and Bcc with the focus in them and folds empty ones on leaving", () => {
    render(<Group />);
    expect(screen.queryByRole("combobox", { name: "Cc" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Add Cc" }));
    expect(input("Cc")).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Add Cc" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Add Bcc" }));
    expect(input("Bcc")).toHaveFocus();
    type("lisa@example.com", "Bcc");
    leave();
    expect(screen.queryByRole("combobox", { name: "Cc" })).toBeNull();
    expect(input("Bcc")).toBeInTheDocument();
    expect(emails(people.bcc)).toEqual(["lisa@example.com"]);
  });
  it("shows lines with people, and keeps one in use when its last chip goes", () => {
    render(<Group initial={{ to: [MARK], cc: [LISA] }} />);
    focus(input("Cc"));
    press("Backspace");
    press("Backspace");
    expect(input("Cc")).toHaveFocus();
    leave();
    expect(screen.queryByRole("combobox", { name: "Cc" })).toBeNull();
  });
  it("says which line has a double address", () => {
    render(<Group initial={{ to: [MARK], bcc: [LISA] }} />);
    paste("LISA@example.com, mark@example.com, amir@example.org", "To");
    expect(emails(people.to)).toEqual(["mark@example.com", "amir@example.org"]);
    paste("Lisa@example.com", "To");
    expect(screen.getAllByText("Lisa@example.com is already in Bcc").length).toBeGreaterThan(0);
  });
  it("counts the maximum over all lines", () => {
    render(<Group initial={{ to: [MARK], cc: [LISA] }} maxRecipients={2} />);
    type("amir@example.org", "To");
    press("Enter");
    expect(people.to).toEqual([MARK]);
    expect(input("To")).toHaveValue("amir@example.org");
    leave();
    expect(input("To")).toHaveValue("amir@example.org");
  });
  it("moves a chip with its menu in one change", async () => {
    const onChange = vi.fn();
    render(<RecipientFields defaultValue={{ to: [MARK, LISA] }} onChange={onChange} />);
    focus(chip(/Mark/));
    press(" ");
    expect(await screen.findByRole("menu", { name: "Actions for Mark Visser" })).toBeInTheDocument();
    expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Edit", "Copy address", "Move to Cc", "Move to Bcc", "Remove"]);
    fireEvent.click(screen.getByRole("menuitem", { name: "Move to Bcc" }));
    expect(onChange.mock.calls).toEqual([[{ to: [LISA], cc: [], bcc: [MARK] }]]);
    await waitFor(() => expect(chip(/Lisa/)).toHaveFocus());
    expect(announced()).toContain("Mark Visser moved to Bcc");
  });
  it("opens the chip menu with a right-click and removes from it", async () => {
    render(<Group initial={{ to: [MARK] }} />);
    fireEvent.contextMenu(chip(/Mark/));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));
    expect(people.to).toEqual([]);
    await waitFor(() => expect(input("To")).toHaveFocus());
  });
  it("folds to one line that still counts Bcc, and opens again", () => {
    render(<Group isCollapsible initial={{ to: [MARK, LISA, AMIR], cc: [{ email: "sofia@example.net" }], bcc: [{ email: "x@example.net" }] }} />);
    const line = screen.getByRole("button", { name: /Mark, Lisa and 2 more · 1 in Bcc/ });
    // A mouse focuses the button before it clicks: the line must still be there for the click.
    focus(line);
    expect(screen.queryByRole("combobox")).toBeNull();
    fireEvent.click(line);
    expect(input("To")).toHaveFocus();
    expect(input("Bcc")).toBeInTheDocument();
    leave();
    expect(screen.getByRole("button", { name: /and 2 more/ })).toBeInTheDocument();
  });
  it("stays open while an address needs correcting, and folds Bcc alone as Bcc", () => {
    const { unmount } = render(<Group isCollapsible initial={{ to: [{ email: "mark" }] }} />);
    expect(input("To")).toBeInTheDocument();
    unmount();
    render(<Group isCollapsible initial={{ to: [], bcc: [LISA] }} />);
    expect(screen.getByRole("button", { name: "1 in Bcc" })).toBeInTheDocument();
  });
  it("does not offer Cc and Bcc when nothing can change", () => {
    render(<Group isReadOnly initial={{ to: [MARK] }} />);
    expect(screen.queryByRole("button", { name: /Add/ })).toBeNull();
  });
  it("sends every line in a form, open or folded", () => {
    for (const isCollapsible of [false, true]) {
      const { container, unmount } = render(<form><Group name="message" isCollapsible={isCollapsible} initial={{ to: [MARK], cc: [LISA], bcc: [AMIR] }} /></form>);
      expect([...new FormData(container.querySelector("form")!)]).toEqual([["message.to", "mark@example.com"], ["message.cc", "lisa@example.com"], ["message.bcc", "amir@example.org"]]);
      unmount();
    }
  });
  it("is a named group with one name per line", () => {
    render(<Group variant="plain" initial={{ to: [], cc: [LISA] }} />);
    const group = screen.getByRole("group", { name: "Recipients" });
    expect(within(group).getByRole("combobox", { name: "To" })).toBeInTheDocument();
    expect(within(group).getByRole("combobox", { name: "Cc" })).toBeInTheDocument();
  });
});

describe("an app of its own kind", () => {
  it("replaces an edited address, also when the app builds its recipients again on every render", () => {
    let emailsNow: string[] = [];
    function Mapped() {
      const [rows, setRows] = useState([{ address: "mark@example.com", display: "Mark" }, { address: "lisa@example.com", display: "Lisa" }]);
      const [, again] = useState(0);
      emailsNow = rows.map(({ address }) => address);
      return <>
        <RecipientField label="Send to" value={rows.map(({ address, display }) => ({ email: address, name: display }))} onChange={(next) => setRows(next.map(({ email, name }) => ({ address: email, display: name ?? "" })))} />
        <button type="button" onClick={() => again((count) => count + 1)}>Again</button>
      </>;
    }
    render(<Mapped />);
    act(() => chip(/Mark/).focus());
    press("Enter");
    expect(input()).toHaveValue("Mark <mark@example.com>");
    fireEvent.click(screen.getByText("Again"));
    expect(chips()).toHaveLength(1);
    type("Mark <mark@new.example>");
    press("Enter");
    expect(emailsNow).toEqual(["mark@new.example", "lisa@example.com"]);
  });

  it.each(["isReadOnly", "isDisabled"])("takes no paste while it %s", (state) => {
    const onChange = vi.fn();
    render(<RecipientField label="Send to" value={[MARK]} onChange={onChange} {...{ [state]: true }} />);
    fireEvent.paste(input(), { clipboardData: { getData: () => "a@example.com, b@example.com" } });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("says that a chip is gone when only a comma is left of it", () => {
    render(<One initial={[MARK, LISA]} />);
    act(() => chip(/Mark/).focus());
    press("Enter");
    type(",");
    expect(emails()).toEqual(["lisa@example.com"]);
    expect(announced()).toContain("Mark Visser removed");
  });
});
