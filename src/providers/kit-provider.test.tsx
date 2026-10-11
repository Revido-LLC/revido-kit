// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { Inbox } from "lucide-react";
import { afterEach, describe, expect, it } from "vitest";
import { KitProvider } from "./kit-provider";

afterEach(cleanup);

describe("KitProvider", () => {
  it("defaults raw lucide icons to 16px with a crisp 1.5px stroke", () => {
    const { container } = render(<KitProvider><Inbox /></KitProvider>);
    const icon = container.querySelector("svg")!;
    expect(icon).toHaveAttribute("width", "16");
    expect(icon).toHaveAttribute("height", "16");
    expect(icon).toHaveAttribute("stroke-width", "1.5");
    expect(icon.querySelector("[vector-effect='non-scaling-stroke']")).not.toBeNull();
  });

  it("preserves CSS sizing and explicit per-icon overrides", () => {
    const { container } = render(
      <KitProvider locale="en-US" navigate={() => {}}>
        <Inbox className="size-6" />
        <Inbox size={20} strokeWidth={1.75} />
      </KitProvider>,
    );
    const [cssSized, explicit] = container.querySelectorAll("svg");
    expect(cssSized).toHaveClass("size-6");
    expect(cssSized).toHaveAttribute("stroke-width", "1.5");
    expect(explicit).toHaveAttribute("width", "20");
    expect(explicit).toHaveAttribute("stroke-width", "1.75");
  });

  it("does not change lucide defaults outside the provider", () => {
    const { container } = render(<Inbox />);
    expect(container.querySelector("svg")).toHaveAttribute("stroke-width", "2");
  });
});
