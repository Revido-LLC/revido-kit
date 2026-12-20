// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MultiComboBox, type MultiComboBoxOption } from "./multi-combobox";

import { KitProvider } from "../../providers/kit-provider";

afterEach(cleanup);
const buildOption = (id = "ada", label = "Ada", extra: Partial<MultiComboBoxOption> = {}): MultiComboBoxOption => ({ id, label, ...extra });
const buildOptions = () => [buildOption(), buildOption("grace", "Grace", { tone: "success", keywords: ["engineering"] }), buildOption("linus", "Linus", { isDisabled: true, disabledReason: "Unavailable" })];
function type(query: string) {
  const input = screen.getByRole("combobox", { name: "Owners" });
  act(() => input.focus());
  fireEvent.change(input, { target: { value: query } });
  return input;
}

describe("MultiComboBox", () => {
  it("localizes selected values, remove, options, loading and retry names", () => {
    render(<KitProvider motion={false} locale="nl-NL" messages={{ "Selected values": "Geselecteerde waarden", "Remove": "Verwijderen", "Show options": "Opties tonen", "Loading options": "Opties laden", "Retry": "Opnieuw proberen" }}>
      <MultiComboBox label="Eigenaren" items={buildOptions()} defaultSelectedKeys={["ada"]} isLoading loadError="Mislukt" />
    </KitProvider>);
    expect(screen.getByRole("grid", { name: "Geselecteerde waarden" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Verwijderen/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Opties tonen Eigenaren" })).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "Opties laden" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Opnieuw proberen" })).toBeInTheDocument();
  });
  it("keeps async error recovery accessible while the options popup is open", () => {
    const onRetry = vi.fn();
    render(<MultiComboBox label="Owners" items={[]} loadError="Search unavailable" onRetry={onRetry} />);
    type("Ada");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Search unavailable");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
  it("filters keyword matches, selects options and removes chips", async () => {
    const onSelectionChange = vi.fn();
    const { container } = render(<MultiComboBox label="Owners" items={buildOptions()} defaultSelectedKeys={["ada"]} onSelectionChange={onSelectionChange} />);
    expect(container.querySelector('[data-slot="multi-combobox"]')).toBeInTheDocument();
    expect(screen.getByRole("grid", { name: "Selected values" })).toBeInTheDocument();
    type("engineering");
    const list = screen.getByRole("listbox");
    expect(within(list).getAllByRole("option")).toHaveLength(1);
    fireEvent.click(within(list).getByRole("option", { name: "Grace" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(["ada", "grace"]);
    const input = screen.getByRole("combobox");
    act(() => input.focus());
    fireEvent.keyDown(input, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
    expect(screen.getByRole("button", { name: "Remove Grace" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remove Ada" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(["grace"]);
  });
  it("Backspace removes only the last chip when the query is empty", () => {
    const onSelectionChange = vi.fn();
    render(<MultiComboBox label="Owners" items={buildOptions()} defaultSelectedKeys={["ada", "grace"]} onSelectionChange={onSelectionChange} />);
    const input = type("abc");
    fireEvent.keyDown(input, { key: "Backspace" });
    expect(onSelectionChange).not.toHaveBeenCalled();
    type("");
    fireEvent.keyDown(input, { key: "Backspace" });
    expect(onSelectionChange).toHaveBeenLastCalledWith(["ada"]);
    expect(screen.queryByRole("button", { name: "Remove Grace" })).toBeNull();
  });
  it("selects with ArrowDown/Enter and exposes disabled-option reasons", () => {
    const onSelectionChange = vi.fn();
    render(<MultiComboBox label="Owners" items={buildOptions()} onSelectionChange={onSelectionChange} />);
    const input = type("Ada");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSelectionChange).toHaveBeenCalledWith(["ada"]);
    type("Linus");
    const option = screen.getByRole("option", { name: "Linus" });
    expect(option).toHaveAttribute("aria-disabled", "true");
    expect(option).toHaveAccessibleDescription("Unavailable");
    fireEvent.click(option);
    expect(onSelectionChange).toHaveBeenCalledTimes(1);
  });
  it.each(["isReadOnly", "isDisabled"] as const)("preserves selection when %s", (prop) => {
    const onSelectionChange = vi.fn();
    render(<MultiComboBox label="Owners" items={buildOptions()} defaultSelectedKeys={["ada"]} onSelectionChange={onSelectionChange} {...{ [prop]: true }} />);
    expect(screen.queryByRole("button", { name: "Remove Ada" })).toBeNull();
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Backspace" });
    expect(onSelectionChange).not.toHaveBeenCalled();
  });
  it("offers a trimmed create action and external retry", () => {
    const onCreate = vi.fn();
    const onRetry = vi.fn();
    render(<MultiComboBox label="Owners" items={[]} onCreate={onCreate} loadError="Server unavailable" onRetry={onRetry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Server unavailable");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    type("  New person  ");
    fireEvent.click(screen.getByRole("button", { name: "Create “New person”" }));
    expect(onCreate).toHaveBeenCalledExactlyOnceWith("New person");
  });
  it("shows async loading, errors and successful retry", async () => {
    let reject!: (reason: Error) => void;
    const loadOptions = vi.fn().mockImplementationOnce(() => new Promise((_, no) => { reject = no; })).mockResolvedValue([buildOption()]);
    render(<MultiComboBox label="Owners" loadOptions={loadOptions} />);
    expect(screen.getByRole("status", { name: "Loading options" })).toBeInTheDocument();
    await waitFor(() => expect(loadOptions).toHaveBeenCalledTimes(1));
    await act(async () => reject(new Error("Network offline")));
    expect(screen.getByRole("alert")).toHaveTextContent("Network offline");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    await waitFor(() => expect(loadOptions).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    fireEvent.click(screen.getByRole("button", { name: /Show options/ }));
    expect(screen.getByRole("option", { name: "Ada" })).toBeInTheDocument();
  });
  it("aborts and ignores stale requests and aborts on unmount", async () => {
    const requests: { signal: AbortSignal; resolve: (options: MultiComboBoxOption[]) => void }[] = [];
    const loadOptions = vi.fn((_query: string, signal: AbortSignal) => new Promise<MultiComboBoxOption[]>((resolve) => requests.push({ signal, resolve })));
    const { unmount } = render(<MultiComboBox label="Owners" loadOptions={loadOptions} />);
    await waitFor(() => expect(requests).toHaveLength(1));
    type("Grace");
    await waitFor(() => expect(requests).toHaveLength(2));
    expect(requests[0]!.signal.aborted).toBe(true);
    await act(async () => requests[1]!.resolve([buildOption("grace", "Grace")]));
    expect(screen.getByRole("option", { name: "Grace" })).toBeInTheDocument();
    await act(async () => requests[0]!.resolve([buildOption()]));
    expect(screen.queryByRole("option", { name: "Ada" })).toBeNull();
    unmount();
    expect(requests[1]!.signal.aborted).toBe(true);
  });
  it("gives retry, create and disabled options hover, pressed and disabled cues", () => {
    render(<MultiComboBox label="Owners" items={buildOptions()} loadError="Unavailable" onRetry={() => {}} onCreate={() => {}} />);
    type("Linus");
    for (const name of ["Retry", "Create “Linus”"]) {
      expect(screen.getByRole("button", { name })).toHaveClass(
        "hover:bg-background-hover",
        "pressed:bg-background-active",
        "disabled:cursor-not-allowed",
        "disabled:opacity-50",
        "duration-(--duration-fast)",
        "motion-reduce:transition-none",
      );
    }
    expect(screen.getByRole("option", { name: "Linus" })).toHaveClass(
      "hover:bg-background-hover",
      "pressed:bg-background-active",
      "disabled:cursor-not-allowed",
      "disabled:opacity-50",
    );
  });
  it("dims locked selected tags while removing the remove affordance", () => {
    render(<MultiComboBox label="Owners" items={buildOptions()} defaultSelectedKeys={["ada"]} isDisabled />);
    const tag = screen.getByText("Ada").closest('[data-disabled="true"]');
    expect(tag).toHaveClass("opacity-60");
    expect(screen.queryByRole("button", { name: "Remove Ada" })).toBeNull();
  });
});

describe("MultiComboBox shape", () => {
  it("frame and show-options button follow shape", () => {
    const { container, rerender } = render(<KitProvider motion={false}><MultiComboBox label="Owners" items={[]} /></KitProvider>);
    expect(container.querySelector("[role=group]")).toHaveClass("rounded-control");
    rerender(<KitProvider motion={false}><MultiComboBox label="Owners" items={[]} shape="pill" /></KitProvider>);
    expect(container.querySelector("[role=group]")).toHaveClass("rounded-pill");
    expect(container.querySelector("[role=group] button:last-of-type")).toHaveClass("rounded-pill");
  });
});
