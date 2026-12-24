// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { Inbox } from "lucide-react";
import { m, MotionGlobalConfig } from "motion/react";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { KitProvider } from "./kit-provider";

beforeAll(() => {
  MotionGlobalConfig.skipAnimations = true;
});
afterAll(() => {
  MotionGlobalConfig.skipAnimations = false;
});
afterEach(cleanup);

/** An `m` element that only reaches opacity 1 when LazyMotion features are loaded. */
const Fade = () => <m.div data-testid="fade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} />;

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

  it("sets up LazyMotion so the Kit's m components animate", async () => {
    render(<KitProvider><Fade /></KitProvider>);
    await waitFor(() => expect(screen.getByTestId("fade").style.opacity).toBe("1"));
  });

  it("leaves motion to the app with motion={false}", async () => {
    render(<KitProvider motion={false}><Fade /></KitProvider>);
    // Give a lazy feature load the same chance it gets in the test above.
    await new Promise((resolve) => setTimeout(resolve, 50));
    // Motion 15 starts a hidden element at 0.001 instead of 0, so that browsers count it as painted.
    expect(["0", "0.001"]).toContain(screen.getByTestId("fade").style.opacity);
  });
});
