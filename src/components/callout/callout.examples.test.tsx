// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./callout.examples";

afterEach(cleanup);
describe("Callout examples", () => {
  it("provides one compact message for the gallery", () => {
    render(<>{meta.preview!()}</>);
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByRole("status")).toHaveAttribute("data-density", "compact");
    expect(screen.getByText("Preview saved.")).toBeInTheDocument();
    expect(screen.getByText("Preview saved.").closest('[data-slot="callout-header"]')).not.toBeNull();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
  it("documents every tone, title-free context and compact messages", () => {
    render(<>{examples[0]!.render()}</>);
    expect(screen.getAllByRole("status")).toHaveLength(4);
    expect(screen.getByRole("alert")).toHaveAttribute("data-tone", "danger");
    expect(meta.status).toBe("stable");
    render(<>{examples[1]!.render()}</>);
    expect(screen.getByText("Preview link saved.").closest('[data-slot="callout"]')).toHaveAttribute("data-density", "compact");
  });
  it("demonstrates real dismissal without app context", () => {
    render(<>{examples[2]!.render()}</>);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss message" }));
    expect(screen.queryByRole("status")).toBeNull();
  });
  it("shows a long title wrapping beside actions in a narrow container", () => {
    const { container } = render(<>{examples.find(({ name }) => name === "Long title in a narrow container")!.render()}</>);
    const title = container.querySelector('[data-slot="callout-header"] [id]')!;
    expect(title.className).not.toMatch(/\btruncate\b/);
    expect(title.textContent!.length).toBeGreaterThan(60);
    expect(screen.getAllByRole("status")).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "Review" })).toHaveLength(2);
  });
  it("shows dismiss, collapse and actions as one control group in a narrow container", () => {
    const { container } = render(<>{examples.find(({ name }) => name === "Narrow container with every control")!.render()}</>);
    const callout = within(container).getByRole("status");
    const controls = callout.querySelector('[data-slot="callout-controls"]')!;
    expect(controls).toHaveClass("@max-sm/callout:basis-full");
    expect(within(controls as HTMLElement).getAllByRole("button").map((b) => b.getAttribute("aria-label") ?? b.textContent)).toEqual(["Not now", "Review", "Show details", "Dismiss message"]);
  });
  it("reveals the real checklist states from the collapsed transition summary", () => {
    render(<>{examples.find(({ name }) => name === "Transition requirements · collapsed")!.render()}</>);
    expect(screen.getAllByText("3/5")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Show details" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("button", { name: "Add Preview link" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add Evidence" })).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "To do" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Show details" }));
    expect(screen.getByRole("button", { name: "Hide details" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "3 done" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("img", { name: "Missing" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Blocked" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Optional" })).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: "Done" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "3 done" }));
    expect(screen.getByRole("button", { name: "3 done" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("img", { name: "Done" })).toHaveLength(3);
    expect(screen.getByText("Video walkthrough")).toBeInTheDocument();
  });
  it("starts the expanded transition example open and returns to its summary", () => {
    render(<>{examples.find(({ name }) => name === "Transition requirements · expanded")!.render()}</>);
    expect(screen.getAllByText("3/5")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Hide details" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("list", { name: "To do" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "3 done" })).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(screen.getByRole("button", { name: "Hide details" }));
    expect(screen.getByRole("button", { name: "Show details" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("list", { name: "To do" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "3 done" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add Preview link" })).toBeInTheDocument();
    expect(screen.getAllByText("3/5")).toHaveLength(1);
  });
});

describe("Callout tone matrix", () => {
  it("labels all five feedback tones and preserves the danger alert", () => {
    const { container } = render(examples.find(({ name }) => name === "Tones")!.render());
    const matrix = screen.getByRole("table", { name: "Callout tones" });
    expect(within(matrix).getAllByRole("rowheader").map((row) => row.textContent)).toEqual(["neutral", "info", "success", "warning", "danger"]);
    expect(within(matrix).getAllByRole("cell")).toHaveLength(5);
    expect(within(matrix).getByRole("alert")).toHaveAttribute("data-tone", "danger");
    expect(container.querySelector(".flex-wrap:not([data-slot=callout-header])")).toBeNull();
  });
  it("shows the banner layout collapsed at full width and expanded in a narrow container", () => {
    const { container } = render(<>{examples.find(({ name }) => name === "Banner layout")!.render()}</>);
    const banners = within(container).getAllByRole("status");
    expect(banners).toHaveLength(2);
    for (const banner of banners) {
      expect(banner).toHaveAttribute("data-layout", "banner");
      expect(banner.querySelector('[data-slot="callout-lead"] [data-slot="badge"]')).toHaveTextContent("View only");
    }
    expect(within(banners[0]!).getByRole("button", { name: "Show details" })).toHaveAttribute("aria-expanded", "false");
    expect(within(banners[1]!).getByRole("button", { name: "Hide details" })).toHaveAttribute("aria-expanded", "true");
  });
});
