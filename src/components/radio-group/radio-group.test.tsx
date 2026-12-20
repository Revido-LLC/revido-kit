// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Label } from "../label/label";
import { Radio, RadioGroup, RadioGroupItem, radioCircleClassName } from "./radio-group";

afterEach(cleanup);

describe("RadioGroup", () => {
  it("selects one option and reports it through onChange", () => {
    const onChange = vi.fn();
    render(
      <RadioGroup label="Rule type" defaultValue="any" onChange={onChange}>
        <Radio value="any">Any child matches</Radio>
        <Radio value="all" description="Every child must match">
          All children match
        </Radio>
      </RadioGroup>,
    );
    expect(screen.getByRole("radiogroup", { name: "Rule type" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Any child matches" })).toBeChecked();
    fireEvent.click(screen.getByRole("radio", { name: "All children match" }));
    expect(onChange).toHaveBeenCalledWith("all");
    expect(screen.getByText("Every child must match")).toBeInTheDocument();
  });

  it("supports the Radix API: value + onValueChange + RadioGroupItem with an external label", () => {
    const onValueChange = vi.fn();
    function Controlled() {
      const [value, setValue] = useState("create");
      return (
        <RadioGroup
          value={value}
          onValueChange={(next) => {
            setValue(next);
            onValueChange(next);
          }}
          className="gap-2"
        >
          <div>
            <div className="flex h-[1lh] items-center"><RadioGroupItem value="create" id="dest-create" /></div>
            <label htmlFor="dest-create">Create new project</label>
          </div>
          <div>
            <RadioGroupItem value="existing" id="dest-existing" />
            <label htmlFor="dest-existing">Add to existing project</label>
          </div>
        </RadioGroup>
      );
    }
    render(<Controlled />);
    const group = screen.getByRole("radiogroup");
    expect(group.className).toContain("grid");
    expect(group.className).toContain("gap-2");
    expect(screen.getByRole("radio", { name: "Create new project" })).toBeChecked();
    fireEvent.click(screen.getByText("Add to existing project"));
    expect(onValueChange).toHaveBeenCalledWith("existing");
    const existing = screen.getByRole("radio", { name: "Add to existing project" });
    expect(existing).toBeChecked();
    expect(existing.id).toBe("dest-existing");
    expect(existing.closest('[data-slot="radio"]')).toHaveAttribute("data-state", "checked");
  });

  it("honours disabled on the group", () => {
    render(
      <RadioGroup aria-label="Size" disabled defaultValue="s">
        <Radio value="s">Small</Radio>
        <Radio value="m">Medium</Radio>
      </RadioGroup>,
    );
    expect(screen.getByRole("radio", { name: "Medium" })).toBeDisabled();
  });

  it("keeps an external <Label htmlFor> a real, linked label (ERP new-deal drawer markup)", () => {
    const onValueChange = vi.fn();
    render(
      <RadioGroup aria-label="Invite method" defaultValue="email" onValueChange={onValueChange}>
        <div>
          <RadioGroupItem value="email" id="invite-email" />
          <Label htmlFor="invite-email">Send email invitation</Label>
        </div>
        <div>
          <RadioGroupItem value="link" id="invite-link" />
          <Label htmlFor="invite-link">Generate login link only</Label>
        </div>
      </RadioGroup>,
    );
    const label = screen.getByText("Generate login link only");
    expect(label.tagName).toBe("LABEL");
    expect(label).toHaveAttribute("for", "invite-link");
    expect(screen.getByRole("radiogroup")).toHaveAccessibleName("Invite method");
    expect(screen.getByRole("radio", { name: "Generate login link only" })).toBeInTheDocument();
    fireEvent.click(label);
    expect(onValueChange).toHaveBeenCalledWith("link");
  });
});

describe("radioCircleClassName", () => {
  const base = { isSelected: false, isHovered: false, isFocusVisible: false, isInvalid: false, isDisabled: false };

  it("adds pressed feedback only while enabled", () => {
    const pressed = radioCircleClassName({ ...base, isPressed: true });
    expect(pressed).toContain("bg-background-active");
    expect(pressed).toContain("border-border-strong");
    expect(radioCircleClassName({ ...base, isPressed: true, isDisabled: true })).not.toContain("bg-background-active");
    expect(radioCircleClassName({ ...base, isSelected: true, isPressed: true })).toContain("brightness-90");
  });

  it("keeps the destructive border on an invalid radio while hovered or pressed", () => {
    for (const state of [{ isHovered: true }, { isPressed: true }, { isHovered: true, isPressed: true }]) {
      const classes = radioCircleClassName({ ...base, isInvalid: true, ...state });
      expect(classes).toContain("border-destructive");
      expect(classes).not.toContain("border-border-strong");
      expect(classes).not.toContain("border-input");
    }
    expect(radioCircleClassName({ ...base, isInvalid: true, isHovered: true })).toContain("bg-background-hover");
  });

  it("uses a destructive ring for an invalid focused radio and shortens motion", () => {
    const invalid = radioCircleClassName({ ...base, isInvalid: true, isFocusVisible: true });
    expect(invalid).toContain("ring-destructive/25");
    expect(invalid).not.toContain("ring-ring/35");
    expect(radioCircleClassName({ ...base, isFocusVisible: true })).toContain("ring-ring/35");
    const hovered = radioCircleClassName({ ...base, isHovered: true });
    expect(hovered).toContain("duration-(--duration-fast)");
    expect(hovered).toContain("motion-reduce:transition-none");
  });
});
