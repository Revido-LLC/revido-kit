// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { examples, meta } from "./avatar.examples";

afterEach(cleanup);

describe("Avatar examples", () => {
  it("provides a compact, focused gallery preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(container.querySelectorAll('[data-slot="avatar"]')).toHaveLength(4);
    expect(container.querySelector('[data-slot="example-matrix"]')).toBeNull();
    expect(screen.getByRole("img", { name: "Nora Lind" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Willow Clinic" })).toBeInTheDocument();
  });

  it("retains every shape and size in an accessible matrix", () => {
    render(<>{examples[0]!.render()}</>);
    const matrix = screen.getByRole("table", { name: "Avatar sizes and shapes" });
    expect(within(matrix).getAllByRole("rowheader")).toHaveLength(2);
    expect(within(matrix).getAllByRole("cell")).toHaveLength(12);
    expect(within(matrix).getAllByRole("img", { name: "Nora Lind" })).toHaveLength(6);
    expect(within(matrix).getAllByRole("img", { name: "Willow Clinic" })).toHaveLength(6);
  });

  // Docs sites, the agent docs and the component previews all render this example. A real missing file would send a
  // failing request from every one of them; an undecodable inline image fails the same way without leaving the page.
  it("shows the broken-image fallback without requesting a missing file", () => {
    const requested: string[] = [];
    const descriptor = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src")!;
    vi.spyOn(HTMLImageElement.prototype, "src", "set").mockImplementation(function (this: HTMLImageElement, value: string) {
      requested.push(value);
      descriptor.set!.call(this, value);
    });
    const setAttribute = HTMLImageElement.prototype.setAttribute;
    vi.spyOn(HTMLImageElement.prototype, "setAttribute").mockImplementation(function (this: HTMLImageElement, name: string, value: string) {
      if (name === "src") requested.push(value);
      setAttribute.call(this, name, value);
    });
    const example = examples.find((item) => item.name.toLowerCase().includes("fallback"))!;
    expect(example).toBeDefined();
    render(<>{example.render()}</>);
    expect(requested.length).toBeGreaterThan(0);
    for (const url of requested) expect(url, url).toMatch(/^data:/);
    vi.restoreAllMocks();
  });
});
