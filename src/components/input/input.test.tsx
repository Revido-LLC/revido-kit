// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Input } from "./input";
import { TextField } from "./text-field";

afterEach(cleanup);

describe("Input", () => {
  it("is a native input that forwards ref, props and events", () => {
    const ref = createRef<HTMLInputElement>();
    const onChange = vi.fn();
    render(<Input ref={ref} aria-label="Name" name="name" type="email" onChange={onChange} />);
    const input = screen.getByRole("textbox", { name: "Name" });
    expect(input.tagName).toBe("INPUT");
    expect(ref.current).toBe(input);
    expect(input.getAttribute("type")).toBe("email");
    expect(input.getAttribute("name")).toBe("name");
    expect(input.getAttribute("data-slot")).toBe("input");
    fireEvent.change(input, { target: { value: "a@b.co" } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("uses Kit field tokens and lets className win", () => {
    render(<Input aria-label="Name" className="h-(--size-step-9)" />);
    const className = screen.getByRole("textbox").className;
    expect(className).toContain("rounded-control");
    expect(className).toContain("bg-background-control");
    expect(className).toContain("aria-invalid:border-destructive");
    expect(className).toContain("h-(--size-step-9)");
    expect(className).not.toContain("h-control-height-md");
  });
});

describe("Input size", () => {
  it("defaults to md with h-control and data-size", () => {
    render(<Input aria-label="Name" />);
    const input = screen.getByRole("textbox");
    expect(input.getAttribute("data-size")).toBe("md");
    expect(input.className).toContain("h-control-height-md");
    expect(input.className).not.toContain("h-control-height-sm");
    expect(input.className).toContain("px-2.5");
    expect(input.className).toContain("text-body");
  });

  it("compact swaps to the compact height, padding and text like Select", () => {
    render(<Input aria-label="Name" size="compact" />);
    const input = screen.getByRole("textbox");
    expect(input.getAttribute("data-size")).toBe("compact");
    const tokens = input.className.split(/\s+/);
    expect(tokens).toContain("h-control-height-sm");
    expect(tokens).not.toContain("h-control-height-md");
    expect(tokens).toContain("px-2");
    expect(tokens).not.toContain("px-2.5");
    expect(tokens).toContain("text-xs");
    expect(tokens).not.toContain("text-body");
  });

  it("never forwards a Kit size as a native attribute", () => {
    render(<Input aria-label="Name" size="compact" />);
    expect(screen.getByRole("textbox").hasAttribute("size")).toBe(false);
  });

  it("forwards a numeric size to the native attribute and keeps md (deprecated compatibility)", () => {
    render(<Input aria-label="Name" size={20} />);
    const input = screen.getByRole("textbox");
    expect(input.getAttribute("size")).toBe("20");
    expect(input.getAttribute("data-size")).toBe("md");
    const tokens = input.className.split(/\s+/);
    expect(tokens).toContain("h-control-height-md");
    expect(tokens).toContain("px-2.5");
    expect(tokens).toContain("text-body");
    expect(tokens).not.toContain("h-control-height-sm");
  });
});

describe("TextField", () => {
  it("wires label and description to the input", () => {
    render(<TextField label="Project name" description="Visible to the client." />);
    const input = screen.getByRole("textbox", { name: "Project name" });
    const describedBy = input.getAttribute("aria-describedby") ?? "";
    expect(describedBy).not.toBe("");
    expect(document.getElementById(describedBy.split(" ")[0]!)?.textContent).toBe("Visible to the client.");
  });

  it("shows the error message when invalid", () => {
    render(<TextField label="Email" isInvalid errorMessage="Enter a valid email." />);
    expect(screen.getByText("Enter a valid email.")).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "Email" }).getAttribute("aria-invalid")).toBe("true");
  });

  it("renders a textarea when multiline", () => {
    render(<TextField label="Notes" multiline />);
    expect(screen.getByRole("textbox", { name: "Notes" }).tagName).toBe("TEXTAREA");
  });
});

describe("TextField description while invalid", () => {
  it("lets the error replace the description while invalid by default", () => {
    const { container } = render(<TextField label="Password" description="At least 12 characters." isInvalid errorMessage="Too short." />);
    const root = container.querySelector('[data-slot="text-field"]')!;
    expect(root).toHaveClass("group/field");
    expect(root).toHaveAttribute("data-invalid");
    expect(screen.getByText("At least 12 characters.")).toHaveClass("group-data-[invalid]/field:hidden");
    expect(screen.getByText("Too short.")).toBeInTheDocument();
  });

  it("keeps both rows with descriptionWhenInvalid=show", () => {
    render(<TextField label="Password" description="At least 12 characters." isInvalid errorMessage="Too short." descriptionWhenInvalid="show" />);
    expect(screen.getByText("At least 12 characters.")).not.toHaveClass("group-data-[invalid]/field:hidden");
  });
});
