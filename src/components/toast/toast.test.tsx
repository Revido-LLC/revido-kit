// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { toast, Toaster } from "./toast";

afterEach(() => {
  act(() => toast.dismiss());
  cleanup();
});

describe("Toaster", () => {
  it("shows toasts bottom-center on the toast layer with Kit token colours", async () => {
    render(<Toaster />);
    act(() => {
      toast.success("Project saved", { description: "All changes are live." });
    });
    expect(await screen.findByText("Project saved")).toBeInTheDocument();
    expect(screen.getByText("All changes are live.")).toBeInTheDocument();
    const list = document.querySelector("[data-sonner-toaster]") as HTMLElement;
    expect(list).toHaveAttribute("data-y-position", "bottom");
    expect(list).toHaveAttribute("data-x-position", "center");
    expect(list.className).toContain("z-toast");
    expect(list.style.getPropertyValue("--normal-bg")).toBe("var(--popover)");
    expect(list.style.getPropertyValue("--border-radius")).toBe("var(--radius-card)");
  });

  it("renders an action button", async () => {
    render(<Toaster />);
    act(() => {
      toast("Task archived", { action: { label: "Undo", onClick: () => {} } });
    });
    expect(await screen.findByRole("button", { name: "Undo" })).toBeInTheDocument();
  });
});
