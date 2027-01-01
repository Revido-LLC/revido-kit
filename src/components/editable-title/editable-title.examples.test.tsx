// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./editable-title.examples";

afterEach(cleanup);

describe("EditableTitle examples", () => {
  it("provides a compact, focused gallery preview", () => {
    const { container } = render(<>{meta.preview!()}</>);
    expect(container.querySelector('[data-slot="editable-title"]')).toHaveClass("text-lg");
    fireEvent.click(screen.getByRole("button", { name: "Edit Willow rollout" }));
    const title = screen.getByRole("textbox", { name: "Project name" });
    fireEvent.change(title, { target: { value: "Willow launch" } });
    fireEvent.blur(title);
    expect(screen.getByRole("button", { name: "Edit Willow launch" })).toBeInTheDocument();
  });
});
