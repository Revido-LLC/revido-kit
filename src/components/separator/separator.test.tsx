// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Separator } from "./separator";

afterEach(cleanup);

describe("Separator", () => {
  it("renders a horizontal hr by default", () => {
    const { container } = render(<Separator />);
    const el = container.querySelector('[data-slot="separator"]')!;
    expect(el.tagName).toBe("HR");
    expect(el.getAttribute("data-orientation")).toBe("horizontal");
    expect(el.className).toContain("border-border-strong");
    expect(el.className).not.toContain("border-border-subtle");
    expect(el.className).toContain("border-t");
  });

  it("renders a vertical separator with aria-orientation", () => {
    render(<Separator orientation="vertical" />);
    const el = screen.getByRole("separator");
    expect(el.getAttribute("aria-orientation")).toBe("vertical");
    expect(el.className).toContain("border-s");
  });
});
