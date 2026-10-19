// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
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

const CLIENTS: SelectOption[] = [
  { id: "acme", label: "Acme Corp" },
  { id: "globex", label: "Globex", description: "Rotterdam" },
  { id: "initech", label: "Initech" },
];

describe("ComboBox", () => {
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
