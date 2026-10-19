// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Slot } from "./slot";

afterEach(cleanup);

describe("Slot", () => {
  it("declares a client boundary for react-aria mergeProps in server-component consumers", () => {
    expect(readFileSync(join(__dirname, "slot.tsx"), "utf8").trimStart()).toMatch(/^"use client";/);
  });

  it("chains slot/child actions and lets child classes override conflicting slot classes", () => {
    const slotAction = vi.fn();
    const childAction = vi.fn();
    render(<Slot className="px-2 text-foreground" onClick={slotAction}><button className="px-4" onClick={childAction}>Action</button></Slot>);
    const button = screen.getByRole("button", { name: "Action" });
    expect(button).toHaveClass("px-4", "text-foreground");
    expect(button).not.toHaveClass("px-2");
    fireEvent.click(button);
    expect(slotAction).toHaveBeenCalledOnce();
    expect(childAction).toHaveBeenCalledOnce();
  });
});
