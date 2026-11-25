// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { StepIndicator } from "./step-indicator";

afterEach(cleanup);

const STEPS = [
  { id: "addresses", label: "Addresses" },
  { id: "parcels", label: "Parcels" },
  { id: "carrier", label: "Carrier" },
  { id: "review", label: "Review" },
];

describe("StepIndicator", () => {
  it("marks done, current and next steps in one ordered list", () => {
    render(<StepIndicator steps={STEPS} currentStep="carrier" />);
    const nav = screen.getByRole("navigation", { name: "Progress" });
    const items = within(nav).getAllByRole("listitem");
    expect(items.map((item) => item.dataset.state)).toEqual(["done", "done", "current", "next"]);
    expect(items[2]).toHaveAttribute("aria-current", "step");
    expect(items[0]).toHaveTextContent("Addresses (Completed)");
    expect(items[3]).toHaveTextContent("Review (Not started)");
    expect(nav.querySelectorAll('[data-slot="step-indicator-connector"]')).toHaveLength(3);
    expect(nav.querySelector('[data-slot="step-indicator-caption"]')).toHaveTextContent("Step 3 of 4");
  });

  it("only makes done steps pressable when onStepPress is given", () => {
    const onStepPress = vi.fn();
    const { rerender } = render(<StepIndicator steps={STEPS} currentStep="carrier" />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    rerender(<StepIndicator steps={STEPS} currentStep="carrier" onStepPress={onStepPress} />);
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(2);
    fireEvent.click(buttons[1]!);
    expect(onStepPress).toHaveBeenCalledWith("parcels");
  });

  it("collapses non-current labels in a narrow container", () => {
    const { container } = render(<StepIndicator steps={STEPS} currentStep="parcels" />);
    const labels = [...container.querySelectorAll('[data-slot="step-indicator-step"]')].map(
      (item) => item.querySelector('[data-slot="step-indicator-marker"]')!.nextElementSibling!,
    );
    expect(labels.map((label) => label.classList.contains("@max-[32rem]/step-indicator:sr-only"))).toEqual([true, false, true, true]);
  });

  it("uses the Kit message catalog for its accessible copy", () => {
    render(
      <KitProvider messages={{ Progress: "Voortgang", Completed: "Voltooid", "Not started": "Niet gestart", "Step {current} of {total}": "Stap {current} van {total}" }}>
        <StepIndicator steps={STEPS} currentStep="parcels" />
      </KitProvider>,
    );
    const nav = screen.getByRole("navigation", { name: "Voortgang" });
    expect(nav).toHaveTextContent("Addresses (Voltooid)");
    expect(nav).toHaveTextContent("Carrier (Niet gestart)");
    expect(nav.querySelector('[data-slot="step-indicator-caption"]')).toHaveTextContent("Stap 2 van 4");
  });

  it("rejects a currentStep that is not a step", () => {
    expect(() => render(<StepIndicator steps={STEPS} currentStep="missing" />)).toThrow(/currentStep/);
  });
});
