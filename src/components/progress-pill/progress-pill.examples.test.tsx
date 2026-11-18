// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./progress-pill.examples";

afterEach(cleanup);

describe("ProgressPill preview", () => {
  it("renders one compact sample inside the overview card", () => {
    expect(meta.preview).toBeTypeOf("function");
    const { container } = render(<div className="w-(--size-step-80) p-4">{meta.preview!()}</div>);
    expect(screen.getByRole("progressbar", { name: "Progress" })).toHaveAttribute("aria-valuenow", "42");
    expect(container.querySelectorAll('[data-slot="progress-pill"]')).toHaveLength(1);
    expect(container.querySelector("table, [role=table], .flex-wrap, .overflow-x-auto, .overflow-x-scroll")).not.toBeInTheDocument();
  });

  it("aligns progress tones and boundary values with their labels", () => {
    render(examples.find((example) => example.name === "Tones")!.render());
    const tones = screen.getByRole("table", { name: "ProgressPill tones" });
    for (const [tone, value] of [["primary", "42"], ["success", "100"], ["warning", "25"]]) {
      const row = within(tones).getByRole("rowheader", { name: tone }).parentElement!;
      expect(within(row).getByRole("progressbar")).toHaveAttribute("data-tone", tone);
      expect(within(row).getByRole("progressbar")).toHaveAttribute("aria-valuenow", value);
    }
    render(examples.find((example) => example.name === "Zero and complete")!.render());
    const boundaries = screen.getByRole("table", { name: "ProgressPill completion states" });
    expect(within(boundaries).getAllByRole("progressbar").map((bar) => bar.getAttribute("aria-valuenow"))).toEqual(["0", "100"]);
  });
});
