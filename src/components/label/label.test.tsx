// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Label } from "./label";

afterEach(cleanup);

describe("Label", () => {
  it("labels a native input through htmlFor", () => {
    render(
      <>
        <Label htmlFor="email">Email</Label>
        <input id="email" />
      </>,
    );
    expect(screen.getByLabelText("Email").id).toBe("email");
    const label = screen.getByText("Email");
    expect(label.tagName).toBe("LABEL");
    expect(label.getAttribute("data-slot")).toBe("label");
    expect(label.className).toContain("text-foreground-secondary");
  });

  it("marks the label required only when asked", () => {
    render(
      <>
        <Label isRequired>Email</Label>
        <Label htmlFor="n" required>
          Name
        </Label>
        <Label>Phone</Label>
      </>,
    );
    expect(screen.getByText("Email").getAttribute("data-required")).toBe("true");
    expect(screen.getByText("Email").className).toContain("after:content-['*']");
    expect(screen.getByText("Name").getAttribute("data-required")).toBe("true");
    expect(screen.getByText("Phone").hasAttribute("data-required")).toBe(false);
  });

  it("merges className last", () => {
    render(<Label className="text-sm">Name</Label>);
    const label = screen.getByText("Name");
    expect(label.className).toContain("text-sm");
    expect(label.className).not.toContain("text-xs");
  });
});
