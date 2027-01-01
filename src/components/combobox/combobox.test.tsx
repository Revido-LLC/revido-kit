// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SelectOption } from "../select/select";
import { ComboBox } from "./combobox";

afterEach(cleanup);

/** Focus then type: React Aria only opens the list for a focused input. */
function type(input: HTMLElement, value: string) {
  act(() => input.focus());
  fireEvent.change(input, { target: { value } });
}

/** A list that just opened stays open while the page scrolls the field into view. Waits until that is over. */
const settle = () => act(() => new Promise((done) => setTimeout(done, 300)));

const CLIENTS: SelectOption[] = [
  { id: "acme", label: "Acme Corp" },
  { id: "globex", label: "Globex", description: "Rotterdam" },
  { id: "initech", label: "Initech" },
];

describe("ComboBox", () => {
  it("puts an exact or leading match first and Enter picks the first option", () => {
    const onSelectionChange = vi.fn();
    render(<ComboBox label="Country" onSelectionChange={onSelectionChange} items={[
      { id: "AS", label: "American Samoa" },
      { id: "MX", label: "Mexico", keywords: ["MX"] },
      { id: "US", label: "United States", keywords: ["US", "USA"] },
      { id: "AU", label: "Australia" },
    ]} />);
    const input = screen.getByRole("combobox", { name: "Country" });
    type(input, "usa");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["United States"]);
    type(input, "us");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["United States", "Australia"]);
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSelectionChange).toHaveBeenCalledExactlyOnceWith("US");
    expect(input).toHaveValue("United States");
  });

  it("Enter on the option that is already selected restores its name and closes the list", () => {
    const onSelectionChange = vi.fn();
    render(<ComboBox label="Client" items={CLIENTS} selectedKey="globex" onSelectionChange={onSelectionChange} />);
    const input = screen.getByRole("combobox", { name: "Client" });
    const name = (input as HTMLInputElement).value;
    type(input, name.slice(0, 4).toLowerCase());
    expect(screen.getAllByRole("option")).toHaveLength(1);
    fireEvent.keyDown(input, { key: "Enter" });
    expect(input).toHaveValue(name);
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(onSelectionChange).not.toHaveBeenCalled();
  });

  it("Enter skips a disabled best match, and keeps the value when every match is disabled", () => {
    const onSelectionChange = vi.fn();
    const items: SelectOption[] = [
      { id: "acme", label: "Acme Corp", isDisabled: true },
      { id: "acorn", label: "Pacman" },
      { id: "globex", label: "Globex" },
    ];
    const { rerender } = render(<ComboBox label="Client" items={items} selectedKey="globex" onSelectionChange={onSelectionChange} />);
    const input = screen.getByRole("combobox", { name: "Client" });
    type(input, "acm");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["Acme Corp", "Pacman"]);
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSelectionChange).toHaveBeenCalledExactlyOnceWith("acorn");
    onSelectionChange.mockClear();
    rerender(<ComboBox label="Client" items={items} disabledKeys={["acorn"]} selectedKey="globex" onSelectionChange={onSelectionChange} />);
    type(input, "acm");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSelectionChange).not.toHaveBeenCalled();
    expect(input).toHaveValue("Globex");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it.each(["Escape", "Enter", "Tab", "blur", "scroll"])("%s after text that hides the selected option puts its name back", async (how) => {
    const onSelectionChange = vi.fn();
    render(<ComboBox label="Client" items={CLIENTS} selectedKey="globex" onSelectionChange={onSelectionChange} />);
    const input = screen.getByRole("combobox", { name: "Client" });
    type(input, "zzz");
    if (how === "blur") act(() => input.blur());
    else if (how === "scroll") {
      await settle();
      fireEvent.scroll(document);
    }
    else fireEvent.keyDown(input, { key: how });
    expect(input).toHaveValue("Globex");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(onSelectionChange).not.toHaveBeenCalled();
  });

  it("stays open while the page scrolls the field into view, and closes when it scrolls later", async () => {
    render(<ComboBox label="Client" items={CLIENTS} menuTrigger="focus" />);
    act(() => screen.getByRole("combobox").focus());
    for (let frame = 0; frame < 6; frame += 1) {
      fireEvent.scroll(document);
      await act(() => new Promise((done) => requestAnimationFrame(done)));
    }
    expect(screen.getByRole("listbox")).toBeVisible();
    await settle();
    fireEvent.scroll(document);
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("closes when the person scrolls right after it opens", () => {
    render(<ComboBox label="Client" items={CLIENTS} menuTrigger="focus" />);
    act(() => screen.getByRole("combobox").focus());
    fireEvent.wheel(document);
    fireEvent.scroll(document);
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("keeps the field empty after the user clears it", () => {
    function Clearable() {
      const [key, setKey] = useState<string | number | null>("globex");
      return <ComboBox label="Client" items={CLIENTS} selectedKey={key} onSelectionChange={setKey} />;
    }
    render(<Clearable />);
    const input = screen.getByRole("combobox", { name: "Client" });
    type(input, "glo");
    type(input, "");
    act(() => input.blur());
    expect(input).toHaveValue("");
  });

  it.each([{ isComposing: true }, { keyCode: 229 }])("Enter that confirms IME text picks nothing and keeps the text: %o", (event) => {
    const onSelectionChange = vi.fn();
    render(<ComboBox label="Client" items={CLIENTS} onSelectionChange={onSelectionChange} />);
    const input = screen.getByRole("combobox", { name: "Client" });
    type(input, "glo");
    fireEvent.keyDown(input, { key: "Enter", ...event });
    expect(onSelectionChange).not.toHaveBeenCalled();
    expect(input).toHaveValue("glo");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it("Enter in a list opened with the button, with nothing typed, keeps the value", () => {
    const onSelectionChange = vi.fn();
    render(<ComboBox label="Client" items={CLIENTS} disabledKeys={["globex"]} selectedKey="globex" onSelectionChange={onSelectionChange} />);
    const input = screen.getByRole("combobox", { name: "Client" });
    act(() => input.focus());
    // A real mouse press: a bare click counts as a keyboard press, which highlights the first option.
    const mouse = { pointerType: "mouse", pointerId: 1, button: 0, buttons: 1, width: 1, height: 1, clientX: 1, clientY: 1 };
    fireEvent.pointerDown(screen.getByRole("button"), mouse);
    fireEvent.pointerUp(screen.getByRole("button"), { ...mouse, buttons: 0 });
    expect(screen.getAllByRole("option")).toHaveLength(CLIENTS.length);
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSelectionChange).not.toHaveBeenCalled();
    expect(input).toHaveValue("Globex");
  });

  it("keeps Enter on the highlighted option", () => {
    const onSelectionChange = vi.fn();
    render(<ComboBox label="Client" items={CLIENTS} onSelectionChange={onSelectionChange} />);
    const input = screen.getByRole("combobox", { name: "Client" });
    type(input, "e");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSelectionChange).toHaveBeenCalledExactlyOnceWith("globex");
  });

  it.each(["mouse", "touch"])("commits a real %s press exactly once", (pointerType) => {
    const onSelectionChange = vi.fn();
    render(<ComboBox label="Status" items={[{ id: "doing", label: "Doing" }]} onSelectionChange={onSelectionChange} />);
    type(screen.getByRole("combobox", { name: "Status" }), "Doing");
    expect(onSelectionChange).not.toHaveBeenCalled();
    const option = screen.getByRole("option", { name: "Doing" });
    const init = { pointerType, pointerId: 1, button: 0, buttons: 1, width: 1, height: 1, clientX: 1, clientY: 1 };
    fireEvent.pointerDown(option, init);
    fireEvent.pointerUp(option, { ...init, buttons: 0 });
    fireEvent.click(option, { ...init, detail: 1, buttons: 0 });
    expect(onSelectionChange).toHaveBeenCalledExactlyOnceWith("doing");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("searches role metadata in grouped people and only shows role chips in the list", () => {
    render(<ComboBox label="Owner" items={[
      { id: "project", label: "In this project", options: [{ id: "ada", label: "Ada", leading: { kind: "avatar", name: "Ada" }, meta: "QA" }] },
      { id: "other", label: "Other people", options: [{ id: "sam", label: "Sam", meta: "Sales" }] },
    ]} />);
    const input = screen.getByRole("combobox", { name: "Owner" });
    type(input, "qa");
    expect(screen.getByRole("group", { name: "In this project" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Ada" })).toHaveAccessibleDescription("QA");
    expect(screen.getByRole("option", { name: "Ada" })).toContainElement(screen.getByText("QA", { selector: '[data-slot="badge"]' }));
    expect(screen.queryByRole("option", { name: "Sam" })).toBeNull();
    expect(screen.getByText("QA", { selector: '[data-slot="badge"]' })).toHaveAttribute("aria-hidden", "true");
    fireEvent.click(screen.getByRole("option", { name: "Ada" }));
    expect(input).toHaveValue("Ada");
    expect(screen.queryByText("QA")).toBeNull();
  });
  it("uses the selected status leading as the input adornment and in the list", () => {
    const items: SelectOption[] = [{ id: "doing", label: "In progress", leading: { kind: "status", category: "in-progress" }, description: "Work has started" }];
    render(<ComboBox label="Status" items={items} defaultSelectedKey="doing" />);
    const input = screen.getByRole("combobox", { name: "Status" });
    const control = input.parentElement;
    const leading = control?.querySelector('[data-slot="option-leading"]');
    expect(input).toHaveValue("In progress");
    expect(leading).toHaveClass("size-(--size-step-4)");
    expect(leading).toHaveAttribute("data-kind", "status");
    expect(leading?.querySelector('[data-slot="status-icon"]')).toHaveAttribute("data-category", "in-progress");
    fireEvent.click(within(control as HTMLElement).getByRole("button"));
    const item = screen.getByRole("option", { name: /In progress/ });
    expect(item.querySelector('[data-slot="option-item-content"]')).not.toBeNull();
    expect(item.querySelector('[data-slot="option-leading"]')).toHaveClass("size-(--size-step-4)");
    expect(item.querySelector('[data-slot="status-icon"]')).toHaveAttribute("data-category", "in-progress");
    expect(item.querySelector('[data-slot="option-description"]')).toHaveTextContent("Work has started");
  });

  it("removes a selected status adornment while the user searches for a different value", () => {
    render(<ComboBox label="Status" items={[{ id: "doing", label: "In progress", leading: { kind: "status", category: "in-progress" } }]} defaultSelectedKey="doing" />);
    const input = screen.getByRole("combobox", { name: "Status" });
    expect(input.parentElement?.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "status");
    type(input, "different");
    expect(input).toHaveValue("different");
    expect(input.parentElement?.querySelector('[data-slot="option-leading"]')).toBeNull();
    expect(screen.getByText("No results")).toBeInTheDocument();
  });

  it("filters as you type and selects an option", () => {
    const onSelectionChange = vi.fn();
    render(<ComboBox label="Client" items={CLIENTS} onSelectionChange={onSelectionChange} />);
    const input = screen.getByRole("combobox", { name: "Client" });
    type(input, "glo");
    const listbox = screen.getByRole("listbox");
    expect(within(listbox).getAllByRole("option")).toHaveLength(1);
    fireEvent.click(within(listbox).getByRole("option", { name: /Globex/ }));
    expect(onSelectionChange).toHaveBeenCalledWith("globex");
    expect(input).toHaveValue("Globex");
  });

  it.each(["contains", "startsWith"] as const)("matches alternate keywords using %s filtering and excludes unrelated options", (filter) => {
    const onSelectionChange = vi.fn();
    render(<ComboBox label="Status" filter={filter} items={[
      { id: "doing", label: "In progress", keywords: ["underway", "active"] },
      { id: "done", label: "Done", keywords: ["closed", "finished"] },
      { id: "todo", label: "To do" },
    ]} onSelectionChange={onSelectionChange} />);
    const input = screen.getByRole("combobox", { name: "Status" });
    const query = filter === "contains" ? "nder" : "under";
    type(input, query);
    expect(within(screen.getByRole("listbox")).getAllByRole("option")).toHaveLength(1);
    expect(screen.getByRole("option", { name: "In progress" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Done" })).toBeNull();
    expect(screen.queryByRole("option", { name: "To do" })).toBeNull();
    type(input, "unrelated");
    expect(screen.getByRole("listbox").querySelectorAll('[data-slot="select-item"]')).toHaveLength(0);
    expect(screen.getByText("No results")).toBeInTheDocument();
    type(input, query);
    fireEvent.click(screen.getByRole("option", { name: "In progress" }));
    expect(onSelectionChange).toHaveBeenCalledExactlyOnceWith("doing");
    expect(input).toHaveValue("In progress");
  });

  it("exposes the reason when disabledKeys disables an otherwise enabled option", () => {
    const onSelectionChange = vi.fn();
    render(<ComboBox label="Status" disabledKeys={["done"]} items={[
      { id: "todo", label: "To do" },
      { id: "done", label: "Done", isDisabled: false, disabledReason: "Complete the tasks first" },
    ]} onSelectionChange={onSelectionChange} />);
    const input = screen.getByRole("combobox", { name: "Status" });
    fireEvent.click(within(input.parentElement as HTMLElement).getByRole("button"));
    const done = screen.getByRole("option", { name: "Done" });
    expect(done).toHaveAttribute("aria-disabled", "true");
    expect(done).toHaveAccessibleDescription("Complete the tasks first");
    fireEvent.click(done);
    expect(onSelectionChange).not.toHaveBeenCalled();
  });

  it("keeps keyword matches scoped to the option when two options share a label", () => {
    const onSelectionChange = vi.fn();
    render(<ComboBox label="Assignee" items={[
      { id: "engineering", label: "Alex", keywords: ["engineering"] },
      { id: "finance", label: "Alex", keywords: ["finance"] },
    ]} onSelectionChange={onSelectionChange} />);
    const input = screen.getByRole("combobox", { name: "Assignee" });
    type(input, "engineering");
    expect(screen.getAllByRole("option", { name: "Alex" })).toHaveLength(1);
    fireEvent.click(screen.getByRole("option", { name: "Alex" }));
    expect(onSelectionChange).toHaveBeenCalledExactlyOnceWith("engineering");
    expect(input).toHaveValue("Alex");
  });

  it("shows the empty state when nothing matches", () => {
    render(<ComboBox label="Client" items={CLIENTS} emptyState="No clients found" />);
    type(screen.getByRole("combobox"), "zzz");
    expect(screen.getByText("No clients found")).toBeInTheDocument();
  });

  it("leaves filtering to the caller in async mode", () => {
    const onInputChange = vi.fn();
    function Async() {
      const [query, setQuery] = useState("");
      const items = CLIENTS.filter((client) => String(client.id).startsWith(query));
      return (
        <ComboBox
          label="Client"
          filter="none"
          items={items}
          inputValue={query}
          onInputChange={(value) => {
            onInputChange(value);
            setQuery(value);
          }}
        />
      );
    }
    render(<Async />);
    type(screen.getByRole("combobox"), "in");
    expect(onInputChange).toHaveBeenCalledWith("in");
    expect(within(screen.getByRole("listbox")).getAllByRole("option").map((o) => o.textContent)).toEqual(["Initech"]);
  });
});

describe("ComboBox shape", () => {
  it("frame and chevron button follow shape", () => {
    const items = [{ id: "doing", label: "Doing" }];
    const { container, rerender } = render(<ComboBox label="Status" items={items} />);
    expect(container.querySelector("[role=group]")).toHaveClass("rounded-control");
    rerender(<ComboBox label="Status" items={items} shape="pill" />);
    expect(container.querySelector("[role=group]")).toHaveClass("rounded-pill");
    expect(container.querySelector("[role=group] button")).toHaveClass("rounded-pill");
  });
});

it("documents its key props as the ones to use, not as deprecated", () => {
  const props = readFileSync("src/generated/docs/combo-box.md", "utf8").split("\n").filter((line) => /^\| `(selectedKey|defaultSelectedKey|onSelectionChange)`/.test(line));
  expect(props).toHaveLength(3);
  for (const line of props) expect(line).not.toContain("Deprecated");
});
