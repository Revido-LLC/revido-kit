// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../button/button";
import { Disclosure } from "./disclosure";

afterEach(cleanup);
const press = (el: HTMLElement) => {
  fireEvent.pointerDown(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.pointerUp(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.click(el);
};

describe("Disclosure", () => {
  it("toggles with its header button and keeps content mounted", () => {
    render(<Disclosure title="Bugs" count={2}><input aria-label="draft" defaultValue="keep me" /></Disclosure>);
    const header = screen.getByRole("button", { name: /Bugs/ });
    const input = screen.getByLabelText("draft", { selector: "input" });
    fireEvent.change(input, { target: { value: "edited draft" } });
    expect(header).toHaveAttribute("aria-expanded", "true");
    press(header);
    expect(header).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByLabelText("draft", { selector: "input" })).toHaveValue("edited draft");
    expect(input).not.toBeVisible();
    press(header);
    expect(input).toBeVisible();
    expect(input).toHaveValue("edited draft");
  });

  it("header actions never toggle the section", () => {
    const onAdd = vi.fn();
    render(<Disclosure title="Bugs" actions={<Button size="sm" variant="ghost" onPress={onAdd}>Add bug</Button>}>x</Disclosure>);
    press(screen.getByRole("button", { name: "Add bug" }));
    expect(onAdd).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: /Bugs/ })).toHaveAttribute("aria-expanded", "true");
  });

  it("is controllable", () => {
    function C() {
      const [o, setO] = useState(false);
      return <Disclosure title="Tracking" isExpanded={o} onExpandedChange={setO}>body</Disclosure>;
    }
    render(<C />);
    const header = screen.getByRole("button", { name: /Tracking/ });
    expect(header).toHaveAttribute("aria-expanded", "false");
    press(header);
    expect(header).toHaveAttribute("aria-expanded", "true");
  });

  it("shows the count as a badge with a spoken label", () => {
    render(<Disclosure title="Comments" count={12}>x</Disclosure>);
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByLabelText("12 items")).toHaveAttribute("data-slot", "badge");
  });

  it("uses a real trigger linked to its panel and supports keyboard activation", () => {
    render(<Disclosure title="Tracking" density="compact" defaultExpanded={false}>Tracking details</Disclosure>);
    const header = screen.getByRole("button", { name: "Tracking" });
    expect(header.tagName).toBe("BUTTON");
    expect(document.getElementById(header.getAttribute("aria-controls")!)).toHaveTextContent("Tracking details");
    fireEvent.keyDown(header, { key: "Enter" });
    fireEvent.keyUp(header, { key: "Enter" });
    expect(header).toHaveAttribute("aria-expanded", "true");
  });
});
