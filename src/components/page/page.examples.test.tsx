// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PageBar } from "./page-bar";
import { PageProvider } from "./page-context";
import { meta } from "./page.examples";

afterEach(cleanup);

describe("Page preview", () => {
  it("renders one compact sample inside the overview card", () => {
    expect(meta.preview).toBeTypeOf("function");
    const { container } = render(<div className="w-(--size-step-80) p-4">{meta.preview!()}</div>);
    expect(screen.getByRole("heading", { name: "Deals", level: 1 })).toBeInTheDocument();
    expect(container.querySelectorAll("li")).toHaveLength(1);
    expect(screen.getByText("Acme portal")).toBeInTheDocument();
    expect(container.querySelector("table, [role=table], .overflow-x-scroll")).not.toBeInTheDocument();
  });
});


describe("Page preview title isolation", () => {
  it("keeps its title separate from a surrounding application page", () => {
    render(<PageProvider><PageBar crumbs={[{ label: "Design" }]} />{meta.preview!()}</PageProvider>);
    expect(screen.getByRole("heading", { name: "Design", level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Deals", level: 1 })).toBeInTheDocument();
  });
});
