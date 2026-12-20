// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InlineAddRow } from "./inline-add-row";

afterEach(cleanup);

describe("InlineAddRow", () => {
  it("isolates create and cancel keys from the enclosing drawer, including pending Escape", async () => {
    let resolve!: () => void;
    const parentKey = vi.fn();
    const create = vi.fn(() => new Promise<void>((done) => { resolve = done; }));
    render(<div onKeyDown={parentKey}><InlineAddRow label="Add task" onCreate={create} /></div>);
    fireEvent.click(screen.getByRole("button", { name: "Add task" }));
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "New task" } });
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.keyDown(input, { key: "Escape" });
    expect(screen.getByRole("textbox")).toHaveValue("New task");
    expect(parentKey).not.toHaveBeenCalled();
    resolve();
    await waitFor(() => expect(input).toHaveValue(""));
    fireEvent.keyDown(input, { key: "Escape" });
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(parentKey).not.toHaveBeenCalled();
    expect(create).toHaveBeenCalledExactlyOnceWith("New task");
  });

  it("creates trimmed names with Enter and stays focused for the next item", async () => {
    const create = vi.fn().mockResolvedValue(undefined);
    render(<InlineAddRow label="Add task" onCreate={create} />);
    fireEvent.click(screen.getByRole("button", { name: "Add task" }));
    const input = screen.getByRole("textbox", { name: "Add task" });
    expect(input).toHaveFocus();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(create).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "  Ship portal  " } });
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(input).toHaveValue(""));
    expect(create).toHaveBeenCalledWith("Ship portal");
    expect(input).toHaveFocus();
    fireEvent.change(input, { target: { value: "Next task" } });
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(create).toHaveBeenCalledTimes(2));
  });

  it("closes on Escape without creating and never submits on blur", () => {
    const create = vi.fn();
    render(<InlineAddRow label="Add feature" onCreate={create} />);
    fireEvent.click(screen.getByRole("button", { name: "Add feature" }));
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "Draft" } });
    fireEvent.blur(input);
    expect(create).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: "Escape" });
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add feature" })).toHaveFocus();
  });

  it("retains a rejected draft and blocks duplicate pending submissions", async () => {
    let reject!: (reason: Error) => void;
    const create = vi.fn().mockImplementationOnce(() => new Promise<void>((_, fail) => { reject = fail; })).mockResolvedValue(undefined);
    render(<InlineAddRow label="Add task" onCreate={create} />);
    fireEvent.click(screen.getByRole("button", { name: "Add task" }));
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "Keep draft" } });
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(create).toHaveBeenCalledOnce();
    reject(new Error("Create unavailable"));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Create unavailable"));
    expect(input).toHaveValue("Keep draft");
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(input).toHaveValue(""));
    expect(create).toHaveBeenCalledTimes(2);
  });

  it("offers a full form independently and supports full-form-only creation", () => {
    const full = vi.fn();
    const { rerender } = render(<InlineAddRow label="Add bug" onCreate={vi.fn()} onOpenFullForm={full} fullFormLabel="Open full bug form" />);
    fireEvent.click(screen.getByRole("button", { name: "Open full bug form" }));
    expect(full).toHaveBeenCalledOnce();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    rerender(<InlineAddRow label="Add bug" onOpenFullForm={full} />);
    fireEvent.click(screen.getByRole("button", { name: "Add bug" }));
    expect(full).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("keeps the resting trigger and the editor on the shared row metrics", () => {
    render(<InlineAddRow label="Add task" onCreate={vi.fn()} />);
    const trigger = screen.getByRole("button", { name: "Add task" });
    const row = trigger.parentElement!;
    expect(row).toHaveClass("min-h-control-height-md", "px-3", "py-2");
    expect(row).toHaveClass("duration-(--duration-fast)", "ease-standard");
    fireEvent.click(trigger);
    expect(row.querySelector("input")).not.toBeNull();
    expect(row).toHaveClass("min-h-control-height-md", "px-3", "py-2");
  });

  it("allows a section header to control the editor without duplicating its trigger", () => {
    const change = vi.fn();
    render(<InlineAddRow label="Add task" onCreate={vi.fn()} isOpen onOpenChange={change} hideTrigger />);
    expect(screen.getByRole("textbox")).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Add task" })).not.toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Escape" });
    expect(change).toHaveBeenCalledWith(false);
  });
});
