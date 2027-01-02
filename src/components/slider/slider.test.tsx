// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Slider } from "./slider";

afterEach(cleanup);

describe("Slider", () => {
  it("renders one thumb per value and reports arrays through onValueChange (Radix API)", () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    render(
      <Slider
        aria-label="Budget"
        defaultValue={[20, 80]}
        max={100}
        step={10}
        onValueChange={onValueChange}
        onValueCommit={onValueCommit}
      />,
    );
    const thumbs = screen.getAllByRole("slider");
    expect(thumbs).toHaveLength(2);
    expect(thumbs[0]).toHaveValue("20");
    fireEvent.keyDown(thumbs[0]!, { key: "ArrowRight" });
    fireEvent.keyUp(thumbs[0]!, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith([30, 80]);
    expect(onValueCommit).toHaveBeenLastCalledWith([30, 80]);
  });

  it("keeps a number value a number for onChange and shows the value", () => {
    const onChange = vi.fn();
    render(<Slider label="Zoom" showValue defaultValue={40} onChange={onChange} />);
    const thumb = screen.getByRole("slider", { name: "Zoom" });
    fireEvent.keyDown(thumb, { key: "ArrowLeft" });
    expect(onChange).toHaveBeenLastCalledWith(39);
    expect(screen.getByText("39")).toBeInTheDocument();
  });

  it("defaults to one thumb at min and honours disabled", () => {
    render(<Slider aria-label="Level" disabled />);
    const thumb = screen.getByRole("slider");
    expect(thumb).toHaveValue("0");
    expect(thumb).toBeDisabled();
  });

  it("shows grab and grabbing cursors on the thumb", () => {
    const { container } = render(<Slider aria-label="Level" />);
    const thumb = container.querySelector('[data-slot="slider-thumb"]')!;
    expect(thumb.className).toContain("cursor-grab");
    expect(thumb.className).toContain("dragging:cursor-grabbing");
  });

  it("centres horizontal and vertical thumbs on their tracks", () => {
    const { container, rerender } = render(<Slider aria-label="Horizontal" />);
    const horizontal = container.querySelector('[data-slot="slider-thumb"]')!;
    expect(horizontal.className).toContain("top-1/2");
    expect(horizontal.className).not.toContain("top-0");

    rerender(<Slider aria-label="Vertical" orientation="vertical" />);
    const vertical = container.querySelector('[data-slot="slider-thumb"]')!;
    expect(vertical.className).toContain("left-1/2");
    expect(vertical.className).not.toContain("left-0");
  });
});

describe("Slider valueFormat", () => {
  const pixels = (value: number) => `${value} px`;

  it("writes what Intl cannot, next to the label and for screen readers", () => {
    render(<Slider label="Width" showValue defaultValue={40} valueFormat={pixels} />);
    const thumb = screen.getByRole("slider", { name: "Width" });
    expect(screen.getByRole("status")).toHaveTextContent("40 px");
    expect(thumb).toHaveAttribute("aria-valuetext", "40 px");
    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    expect(screen.getByRole("status")).toHaveTextContent("41 px");
    expect(thumb).toHaveAttribute("aria-valuetext", "41 px");
  });

  it("writes both ends of a range and wins over formatOptions", () => {
    render(<Slider label="Width" showValue defaultValue={[20, 80]} formatOptions={{ style: "percent" }} valueFormat={pixels} />);
    expect(screen.getByRole("status")).toHaveTextContent("20 px – 80 px");
    expect(screen.getAllByRole("slider").map((thumb) => thumb.getAttribute("aria-valuetext"))).toEqual(["20 px", "80 px"]);
  });

  it("leaves formatOptions as they were without it", () => {
    render(<Slider label="Share" showValue defaultValue={0.4} max={1} step={0.1} formatOptions={{ style: "percent" }} />);
    expect(screen.getByRole("status")).toHaveTextContent("40%");
    expect(screen.getByRole("status")).not.toHaveAttribute("dir");
  });
});
