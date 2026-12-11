// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { ProgressRing } from "./progress-ring";
import { examples, meta } from "./progress-ring.examples";

afterEach(cleanup);

describe("ProgressRing examples", () => {
  it("registers metadata and renders every example cleanly", () => {
    expect(meta.component).toBe("ProgressRing");
    expect(meta.category).toBe("feedback");
    expect(meta.whenToUse.length).toBeGreaterThan(0);
    expect(meta.whenNotToUse.length).toBeGreaterThan(0);
    for (const example of examples) {
      expect(example.description?.trim()).toBeTruthy();
      const view = render(example.render());
      expect(view.container.querySelector('[data-slot="progress-ring"]')).not.toBeNull();
      view.unmount();
    }
  });
});

describe("ProgressRing", () => {
  it("renders a React Aria progressbar with localized default label and tabular percentage", () => {
    render(<ProgressRing value={72} />);
    const bar = screen.getByRole("progressbar", { name: "Progress" });
    expect(bar).toHaveAttribute("aria-valuenow", "72");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
    expect(bar).toHaveAttribute("data-slot", "progress-ring");
    expect(bar).toHaveAttribute("data-shape", "circle");
    expect(bar).toHaveAttribute("data-tone", "primary");
    expect(bar).toHaveAttribute("data-percentage", "72");
    expect(bar).toHaveTextContent("72%");
    expect(bar.querySelector('[data-slot="progress-ring-value"]')).toHaveClass("tabular-nums");
  });

  it("supports KitProvider message overrides", () => {
    render(
      <KitProvider messages={{ Progress: "Progreso" }}>
        <ProgressRing value={45} />
      </KitProvider>,
    );
    expect(screen.getByRole("progressbar", { name: "Progreso" })).toBeInTheDocument();
  });

  it("supports half-circle arc shape, sizes, explicit valueText, and caption", () => {
    const { rerender, container } = render(
      <ProgressRing value={72} shape="arc" size="lg" tone="success" valueText="18 / 25" caption="Seats used" label="Seat quota" />,
    );
    const bar = screen.getByRole("progressbar", { name: "Seat quota" });
    expect(bar).toHaveAttribute("data-shape", "arc");
    expect(bar).toHaveAttribute("data-tone", "success");
    expect(bar).toHaveTextContent("18 / 25");
    expect(bar).toHaveTextContent("Seats used");
    const arcFill = container.querySelector('[data-slot="progress-ring-fill"]')!;
    expect(arcFill.tagName.toLowerCase()).toBe("path");
    expect(arcFill).toHaveAttribute("stroke-dashoffset", "28");

    rerender(<ProgressRing value={40} size="sm" label="Inline ring" />);
    expect(screen.getByRole("progressbar", { name: "Inline ring" })).toHaveTextContent("40%");
  });

  it("clamps non-finite, negative, over-max, and degenerate ranges without emitting NaN", () => {
    const cases = [
      { value: Number.NaN, min: 0, max: 100, expectedPct: "0", expectedOffset: "100" },
      { value: -15, min: 0, max: 100, expectedPct: "0", expectedOffset: "100" },
      { value: 140, min: 0, max: 100, expectedPct: "100", expectedOffset: "0" },
      { value: 50, min: 50, max: 50, expectedPct: "0", expectedOffset: "100" },
    ] as const;

    for (const c of cases) {
      const { container, unmount } = render(<ProgressRing value={c.value} min={c.min} max={c.max} label="Quota" />);
      const bar = screen.getByRole("progressbar", { name: "Quota" });
      expect(bar).toHaveAttribute("data-percentage", c.expectedPct);
      expect(bar).toHaveTextContent(`${c.expectedPct}%`);
      const fill = container.querySelector('[data-slot="progress-ring-fill"]')!;
      expect(fill).toHaveAttribute("stroke-dashoffset", c.expectedOffset);
      expect(container.innerHTML).not.toContain("NaN");
      unmount();
    }
  });
});
