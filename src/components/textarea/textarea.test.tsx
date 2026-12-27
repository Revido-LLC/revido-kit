// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Textarea } from "./textarea";

afterEach(cleanup);

describe("Textarea", () => {
  it("is a native textarea that forwards ref and change events", () => {
    const ref = createRef<HTMLTextAreaElement>();
    const onChange = vi.fn();
    render(<Textarea ref={ref} aria-label="Notes" name="notes" onChange={onChange} />);
    const textarea = screen.getByRole("textbox", { name: "Notes" });
    expect(textarea.tagName).toBe("TEXTAREA");
    expect(ref.current).toBe(textarea);
    expect(textarea.getAttribute("data-slot")).toBe("textarea");
    fireEvent.change(textarea, { target: { value: "hi" } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("uses the shared field surface", () => {
    render(<Textarea aria-label="Notes" />);
    const className = screen.getByRole("textbox").className;
    expect(className).toContain("rounded-control");
    expect(screen.getByRole("textbox")).toHaveAttribute("rows", "4");
    expect(className).not.toContain("min-h-");
    expect(screen.getByRole("textbox")).not.toHaveAttribute("style");
    expect(className).toContain("aria-invalid:border-destructive");
  });

  it("makes room for the rows it is given, and lets the caller decide otherwise", () => {
    render(<Textarea aria-label="Notes" rows={6} style={{ color: "red" }} />);
    const textarea = screen.getByRole("textbox");
    expect(textarea).toHaveAttribute("rows", "6");
    expect(textarea.style.getPropertyValue("--textarea-rows")).toBe("6");
    expect(textarea.style.color).toBe("red");
    expect(textarea.className).toContain("min-h-[calc(var(--textarea-rows)*1lh");
    cleanup();
    render(<Textarea aria-label="Notes" rows={6} className="min-h-0" />);
    expect(screen.getByRole("textbox").className.match(/min-h-\S+/g)).toEqual(["min-h-0"]);
  });
});
