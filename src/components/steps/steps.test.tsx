// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { Steps } from "./steps";

afterEach(cleanup);

const STEPS = [
  { id: "addresses", label: "Addresses" },
  { id: "parcels", label: "Parcels" },
  { id: "carrier", label: "Carrier" },
  { id: "review", label: "Review" },
];

describe("Steps", () => {
  it("marks done, current and next steps in one ordered list", () => {
    render(<Steps steps={STEPS} currentStep="carrier" />);
    const nav = screen.getByRole("navigation", { name: "Progress" });
    const items = within(nav).getAllByRole("listitem");
    expect(items.map((item) => item.dataset.state)).toEqual(["done", "done", "current", "next"]);
    expect(items[2]).toHaveAttribute("aria-current", "step");
    expect(items[0]).toHaveTextContent("Addresses (Completed)");
    expect(items[3]).toHaveTextContent("Review (Not started)");
    expect(nav.querySelectorAll('[data-slot="steps-connector"]')).toHaveLength(3);
    expect(nav.querySelector('[data-slot="steps-caption"]')).toHaveTextContent("Step 3 of 4");
  });

  it("only makes done steps pressable when onStepPress is given", () => {
    const onStepPress = vi.fn();
    const { rerender } = render(<Steps steps={STEPS} currentStep="carrier" />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    rerender(<Steps steps={STEPS} currentStep="carrier" onStepPress={onStepPress} />);
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(2);
    expect(buttons[0]).toHaveClass(
      "hover:bg-background-hover",
      "pressed:bg-background-active",
      "duration-(--duration-fast)",
      "ease-standard",
      "motion-reduce:transition-none",
    );
    fireEvent.click(buttons[1]!);
    expect(onStepPress).toHaveBeenCalledWith("parcels");
  });

  it("collapses non-current labels in a narrow container", () => {
    const { container } = render(<Steps steps={STEPS} currentStep="parcels" />);
    const labels = [...container.querySelectorAll('[data-slot="steps-step"]')].map(
      (item) => item.querySelector('[data-slot="steps-marker"]')!.nextElementSibling!,
    );
    expect(labels.map((label) => label.classList.contains("@max-[32rem]/steps:sr-only"))).toEqual([true, false, true, true]);
  });

  it("lets the current step take its own width in a narrow container instead of sharing it", () => {
    const { container } = render(<Steps steps={STEPS} currentStep="addresses" />);
    const items = [...container.querySelectorAll('[data-slot="steps-step"]')];
    expect(items[0]).toHaveClass("@max-[32rem]/steps:flex-none", "@max-[32rem]/steps:max-w-full", "shrink-0");
    expect(items[1]).not.toHaveClass("@max-[32rem]/steps:flex-none");
    expect(items[1]).toHaveClass("flex-1");
  });

  it("uses the Kit message catalog for its accessible copy", () => {
    render(
      <KitProvider messages={{ Progress: "Voortgang", Completed: "Voltooid", "Not started": "Niet gestart", "Step {current} of {total}": "Stap {current} van {total}" }}>
        <Steps steps={STEPS} currentStep="parcels" />
      </KitProvider>,
    );
    const nav = screen.getByRole("navigation", { name: "Voortgang" });
    expect(nav).toHaveTextContent("Addresses (Voltooid)");
    expect(nav).toHaveTextContent("Carrier (Niet gestart)");
    expect(nav.querySelector('[data-slot="steps-caption"]')).toHaveTextContent("Stap 2 van 4");
  });

  it("rejects a currentStep that is not a step", () => {
    expect(() => render(<Steps steps={STEPS} currentStep="missing" />)).toThrow(/currentStep/);
  });
});
