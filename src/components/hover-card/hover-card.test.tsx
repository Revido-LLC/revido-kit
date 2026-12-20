// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HoverCard } from "./hover-card";
afterEach(() => { cleanup(); vi.useRealTimers(); });
describe("HoverCard", () => {
  it("waits for hover, remains open over content and closes 300 ms after leaving", async () => {
    vi.useFakeTimers();
    render(<HoverCard trigger={<a href="/record">Mention</a>} mention><p>Rich preview</p></HoverCard>);
    const trigger = screen.getByRole("link", { name: "Mention" });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
    expect(screen.queryByText("Rich preview")).toBeNull();
    await act(async () => { vi.advanceTimersByTime(400); });
    expect(screen.getByText("Rich preview")).toBeInTheDocument();
    const content = document.querySelector('[data-slot="hover-card"]')!;
    fireEvent.pointerLeave(trigger, { pointerType: "mouse" });
    fireEvent.pointerEnter(content, { pointerType: "mouse" });
    await act(async () => { vi.advanceTimersByTime(300); });
    expect(screen.getByText("Rich preview")).toBeInTheDocument();
    fireEvent.pointerLeave(content, { pointerType: "mouse" });
    await act(async () => { vi.advanceTimersByTime(300); });
    expect(screen.queryByText("Rich preview")).toBeNull();
  });
  it("describes loaded mentions only; focus opens and Escape closes", async () => {
    vi.useFakeTimers();
    const { rerender } = render(<HoverCard trigger={<a href="/record">Mention</a>} mention loaded={false}><p>Loading preview</p></HoverCard>);
    const trigger = screen.getByRole("link", { name: "Mention" });
    fireEvent.focus(trigger);
    await act(async () => { vi.advanceTimersByTime(0); });
    expect(trigger).not.toHaveAttribute("aria-describedby");
    rerender(<HoverCard trigger={<a href="/record">Mention</a>} mention loaded><p>Loaded preview</p></HoverCard>);
    expect(trigger).toHaveAttribute("aria-describedby");
    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(screen.queryByText("Loaded preview")).toBeNull();
  });
  it("can describe a page-opening mention without claiming that its click opens a dialog", async () => {
    vi.useFakeTimers();
    render(<HoverCard trigger={<a href="/record">Mention</a>} mention triggerOpensDialog={false}><p>Loaded preview</p></HoverCard>);
    const trigger = screen.getByRole("link", { name: "Mention" });
    expect(trigger).not.toHaveAttribute("aria-haspopup");
    fireEvent.focus(trigger);
    await act(async () => { vi.advanceTimersByTime(0); });
    expect(trigger).toHaveAttribute("aria-describedby");
  });
  it("does not open a hover on touch or describe a row", async () => {
    vi.useFakeTimers();
    render(<HoverCard trigger={<a href="/record">Row</a>}><p>Preview</p></HoverCard>);
    const trigger = screen.getByRole("link", { name: "Row" });
    fireEvent.pointerEnter(trigger, { pointerType: "touch" });
    await act(async () => { vi.advanceTimersByTime(400); });
    expect(screen.queryByText("Preview")).toBeNull();
    fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
    await act(async () => { vi.advanceTimersByTime(400); });
    expect(trigger).not.toHaveAttribute("aria-describedby");
  });
  it("keeps keyboard focus on the trigger and lets a touch press use its link", async () => {
    vi.useFakeTimers();
    render(<HoverCard trigger={<a href="#record">Record</a>} mention><p>Preview</p></HoverCard>);
    const trigger = screen.getByRole("link", { name: "Record" });
    trigger.focus();
    await act(async () => { vi.advanceTimersByTime(0); });
    expect(trigger).toHaveFocus();
    expect(screen.getByText("Preview")).toBeInTheDocument();
    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(trigger).toHaveFocus();
    expect(screen.queryByText("Preview")).toBeNull();
    fireEvent.pointerDown(trigger, { pointerType: "touch" });
    fireEvent.focus(trigger);
    await act(async () => { vi.advanceTimersByTime(400); });
    expect(screen.queryByText("Preview")).toBeNull();
    expect(trigger).toHaveAttribute("href", "#record");
  });
  it("does not open over a disabled or aria-disabled trigger", async () => {
    vi.useFakeTimers();
    const { rerender } = render(<HoverCard trigger={<button type="button" disabled>Disabled</button>}><p>Hidden preview</p></HoverCard>);
    const disabled = screen.getByRole("button", { name: "Disabled" });
    fireEvent.pointerEnter(disabled, { pointerType: "mouse" });
    fireEvent.focus(disabled);
    await act(async () => { vi.advanceTimersByTime(400); });
    expect(screen.queryByText("Hidden preview")).toBeNull();
    rerender(<HoverCard trigger={<button type="button" aria-disabled="true">Unavailable</button>}><p>Hidden preview</p></HoverCard>);
    const unavailable = screen.getByRole("button", { name: "Unavailable" });
    fireEvent.pointerEnter(unavailable, { pointerType: "mouse" });
    fireEvent.focus(unavailable);
    await act(async () => { vi.advanceTimersByTime(400); });
    expect(screen.queryByText("Hidden preview")).toBeNull();
  });
});
