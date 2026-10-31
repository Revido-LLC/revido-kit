// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EditableTitle } from "./editable-title";

afterEach(cleanup);

describe("EditableTitle", () => {
  it("keeps the title type scale consistent before and during editing", () => {
    render(<EditableTitle mode="clickToEdit" value="Alpha" onChange={() => {}} />);
    const restingTitle = screen.getByRole("button", { name: "Edit Alpha" });
    expect(restingTitle).toHaveClass("text-2xl");
    fireEvent.click(restingTitle);
    expect(screen.getByRole("textbox")).toHaveClass("text-2xl");
  });

  it("shows a button in click-to-edit and switches to a textarea on click", () => {
    const onChange = vi.fn();
    render(<EditableTitle mode="clickToEdit" value="Alpha" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Edit Alpha" }));
    const input = screen.getByRole("textbox");
    expect(input).toBeTruthy();
    fireEvent.change(input, { target: { value: "Beta" } });
    expect(onChange).toHaveBeenCalledWith("Beta");
  });

  it("keeps an always-on input in input mode", () => {
    render(<EditableTitle mode="input" value="Draft" onChange={() => {}} />);
    expect(screen.getByRole("textbox")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("blurs on Enter in click-to-edit", () => {
    const onBlur = vi.fn();
    render(<EditableTitle mode="clickToEdit" value="Alpha" onChange={() => {}} onBlur={onBlur} />);
    fireEvent.click(screen.getByRole("button"));
    const input = screen.getByRole("textbox");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onBlur).toHaveBeenCalled();
  });
});
