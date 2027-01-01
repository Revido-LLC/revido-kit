// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, expectTypeOf, it } from "vitest";
import { defineStatuses } from "./define-statuses";
import { Status } from "./status";

afterEach(cleanup);

const invoice = defineStatuses({ draft: { label: "Draft" }, paid: { label: () => "Paid", tone: "success", description: "The money is in" } });
const task = defineStatuses({ doing: { label: "Doing", category: "in-progress", color: "red", progress: 0.25 }, done: { label: "Done", category: "done", tone: "info" } });

describe("defineStatuses", () => {
  it("knows its values, in order and by type", () => {
    expectTypeOf(invoice.values).toEqualTypeOf<readonly ("draft" | "paid")[]>();
    expect(invoice.values).toEqual(["draft", "paid"]);
    expect([invoice.has("paid"), invoice.has("toString"), invoice.has(null)]).toEqual([true, false, false]);
  });

  it("takes the tone from the category unless the status has its own", () => {
    expect(task.get("doing")).toMatchObject({ tone: "warning", isKnown: true });
    expect(task.get("done").tone).toBe("info");
  });

  it("reads an unknown value as its own words", () => {
    expect(["partly_refunded", "inReview", "ON-HOLD", "constructor"].map((value) => invoice.label(value))).toEqual(["Partly refunded", "In review", "On hold", "Constructor"]);
    expect([null, undefined, 3].map((value) => invoice.label(value as never))).toEqual(["—", "—", "3"]);
    expect(invoice.get("partly_refunded")).toMatchObject({ tone: "neutral", isKnown: false });
  });

  it("gives pickers the same words and glyphs", () => {
    expect(task.options()[0]).toEqual({ id: "doing", label: "Doing", leading: { kind: "status", category: "in-progress", color: "red", progress: 0.25 } });
    expect(invoice.options()[1]).toMatchObject({ id: "paid", label: "Paid", description: "The money is in", leading: { kind: "icon" } });
  });
});

describe("Status", () => {
  it("is a badge for a state and a label for a workflow, unless asked otherwise", () => {
    render(<><Status of={invoice} value="paid" /><Status of={task} value="doing" /><Status of={task} value="done" variant="badge" /><Status of={invoice} value="draft" variant="label" /></>);
    const slot = (text: string) => screen.getByText(text).closest("[data-status]")!;
    expect(slot("Paid")).toHaveAttribute("data-tone", "success");
    expect(slot("Doing")).toHaveAttribute("data-slot", "status-label");
    expect(slot("Done")).toHaveAttribute("data-slot", "badge");
    expect(slot("Done").querySelector('[data-slot="status-icon"]')).not.toBeNull();
    expect(slot("Draft")).toHaveAttribute("data-variant", "plain");
  });
});

describe("Status label", () => {
  it("is as high as a line of text, unless asked otherwise", () => {
    const { rerender } = render(<Status of={invoice} value="draft" variant="label" />);
    const badge = () => document.querySelector('[data-slot="badge"]');
    expect(badge()).toHaveClass("h-(--size-step-5)");
    rerender(<Status of={invoice} value="draft" variant="label" size="md" />);
    expect(badge()).toHaveClass("h-(--size-step-6)");
    rerender(<Status of={invoice} value="draft" />);
    expect(badge()).toHaveClass("h-(--size-step-6)");
  });
});
