// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Skeleton } from "./skeleton";

afterEach(cleanup);

describe("Skeleton", () => {
  it("is a hidden pulsing placeholder that stops under reduced motion", () => {
    const { container } = render(<Skeleton className="h-4 w-20" />);
    const el = container.querySelector('[data-slot="skeleton"]')!;
    expect(el.getAttribute("aria-hidden")).toBe("true");
    expect(el.className).toContain("animate-pulse");
    expect(el.className).toContain("motion-reduce:animate-none");
    expect(el.className).toContain("bg-background-active");
    expect(el.className).not.toContain("bg-background-sunken");
    expect(el.className).toContain("h-4");
  });

  it("lets className override the radius", () => {
    const { container } = render(<Skeleton className="rounded-pill" />);
    const el = container.querySelector('[data-slot="skeleton"]')!;
    expect(el.className).toContain("rounded-pill");
    expect(el.className).not.toContain("rounded-control");
  });
});
