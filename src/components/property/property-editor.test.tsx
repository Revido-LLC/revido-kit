// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PropertyEditor } from "./property-editor";
import { PropertyField } from "./property-field";
import { TextField } from "../input/text-field";

afterEach(cleanup);

describe("PropertyEditor", () => {
  it("keeps a rich-text surface in the parent rail row and lets content grow", () => {
    const { container } = render(<PropertyField label="Steps"><PropertyEditor><TextField aria-label="Steps" multiline defaultValue="Open the portal" /></PropertyEditor></PropertyField>);
    const surface = container.querySelector('[data-slot="property-editor"]');
    expect(surface).toHaveClass("min-w-0", "flex-1", "overflow-y-auto");
    expect(surface).not.toHaveClass("min-h-control-compact", "max-h-control-compact", "focus-within:max-h-(--size-step-16)");
    expect(surface).toHaveClass("[&_.tiptap]:py-1.5", "[&_.tiptap]:gap-0", "[&_[data-slot=editor]_p]:leading-4!");
    const input = screen.getByRole("textbox", { name: "Steps" });
    act(() => input.focus());
    expect(input).toHaveFocus();
    fireEvent.change(input, { target: { value: "Updated steps" } });
    fireEvent.blur(input);
    expect(input).toHaveValue("Updated steps");
    expect(surface).toContainElement(input);
  });
});
