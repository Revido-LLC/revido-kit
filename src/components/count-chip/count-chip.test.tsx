// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { CountChip } from "./count-chip";

afterEach(cleanup);

describe("CountChip", () => {
  it("caps at max, uses a solid readable attention tone and stays decorative by default", () => {
    const { container } = render(<CountChip count={128} tone="attention" />);
    const chip = container.firstElementChild!;
    expect(chip).toHaveTextContent("99+");
    expect(chip).toHaveClass("bg-primary", "text-primary-foreground", "text-2xs");
    expect(chip).toHaveAttribute("aria-hidden", "true");
  });
  it("formats with the locale, announces when asked and hides an empty overlay", () => {
    const { container, rerender } = render(<KitProvider motion={false} locale="nl-NL"><CountChip count={1234} max={9999} announce /></KitProvider>);
    expect(container.firstElementChild).toHaveTextContent("1.234");
    expect(container.firstElementChild).not.toHaveAttribute("aria-hidden");
    rerender(<CountChip count={0} overlay />);
    expect(container.firstElementChild).toBeNull();
    rerender(<CountChip count={4} overlay tone="attention" />);
    expect(container.firstElementChild).toHaveClass("absolute", "ring-2", "ring-background");
  });
});
