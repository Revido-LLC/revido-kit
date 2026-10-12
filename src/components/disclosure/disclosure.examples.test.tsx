// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./disclosure.examples";

afterEach(cleanup);

describe("Disclosure examples", () => {
  it("documents count-zero and disabled add actions in independent section headers", () => {
    render(examples.find((example) => example.name === "Collapsed empty default")!.render());
    expect(screen.getByLabelText("0 items")).toBeInTheDocument();
    expect(screen.getByText("No dependencies yet")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Dependencies/ })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("No dependencies yet")).not.toBeVisible();
    expect(screen.getAllByRole("button", { name: "Add dependency" })).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: /Dependencies/ }));
    expect(screen.getAllByRole("button", { name: "Add dependency" })).toHaveLength(2);
    cleanup();
    render(examples.find((example) => example.name === "Disabled add with reason")!.render());
    expect(screen.getByRole("button", { name: "Add evidence" })).toHaveAccessibleDescription("Only QA can add evidence.");
  });
  it("provides a compact, focused gallery preview", () => {
    render(<>{meta.preview!()}</>);
    expect(screen.getByRole("button", { name: /Tasks/ })).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Design the settings panel")).not.toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: /Tasks/ }));
    expect(screen.getByRole("button", { name: /Tasks/ })).toHaveAttribute("aria-expanded", "true");
  });
});
