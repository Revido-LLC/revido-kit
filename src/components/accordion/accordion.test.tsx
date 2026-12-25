// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { Key } from "react-aria-components";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, type AccordionProps } from "./accordion";

afterEach(cleanup);

const press = (el: HTMLElement) => {
  fireEvent.pointerDown(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.pointerUp(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.click(el);
};

function Sections(props: Omit<AccordionProps, "children">) {
  return (
    <Accordion {...props}>
      <AccordionItem id="general">
        <AccordionTrigger>General</AccordionTrigger>
        <AccordionContent>General settings</AccordionContent>
      </AccordionItem>
      <AccordionItem id="billing">
        <AccordionTrigger>Billing</AccordionTrigger>
        <AccordionContent>Billing settings</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

describe("Accordion", () => {
  it("opens one section at a time in single mode", () => {
    render(<Sections />);
    const general = screen.getByRole("button", { name: "General" });
    const billing = screen.getByRole("button", { name: "Billing" });
    expect(general).toHaveAttribute("aria-expanded", "false");
    press(general);
    expect(general).toHaveAttribute("aria-expanded", "true");
    press(billing);
    expect(general).toHaveAttribute("aria-expanded", "false");
    expect(billing).toHaveAttribute("aria-expanded", "true");
  });

  it("keeps several sections open in multiple mode", () => {
    render(<Sections type="multiple" />);
    const general = screen.getByRole("button", { name: "General" });
    const billing = screen.getByRole("button", { name: "Billing" });
    press(general);
    press(billing);
    expect(general).toHaveAttribute("aria-expanded", "true");
    expect(billing).toHaveAttribute("aria-expanded", "true");
    press(general);
    expect(general).toHaveAttribute("aria-expanded", "false");
    expect(billing).toHaveAttribute("aria-expanded", "true");
  });

  it("collapses the open section again by default", () => {
    const onExpandedChange = vi.fn();
    render(<Sections onExpandedChange={onExpandedChange} />);
    const general = screen.getByRole("button", { name: "General" });
    press(general);
    press(general);
    expect(general).toHaveAttribute("aria-expanded", "false");
    expect([...onExpandedChange.mock.calls.at(-1)![0]]).toEqual([]);
  });

  it("keeps the last section open when isCollapsible is false", () => {
    const onExpandedChange = vi.fn();
    render(<Sections isCollapsible={false} defaultExpandedKeys={["general"]} onExpandedChange={onExpandedChange} />);
    const general = screen.getByRole("button", { name: "General" });
    press(general);
    expect(general).toHaveAttribute("aria-expanded", "true");
    expect(onExpandedChange).not.toHaveBeenCalled();
  });

  it("still switches sections when isCollapsible is false", () => {
    render(<Sections isCollapsible={false} defaultExpandedKeys={["general"]} />);
    const general = screen.getByRole("button", { name: "General" });
    const billing = screen.getByRole("button", { name: "Billing" });
    press(billing);
    expect(general).toHaveAttribute("aria-expanded", "false");
    expect(billing).toHaveAttribute("aria-expanded", "true");
  });

  it("starts from defaultExpandedKeys", () => {
    render(<Sections defaultExpandedKeys={["billing"]} />);
    expect(screen.getByRole("button", { name: "Billing" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "General" })).toHaveAttribute("aria-expanded", "false");
  });

  it("leaves expansion to the caller when controlled", () => {
    const onExpandedChange = vi.fn();
    render(<Sections expandedKeys={[]} onExpandedChange={onExpandedChange} />);
    const general = screen.getByRole("button", { name: "General" });
    press(general);
    expect(general).toHaveAttribute("aria-expanded", "false");
    expect(onExpandedChange).toHaveBeenCalledOnce();
    expect([...onExpandedChange.mock.calls[0]![0]]).toEqual(["general"]);
  });

  it("follows a controlled parent that updates expandedKeys", () => {
    function Controlled() {
      const [keys, setKeys] = useState<Set<Key>>(new Set());
      return <Sections expandedKeys={keys} onExpandedChange={setKeys} />;
    }
    render(<Controlled />);
    const general = screen.getByRole("button", { name: "General" });
    press(general);
    expect(general).toHaveAttribute("aria-expanded", "true");
  });

  it("disables every trigger when the group is disabled", () => {
    render(<Sections isDisabled />);
    expect(screen.getByRole("button", { name: "General" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Billing" })).toBeDisabled();
  });

  it("disables a single item without disabling the group", () => {
    render(
      <Accordion>
        <AccordionItem id="locked" isDisabled>
          <AccordionTrigger>Locked</AccordionTrigger>
          <AccordionContent>Hidden</AccordionContent>
        </AccordionItem>
        <AccordionItem id="open">
          <AccordionTrigger>Open</AccordionTrigger>
          <AccordionContent>Visible</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );
    expect(screen.getByRole("button", { name: "Locked" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Open" })).toBeEnabled();
  });

  it("guards disabled hover and adds pressed feedback to triggers", () => {
    render(<Sections isDisabled />);
    const trigger = screen.getByRole("button", { name: "General" });
    expect(trigger).toHaveClass("pressed:bg-background-hover", "duration-(--duration-fast)", "disabled:hover:text-foreground-secondary", "disabled:cursor-not-allowed");
  });

  it("renders a heading trigger wired to its panel", () => {
    render(<Sections />);
    const trigger = screen.getByRole("button", { name: "General" });
    expect(trigger.tagName).toBe("BUTTON");
    expect(trigger).toHaveAttribute("slot", "trigger");
    expect(trigger.closest("h3")).not.toBeNull();
    const panel = document.getElementById(trigger.getAttribute("aria-controls")!);
    expect(panel).toHaveTextContent("General settings");
  });

  it("rotates each chevron by its own section state", () => {
    render(<Sections defaultExpandedKeys={["general"]} />);
    const chevron = (name: string) => screen.getByRole("button", { name }).querySelector('[data-slot="accordion-chevron"]');
    expect(chevron("General")).toHaveClass("rotate-0");
    expect(chevron("Billing")).toHaveClass("-rotate-90");
    press(screen.getByRole("button", { name: "Billing" }));
    expect(chevron("General")).toHaveClass("-rotate-90");
    expect(chevron("Billing")).toHaveClass("rotate-0");
  });

  it("keeps content mounted, preserving edits while collapsed", async () => {
    render(
      <Accordion defaultExpandedKeys={["draft"]}>
        <AccordionItem id="draft">
          <AccordionTrigger>Draft</AccordionTrigger>
          <AccordionContent>
            <input aria-label="Draft title" defaultValue="keep me" />
          </AccordionContent>
        </AccordionItem>
      </Accordion>,
    );
    const trigger = screen.getByRole("button", { name: "Draft" });
    const input = screen.getByLabelText("Draft title", { selector: "input" });
    fireEvent.change(input, { target: { value: "edited draft" } });
    press(trigger);
    // React Aria sets the hidden attribute after its animation promise settles.
    await waitFor(() => expect(input).not.toBeVisible());
    expect(input).toHaveValue("edited draft");
    press(trigger);
    expect(input).toBeVisible();
  });

  it("exposes variant and density to the whole family", () => {
    render(<Sections variant="bordered" density="compact" defaultExpandedKeys={["general"]} />);
    const root = document.querySelector('[data-slot="accordion"]')!;
    expect(root).toHaveAttribute("data-variant", "bordered");
    expect(root).toHaveAttribute("data-density", "compact");
    expect(root).toHaveClass("rounded-card", "border", "border-border-subtle");
    const trigger = screen.getByRole("button", { name: "General" });
    expect(trigger).toHaveClass("px-3", "py-2", "text-xs");
    const content = document.querySelector('[data-slot="accordion-content"]')!;
    // On the panel itself the padding would stay visible when closed.
    expect(content).not.toHaveClass("pb-3");
    expect(content.firstElementChild).toHaveClass("px-3", "pb-3");
  });

  it("pads default density and separates items with a hairline", () => {
    render(<Sections defaultExpandedKeys={["general"]} />);
    const trigger = screen.getByRole("button", { name: "General" });
    expect(trigger).toHaveClass("px-4", "py-3", "text-body");
    const content = document.querySelector('[data-slot="accordion-content"]')!;
    expect(content.firstElementChild).toHaveClass("px-4", "pb-4");
    const items = document.querySelectorAll('[data-slot="accordion-item"]');
    expect(items[0]).toHaveClass("border-b");
  });

  it("drops frame and separators in flush variant", () => {
    render(<Sections variant="flush" />);
    const root = document.querySelector('[data-slot="accordion"]')!;
    expect(root).not.toHaveClass("border");
    expect(document.querySelector('[data-slot="accordion-item"]')).not.toHaveClass("border-b");
  });
});
