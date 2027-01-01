// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./description-list.examples";

afterEach(cleanup);

describe("DescriptionList examples", () => {
  it("provides a compact preview with two pairs", () => {
    render(<>{meta.preview!()}</>);
    expect(screen.getAllByRole("term")).toHaveLength(2);
  });

  it("renders the settings card example with a connected badge and an external link", () => {
    render(<>{examples.find((example) => example.name === "In a settings card")!.render()}</>);
    expect(screen.getByText("Connected")).toBeInTheDocument();
    const link = screen.getByRole("link", { name: /Open in Tally/ });
    expect(link).toHaveAttribute("target", "_blank");
    expect(screen.getAllByRole("term")).toHaveLength(5);
  });

  it("shows long and empty values in the edge-case example", () => {
    render(<>{examples.find((example) => example.name === "Long and empty values")!.render()}</>);
    const details = screen.getAllByRole("definition");
    expect(details).toHaveLength(4);
    expect(within(details[1]!).getByText("—")).toBeInTheDocument();
    expect(details[3]).toHaveTextContent("0");
  });

  it("drives the playground with its controls", () => {
    render(<>{meta.playground!({ empty: true, long: true }, () => {})}</>);
    expect(screen.getAllByRole("definition").at(-1)).toHaveTextContent("None");
    expect(meta.playgroundCode!({ empty: false, long: false })).toContain("INT-PTL-374");
  });
});
