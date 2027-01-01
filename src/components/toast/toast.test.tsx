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
    const action = await screen.findByRole("button", { name: "Undo" });
    expect(action).toHaveClass("hover:bg-background-hover", "active:bg-background-active", "transition-[background-color,color,opacity]");
  });

  it("gives the close button Kit hover and focus states", async () => {
    render(<Toaster closeButton />);
    act(() => {
      toast("Saved");
    });
    expect(await screen.findByText("Saved")).toBeInTheDocument();
    const close = document.querySelector("[data-close-button]");
    expect(close).toHaveClass("hover:bg-background-hover", "active:bg-background-active", "focus-visible:ring-2");
  });

  it("colours success and error icons by toast type", async () => {
    render(<Toaster />);
    act(() => {
      toast.success("Saved");
      toast.error("Failed");
    });
    expect(await screen.findByText("Saved")).toBeInTheDocument();
    expect(await screen.findByText("Failed")).toBeInTheDocument();
    const success = document.querySelector('li[data-type="success"]')!;
    const error = document.querySelector('li[data-type="error"]')!;
    expect(success.className).toContain("[&_[data-icon]]:text-success");
    expect(error.className).toContain("[&_[data-icon]]:text-destructive");
  });

  it("gives styles the browser refused the nonce of the page, and leaves accepted ones alone", () => {
    const addStyle = (sheet: object | null) => {
      const style = document.createElement("style");
      style.textContent = "[data-sonner-toaster]{position:fixed}";
      document.head.append(style);
      Object.defineProperty(style, "sheet", { value: sheet });
      return style;
    };
    const script = document.createElement("script");
    script.nonce = "abc";
    const refused = addStyle(null), accepted = addStyle({});
    try {
      render(<Toaster />);
      expect(refused.nonce).toBe("");
      cleanup();
      document.head.append(script);
      render(<Toaster />);
      expect(refused.nonce).toBe("abc");
      expect(refused.nextSibling).toBe(accepted);
      expect(accepted.nonce).toBe("");
    } finally {
      for (const element of [script, refused, accepted]) element.remove();
    }
  });
});
