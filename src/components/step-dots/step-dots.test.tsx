// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { StepDots } from "./step-dots";
import { examples, meta } from "./step-dots.examples";

afterEach(cleanup);

describe("StepDots examples", () => {
  it("registers metadata and renders every example cleanly", () => {
    expect(meta.component).toBe("StepDots");
    expect(meta.category).toBe("navigation");
    expect(meta.keyboard?.length).toBeGreaterThan(0);
    expect(meta.whenToUse.length).toBeGreaterThan(0);
    expect(meta.whenNotToUse.length).toBeGreaterThan(0);
    for (const example of examples) {
      expect(example.description?.trim()).toBeTruthy();
      const view = render(example.render());
      expect(view.container.querySelector('[data-slot="step-dots"]')).not.toBeNull();
      view.unmount();
    }
  });
});

describe("StepDots", () => {
  it("renders roving-focus step buttons and omits output when count <= 1", () => {
    const { container, rerender } = render(<StepDots count={1} />);
    expect(container.querySelector('[data-slot="step-dots"]')).toBeNull();

    rerender(<StepDots count={4} />);
    const nav = screen.getByRole("navigation", { name: "Steps" });
    expect(nav).toHaveAttribute("data-slot", "step-dots");
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(4);
    expect(buttons[0]).toHaveAttribute("aria-current", "step");
    expect(buttons[0]).toHaveAttribute("tabindex", "0");
    expect(buttons[1]).not.toHaveAttribute("aria-current");
    expect(buttons[1]).toHaveAttribute("tabindex", "-1");
  });

  it("supports uncontrolled clicks, controlled callbacks, and LTR keyboard navigation", () => {
    const onStepChange = vi.fn();
    render(<StepDots count={4} defaultStep={1} onStepChange={onStepChange} />);
    const buttons = screen.getAllByRole("button");

    fireEvent.click(buttons[2]!);
    expect(onStepChange).toHaveBeenCalledWith(3);
    expect(buttons[2]).toHaveAttribute("aria-current", "step");
    expect(buttons[2]).toHaveAttribute("tabindex", "0");

    fireEvent.keyDown(buttons[2]!, { key: "ArrowRight" });
    expect(onStepChange).toHaveBeenLastCalledWith(4);
    expect(buttons[3]).toHaveFocus();

    fireEvent.keyDown(buttons[3]!, { key: "Home" });
    expect(onStepChange).toHaveBeenLastCalledWith(1);
    expect(buttons[0]).toHaveFocus();

    fireEvent.keyDown(buttons[0]!, { key: "End" });
    expect(onStepChange).toHaveBeenLastCalledWith(4);
    expect(buttons[3]).toHaveFocus();
  });

  it("guards the inactive dot hover behind the enabled group and honors reduced motion", () => {
    const { rerender } = render(<StepDots count={3} defaultStep={2} />);
    const buttons = screen.getAllByRole("button");
    const mark = buttons[0]!.querySelector('[data-slot="step-dots-mark"]');
    expect(buttons[0]).toHaveClass("group");
    expect(mark).toHaveClass(
      "group-enabled:hover:bg-foreground-quaternary",
      "duration-(--duration-fast)",
      "ease-standard",
      "motion-reduce:transition-none",
    );
    expect(buttons[1]!.querySelector('[data-slot="step-dots-mark"]')).not.toHaveClass("group-enabled:hover:bg-foreground-quaternary");
    rerender(<StepDots count={3} defaultStep={2} isDisabled />);
    for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
  });

  it("flips ArrowLeft and ArrowRight in RTL and supports KitProvider localization", () => {
    const onStepChange = vi.fn();
    render(
      <KitProvider locale="ar" messages={{ Steps: "الخطوات", "Step {current} of {total}": "خطوة {current} من {total}" }}>
        <StepDots count={3} defaultStep={1} onStepChange={onStepChange} />
      </KitProvider>,
    );
    expect(screen.getByRole("navigation", { name: "الخطوات" })).toBeInTheDocument();
    const first = screen.getByRole("button", { name: "خطوة 1 من 3" });

    fireEvent.keyDown(first, { key: "ArrowLeft" });
    expect(onStepChange).toHaveBeenLastCalledWith(2);

    const second = screen.getByRole("button", { name: "خطوة 2 من 3" });
    fireEvent.keyDown(second, { key: "ArrowRight" });
    expect(onStepChange).toHaveBeenLastCalledWith(1);
  });
});
