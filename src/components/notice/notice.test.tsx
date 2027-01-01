// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Notice } from "./notice";

afterEach(cleanup);

describe("Notice", () => {
  it("keeps a label-only action static when it has no destination or handler", () => {
    render(<Notice tone="warning" action={{ label: "Review" }}>Review discrepancy</Notice>);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
  });
  it("announces a compact warning and invokes its optional action", () => {
    const review = vi.fn();
    const { container } = render(<Notice tone="warning" action={{ label: "Review", onPress: review }}>Review discrepancy</Notice>);
    expect(screen.getByRole("status")).toHaveTextContent("Review discrepancy");
    expect(screen.getByRole("status")).toHaveClass("bg-warning-subtle", "text-xs");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("button", { name: "Review" })).toHaveTextContent("Review discrepancy");
    expect(screen.getByRole("button", { name: "Review" })).toHaveClass("w-full", "hover:bg-background-hover", "active:bg-background-active");
    fireEvent.click(screen.getByRole("button", { name: "Review" }));
    expect(review).toHaveBeenCalledOnce();
  });

  it("uses alert urgency for danger and omits an absent action", () => {
    render(<Notice tone="danger">Unable to save</Notice>);
    expect(screen.getByRole("alert")).toHaveTextContent("Unable to save");
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("alert")).not.toHaveClass("cursor-pointer", "hover:bg-background-hover", "active:bg-background-active");
  });
});

it("keeps a separate Undo button focusable without making status copy clickable", () => {
 const undo=vi.fn(); const {container}=render(<Notice tone="primary" actionLayout="separate" showIcon={false} action={{label:"Undo",onPress:undo,autoFocus:true}}>Sending in 5 seconds</Notice>);
 expect(screen.getByRole("button",{name:"Undo"})).toHaveFocus(); expect(screen.getByRole("button",{name:"Undo"})).not.toHaveTextContent("Sending"); expect(container.querySelector("svg")).toBeNull();
 fireEvent.click(screen.getByText("Sending in 5 seconds")); expect(undo).not.toHaveBeenCalled(); fireEvent.click(screen.getByRole("button",{name:"Undo"})); expect(undo).toHaveBeenCalledOnce();
});

describe("Notice emphasis", () => {
  it("renders a strong notice with a real labelled button, an icon and data-emphasis", () => {
    const go = vi.fn();
    const { container } = render(<Notice emphasis="strong" tone="warning" action={{ label: "Go to Billing", onPress: go }}>Not linked to Xero</Notice>);
    const notice = screen.getByRole("status");
    expect(notice).toHaveAttribute("data-emphasis", "strong");
    expect(notice).toHaveTextContent("Not linked to Xero");
    expect(screen.getByRole("button", { name: "Go to Billing" })).not.toHaveTextContent("Not linked");
    expect(container.querySelectorAll("svg").length).toBe(2); // tone icon + trailing arrow
    expect(container.querySelector('[data-part="notice-icon"] svg')).toHaveAttribute("aria-hidden", "true");
    fireEvent.click(screen.getByText("Not linked to Xero")); expect(go).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Go to Billing" })); expect(go).toHaveBeenCalledOnce();
  });
  it("keeps document order icon, text, action and no order utilities, for every tone", () => {
    for (const tone of ["neutral", "primary", "info", "success", "warning", "danger"] as const) {
      const { container, unmount } = render(<Notice emphasis="strong" tone={tone} action={{ label: "Open", href: "#x" }}>Sentence</Notice>);
      const parts = Array.from(container.querySelectorAll("[data-part]")).map((el) => el.getAttribute("data-part"));
      expect(parts).toEqual(["notice-icon", "notice-text", "notice-action"]);
      expect(container.innerHTML).not.toMatch(/(^|[\s"])(?:[\w@/-]+:)*order-/);
      expect(screen.getByRole(tone === "danger" ? "alert" : "status")).toHaveAttribute("data-tone", tone);
      expect(screen.getByRole("link", { name: "Open" })).toBeInTheDocument();
      unmount();
    }
  });
  it("renders no action area without an action, and leaves quiet output as before", () => {
    const { container, unmount } = render(<Notice emphasis="strong" tone="info">Only text</Notice>);
    expect(container.querySelector("[data-part=notice-action]")).toBeNull(); expect(screen.queryByRole("button")).toBeNull();
    unmount();
    render(<Notice tone="info">Quiet</Notice>);
    expect(screen.getByRole("status")).toHaveAttribute("data-emphasis", "quiet");
    expect(screen.getByRole("status")).toHaveClass("rounded-control", "text-xs");
  });
});

it("turns the text of a pressable notice to the default color on hover, where its tone is too faint", () => {
  render(<Notice tone="info" action={{ label: "Open", onPress: () => {} }}>New version</Notice>);
  expect(screen.getByRole("button", { name: "Open" })).toHaveClass("hover:text-foreground");
});
