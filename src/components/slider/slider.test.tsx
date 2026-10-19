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
});
