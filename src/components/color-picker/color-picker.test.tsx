// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ColorPicker } from "./color-picker";

afterEach(cleanup);

function ControlledPicker({ onChange = () => {} }: { onChange?: (hex: string) => void }) {
  const [value, setValue] = useState("#4460E6");
  return <ColorPicker aria-label="Brand color" value={value} presets={["#4460E6", "#16A34A"]} onChange={(hex) => { setValue(hex); onChange(hex); }} />;
}

describe("ColorPicker", () => {
  it("opens a Kit popover with an area, hue slider and hex field", () => {
    render(<ControlledPicker />);
    const trigger = screen.getByRole("button", { name: "Brand color" });
    expect(trigger.closest('[data-slot="color-picker"]')).toBeInTheDocument();
    expect(trigger).toHaveClass("rounded-control", "focus-visible:ring-3", "focus-visible:ring-ring/28");
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Brand color" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    // React Aria hides the inactive area channel from screen readers until
    // keyboard interaction, while keeping both range inputs available.
    expect(within(dialog).getAllByRole("slider", { hidden: true })).toHaveLength(3);
    expect(within(dialog).getByRole("slider", { name: "Hue" })).toBeInTheDocument();
    expect(within(dialog).getByRole("textbox", { name: "Hex" })).toHaveValue("#4460E6");
    expect(dialog.closest('[data-slot="popover"]')).toHaveClass("bg-popover", "z-popover");
  });

  it("commits a hex field edit as a hex string and keeps the picker open", () => {
    const onChange = vi.fn();
    render(<ControlledPicker onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Brand color" }));
    const field = screen.getByRole("textbox", { name: "Hex" });
    fireEvent.change(field, { target: { value: "#16a34a" } });
    fireEvent.blur(field);
    expect(onChange).toHaveBeenLastCalledWith("#16A34A");
    expect(field).toHaveValue("#16A34A");
    expect(screen.getByRole("dialog", { name: "Brand color" })).toBeInTheDocument();
  });

  it("can be disabled and reports opening and closing", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<ColorPicker aria-label="Text color" value="#000000" onChange={() => {}} isDisabled />);
    expect(screen.getByRole("button", { name: "Text color" })).toBeDisabled();
    rerender(<ColorPicker aria-label="Text color" value="#000000" onChange={() => {}} onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Text color" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Hex" }), { key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("selects a preset through the swatch picker", () => {
    const onChange = vi.fn();
    render(<ControlledPicker onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Brand color" }));
    fireEvent.click(screen.getByRole("option", { name: "Use #16A34A" }));
    expect(onChange).toHaveBeenLastCalledWith("#16A34A");
    expect(screen.getByRole("textbox", { name: "Hex" })).toHaveValue("#16A34A");
  });

  it("rejects an incomplete hex edit", () => {
    const onChange = vi.fn();
    render(<ControlledPicker onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Brand color" }));
    const field = screen.getByRole("textbox", { name: "Hex" });
    fireEvent.change(field, { target: { value: "#12" } });
    fireEvent.blur(field);
    expect(onChange).not.toHaveBeenCalled();
    expect(field).toHaveValue("#4460E6");
  });

  it("reflects a controlled value change without closing the popover", () => {
    const onChange = vi.fn();
    const { rerender } = render(<ColorPicker aria-label="Brand color" value="#4460E6" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Brand color" }));
    rerender(<ColorPicker aria-label="Brand color" value="#7C3AED" onChange={onChange} />);
    expect(screen.getByRole("textbox", { name: "Hex" })).toHaveValue("#7C3AED");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("closes on Escape", async () => {
    render(<ControlledPicker />);
    fireEvent.click(screen.getByRole("button", { name: "Brand color" }));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("adjusts hue and the color area with arrow keys and emits hex", () => {
    const onChange = vi.fn();
    render(<ControlledPicker onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Brand color" }));
    fireEvent.keyDown(screen.getByRole("slider", { name: "Hue" }), { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledWith(expect.stringMatching(/^#[0-9A-F]{6}$/));
    const hueHex = onChange.mock.lastCall![0];
    onChange.mockClear();
    fireEvent.keyDown(screen.getByRole("slider", { name: "Saturation and brightness, Color picker" }), { key: "ArrowLeft" });
    expect(onChange).toHaveBeenCalledWith(expect.stringMatching(/^#[0-9A-F]{6}$/));
    expect(onChange.mock.lastCall![0]).not.toBe(hueHex);
  });

  it("retains the chosen hue while brightness is zero", () => {
    const onChange = vi.fn();
    render(<ColorPicker aria-label="Brand color" value="#000000" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Brand color" }));
    const hue = screen.getByRole("slider", { name: "Hue" });
    fireEvent.keyDown(hue, { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith("#000000");
    expect(hue).toHaveValue("1");
    fireEvent.keyDown(hue, { key: "ArrowRight" });
    expect(hue).toHaveValue("2");
  });
});

it("does not cut off the area to press of its trigger on touch screens", () => {
  render(<ControlledPicker />);
  const trigger = screen.getByRole("button", { name: "Brand color" });
  expect(trigger).toHaveClass("relative", "pointer-coarse:after:inset-[min(0px,calc((100%_-_var(--size-step-11))/2))]");
  expect(trigger).not.toHaveClass("overflow-hidden");
});

it("shows its controls in the page with inline, under one name", () => {
  const onChange = vi.fn();
  render(<ColorPicker inline aria-label="Brand color" value="#4460E6" presets={["#16A34A"]} onChange={onChange} />);
  const group = screen.getByRole("group", { name: "Brand color" });
  expect(screen.queryByRole("button")).toBeNull();
  expect(within(group).getByRole("textbox", { name: "Hex" })).toHaveValue("#4460E6");
  fireEvent.keyDown(within(group).getByRole("slider", { name: "Hue" }), { key: "ArrowRight" });
  expect(onChange).toHaveBeenLastCalledWith(expect.stringMatching(/^#[0-9A-F]{6}$/));
  fireEvent.click(within(group).getByRole("option", { name: "Use #16A34A" }));
  expect(onChange).toHaveBeenLastCalledWith("#16A34A");
});

it("disables every control with inline", () => {
  const onChange = vi.fn();
  render(<ColorPicker inline isDisabled aria-label="Brand color" value="#4460E6" presets={["#16A34A"]} onChange={onChange} />);
  for (const slider of screen.getAllByRole("slider", { hidden: true })) expect(slider).toBeDisabled();
  expect(screen.getByRole("textbox", { name: "Hex" })).toBeDisabled();
  fireEvent.click(screen.getByRole("option", { name: "Use #16A34A" }));
  expect(onChange).not.toHaveBeenCalled();
});

it("gives each preset 44px to press on touch screens, apart from the next", () => {
  render(<ColorPicker inline aria-label="Brand color" value="#4460E6" presets={["#16A34A"]} onChange={() => {}} />);
  expect(screen.getByRole("option")).toHaveClass("relative", "pointer-coarse:after:inset-[min(0px,calc((100%_-_var(--size-step-11))/2))]");
  expect(screen.getByRole("listbox")).toHaveClass("pointer-coarse:gap-5");
});
