// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PropertyField } from "./property-field";
import { PropertyLink } from "./property-link";

afterEach(cleanup);

describe("PropertyLink", () => {
  it("marks only an unset link as empty", () => {
    const { container, rerender } = render(<PropertyLink label="Preview" value="" onChange={vi.fn()} />);
    expect(container.querySelector('[data-slot="property-link"]')).toHaveAttribute("data-empty", "true");
    expect(screen.getByRole("button", { name: "Edit Preview" })).toHaveAttribute("data-empty", "true");
    rerender(<PropertyLink label="Preview" value="https://example.com" onChange={vi.fn()} />);
    expect(container.querySelector('[data-slot="property-link"]')).not.toHaveAttribute("data-empty");
  });
  it("commits Enter and its resulting blur only once", () => {
    const onBlur = vi.fn();
    render(<PropertyLink label="Video link" value="https://example.com" onChange={vi.fn()} onBlur={onBlur} />);
    fireEvent.click(screen.getByRole("button", { name: "Edit Video link" }));
    const input = screen.getByRole("textbox", { name: "Video link" });
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.blur(input);
    expect(onBlur).toHaveBeenCalledExactlyOnceWith();
  });
  it("shows a short URL in a ghost rail value and opens a labelled editor", () => {
    const onChange = vi.fn();
    render(<PropertyField label="Preview link"><PropertyLink label="Preview link" value="https://preview.example.com/build/123" onChange={onChange} /></PropertyField>);
    const trigger = screen.getByRole("button", { name: "Edit Preview link" });
    expect(trigger).toHaveTextContent("preview.example.com/build/123");
    expect(trigger).toHaveClass("h-control-height-sm", "rounded-control", "justify-start");
    fireEvent.click(trigger);
    const input = screen.getByRole("textbox", { name: "Preview link" });
    expect(input).toHaveValue("https://preview.example.com/build/123");
    fireEvent.change(input, { target: { value: "https://new.example.com" } });
    expect(onChange).toHaveBeenCalledWith("https://new.example.com");
  });

  it("keeps branch names readable and disabled empty values cannot open an editor", () => {
    const { rerender } = render(<PropertyLink label="Branch/PR link" value="feature/rail" onChange={vi.fn()} />);
    expect(screen.getByRole("button")).toHaveTextContent("feature/rail");
    rerender(<PropertyLink label="Branch/PR link" value="" onChange={vi.fn()} isDisabled />);
    const trigger = screen.getByRole("button");
    expect(trigger).toHaveTextContent("Add link");
    expect(trigger).toBeDisabled();
    fireEvent.click(trigger);
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});
