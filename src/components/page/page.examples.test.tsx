// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PageBar } from "./page-bar";
import { PageProvider } from "./page-context";
import { examples, meta } from "./page.examples";

afterEach(cleanup);

describe("Page preview", () => {
  it("renders one compact sample inside the overview card", () => {
    expect(meta.preview).toBeTypeOf("function");
    const { container } = render(<div className="w-(--size-step-80) p-4">{meta.preview!()}</div>);
    // The sample sits inside a documentation page, which already has its h1 and banner.
    expect(screen.getByRole("heading", { name: "Deals", level: 2 })).toBeInTheDocument();
    expect(screen.queryByRole("banner")).not.toBeInTheDocument();
    expect(container.querySelectorAll("li")).toHaveLength(1);
    expect(screen.getByText("Willow portal")).toBeInTheDocument();
    expect(container.querySelector("table, [role=table], .overflow-x-scroll")).not.toBeInTheDocument();
  });
});


describe("Page preview title isolation", () => {
  it("keeps its title separate from a surrounding application page", () => {
    render(<PageProvider><PageBar crumbs={[{ label: "Design" }]} />{meta.preview!()}</PageProvider>);
    expect(screen.getByRole("heading", { name: "Design", level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Deals", level: 2 })).toBeInTheDocument();
    expect(screen.getAllByRole("banner")).toHaveLength(1);
  });
});

describe("Large page title example", () => {
  it("renders the title and its trail at the large size", () => {
    const example = examples.find((entry) => entry.name === "Large page title");
    expect(example).toBeDefined();
    render(<>{example!.render()}</>);
    expect(screen.getByRole("heading", { name: "My details", level: 4 })).toHaveClass("text-xl", "font-semibold");
    expect(screen.getByRole("link", { name: "Settings" }).closest("ol")).toHaveClass("text-xl");
  });
});
