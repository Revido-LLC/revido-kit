// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { InlineStatus } from "./inline-status";

afterEach(cleanup);

describe("InlineStatus", () => {
  it("uses icon and semantic tone text without badge chrome", () => {
    const { container } = render(<InlineStatus tone="warning">Partial · 8 missing</InlineStatus>);
    expect(screen.getByText("Partial · 8 missing")).toHaveClass("text-warning", "text-2xs");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector('[data-slot="badge"]')).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    const status = screen.getByText("Partial · 8 missing");
    expect(status).not.toHaveAttribute("tabindex");
    for (const token of ["cursor-pointer", "hover:bg-background-hover", "active:bg-background-active"]) expect(status).not.toHaveClass(token);
  });

  it("makes supporting detail available on keyboard focus", async () => {
    render(<InlineStatus tone="warning" tooltip="Eight delivery items have no confirmed measurement.">Partial · 8 missing</InlineStatus>);
    fireEvent.keyDown(document.body, { key: "Tab" });
    const trigger = screen.getByRole("button", { name: "Partial · 8 missing" });
    act(() => trigger.focus());
    expect(trigger).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Eight delivery items have no confirmed measurement.");
    expect(trigger).toHaveAttribute("aria-describedby", screen.getByRole("tooltip").id);
    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("distinguishes a tooltip caption's hover, press, keyboard focus and open states", () => {
    render(<InlineStatus tone="warning" tooltip="Missing: task estimates and delivery confirmations.">Partial · 8 missing</InlineStatus>);
    const trigger = screen.getByRole("button", { name: "Partial · 8 missing" });
    expect(trigger).toHaveClass("hover:bg-background-hover", "active:bg-background-active", "focus-visible:ring-3", "focus-visible:ring-ring/35");
    expect(trigger).not.toHaveClass("hover:bg-transparent");
    expect(trigger).not.toHaveClass("bg-background-hover");
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => trigger.focus());
    expect(screen.getByRole("tooltip")).toHaveTextContent("Missing: task estimates and delivery confirmations.");
    expect(trigger).toHaveClass("bg-background-selected");
    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(trigger).not.toHaveClass("bg-background-selected");
  });
});
