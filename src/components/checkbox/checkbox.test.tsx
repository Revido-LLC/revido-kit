// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Checkbox, CheckboxGroup } from "./checkbox";

afterEach(cleanup);

const isChecked = (el: Element) => (el as HTMLInputElement).checked;

describe("Checkbox", () => {
  it("toggles uncontrolled and reports the boolean through onChange and onCheckedChange", () => {
    const onChange = vi.fn();
    const onCheckedChange = vi.fn();
    render(
      <Checkbox onChange={onChange} onCheckedChange={onCheckedChange}>
        Billable
      </Checkbox>,
    );
    const box = screen.getByRole("checkbox", { name: "Billable" });
    expect(isChecked(box)).toBe(false);
    fireEvent.click(box);
    expect(isChecked(box)).toBe(true);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(document.querySelector('[data-slot="checkbox"]')?.getAttribute("data-state")).toBe("checked");
  });

  it("supports the Radix controlled API including indeterminate", () => {
    function Controlled() {
      const [checked, setChecked] = useState<boolean | "indeterminate">("indeterminate");
      return <Checkbox aria-label="All rows" checked={checked} onCheckedChange={setChecked} />;
    }
    render(<Controlled />);
    const root = document.querySelector('[data-slot="checkbox"]')!;
    expect(root.getAttribute("data-state")).toBe("indeterminate");
    fireEvent.click(screen.getByRole("checkbox", { name: "All rows" }));
    expect(root.getAttribute("data-state")).toBe("checked");
    expect(isChecked(screen.getByRole("checkbox"))).toBe(true);
  });

  it("puts `id` on the input so an external <label htmlFor> works", () => {
    const onCheckedChange = vi.fn();
    render(
      <div>
        <Checkbox id="terms" onCheckedChange={onCheckedChange} />
        <label htmlFor="terms">Accept terms</label>
      </div>,
    );
    const box = screen.getByRole("checkbox", { name: "Accept terms" });
    expect(box.id).toBe("terms");
    fireEvent.click(screen.getByText("Accept terms"));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("honours disabled and defaultChecked", () => {
    render(<Checkbox aria-label="Locked" disabled defaultChecked />);
    const box = screen.getByRole("checkbox", { name: "Locked" });
    expect((box as HTMLInputElement).disabled).toBe(true);
    expect(isChecked(box)).toBe(true);
  });

  it("toggles without the click reaching a clickable parent row (no stopPropagation needed)", () => {
    const onRow = vi.fn();
    const onCheckedChange = vi.fn();
    render(
      <div onClick={onRow}>
        <Checkbox aria-label="Select row" onCheckedChange={onCheckedChange} />
      </div>,
    );
    const box = screen.getByRole("checkbox", { name: "Select row" });
    const label = box.closest("label")!;
    fireEvent.pointerDown(label, { pointerType: "mouse", button: 0, pointerId: 1 });
    fireEvent.pointerUp(label, { pointerType: "mouse", button: 0, pointerId: 1 });
    fireEvent.click(label);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(onRow).not.toHaveBeenCalled();
  });

  it("labelled checkboxes participate in parent gap (no display:contents wrapper)", () => {
    const { container } = render(
      <div className="flex flex-col gap-5">
        <Checkbox>Internal project (no client)</Checkbox>
        <span>Next field</span>
      </div>,
    );
    const field = container.querySelector(".contents");
    expect(field).toBeNull();
    const label = screen.getByRole("checkbox", { name: "Internal project (no client)" }).closest("label");
    const wrapper = label?.parentElement;
    expect(wrapper?.className).toContain("flex");
    expect(wrapper?.className).toContain("flex-col");
    expect(wrapper?.className).not.toContain("contents");
  });

  it("bare checkboxes stay layout-transparent for table/row slots", () => {
    const { container } = render(<Checkbox aria-label="Select row" />);
    const field = container.querySelector(".contents");
    expect(field).toBeTruthy();
  });

  it("collects values in a CheckboxGroup", () => {
    const onChange = vi.fn();
    render(
      <CheckboxGroup label="Channels" defaultValue={["email"]} onChange={onChange}>
        <Checkbox value="email">Email</Checkbox>
        <Checkbox value="slack">Slack</Checkbox>
      </CheckboxGroup>,
    );
    expect(screen.getByRole("group", { name: "Channels" })).toBeTruthy();
    expect(isChecked(screen.getByRole("checkbox", { name: "Email" }))).toBe(true);
    fireEvent.click(screen.getByRole("checkbox", { name: "Slack" }));
    expect(onChange).toHaveBeenCalledWith(["email", "slack"]);
    const slackRoot = screen.getByRole("checkbox", { name: "Slack" }).closest('[data-slot="checkbox"]');
    expect(slackRoot?.getAttribute("data-state")).toBe("checked");
  });
});
