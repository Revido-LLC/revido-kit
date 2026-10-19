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
    render(<Input aria-label="Name" className="h-9" />);
    const className = screen.getByRole("textbox").className;
    expect(className).toContain("rounded-control");
    expect(className).toContain("bg-background-raised");
    expect(className).toContain("aria-invalid:border-destructive");
    expect(className).toContain("h-9");
    expect(className).not.toContain("h-control");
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
