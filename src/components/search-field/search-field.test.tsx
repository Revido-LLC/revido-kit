// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SearchField } from "./search-field";

afterEach(cleanup);

describe("SearchField", () => {
  it("is a searchbox that reports input and submits on Enter", () => {
    const onChange = vi.fn();
    const onSubmit = vi.fn();
    render(<SearchField aria-label="Search tasks" onChange={onChange} onSubmit={onSubmit} />);
    const input = screen.getByRole("searchbox", { name: "Search tasks" });
    expect(input).toHaveAttribute("placeholder", "Search");
    fireEvent.change(input, { target: { value: "invoice" } });
    expect(onChange).toHaveBeenCalledWith("invoice");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledWith("invoice");
  });

  it("clears with the clear button", () => {
    const onClear = vi.fn();
    render(<SearchField aria-label="Search" defaultValue="acme" onClear={onClear} />);
    fireEvent.click(screen.getByRole("button", { name: /clear/i }));
    expect(onClear).toHaveBeenCalled();
    expect(screen.getByRole("searchbox")).toHaveValue("");
  });
});

describe("SearchField shape", () => {
  it("defaults to the control radius", () => {
    const { container } = render(<SearchField aria-label="Search" />);
    const frame = container.querySelector("[role=group]")!;
    expect(frame).toHaveClass("rounded-control");
    expect(frame).not.toHaveClass("rounded-pill");
  });

  it("pill rounds the frame and the clear button", () => {
    const { container } = render(<SearchField aria-label="Search" shape="pill" defaultValue="x" />);
    expect(container.querySelector("[role=group]")).toHaveClass("rounded-pill");
    expect(screen.getByRole("button", { name: /clear/i })).toHaveClass("rounded-pill");
  });
});

it("makes room for the clear button on touch screens only while there is something to clear", () => {
  render(<SearchField aria-label="Search" defaultValue="acme" />);
  const room = screen.getByRole("button", { name: /clear/i }).parentElement!.parentElement!;
  expect(room).toHaveClass("pointer-coarse:grow-[999]", "pointer-coarse:group-data-[empty]/search:grow-0");
});
