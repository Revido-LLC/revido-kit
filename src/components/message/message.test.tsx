// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { Message, MessageMark } from "./message";

afterEach(cleanup);

const now = new Date("2026-11-11T12:00:00Z");

describe("Message", () => {
  it("renders an assistant article with a named, decorative default mark", () => {
    const { container } = render(<Message from="assistant"><p>Ready to help.</p></Message>);
    const article = screen.getByRole("article");
    expect(article).toHaveAttribute("data-slot", "message");
    expect(article).toHaveAttribute("data-from", "assistant");
    expect(article).toHaveTextContent("Assistant");
    expect(article.querySelector('[data-slot="message-body"]')).toHaveTextContent("Ready to help.");
    expect(container.querySelector('[data-slot="message-mark"]')).toHaveAttribute("aria-hidden", "true");
  });

  it("accepts a custom assistant author", () => {
    render(<Message from="assistant" author="Rev"><p>Hello.</p></Message>);
    expect(screen.getByRole("article")).toHaveTextContent("Rev");
  });

  it("omits the avatar column for null and renders a custom avatar inside it", () => {
    const { container, rerender } = render(<Message from="assistant" avatar={null}><p>First.</p></Message>);
    expect(container.querySelector('[data-slot="message-avatar"]')).toBeNull();
    rerender(<Message from="assistant" avatar={<span data-testid="custom-avatar">R</span>}><p>Second.</p></Message>);
    expect(container.querySelector('[data-slot="message-avatar"]')).toContainElement(screen.getByTestId("custom-avatar"));
    expect(container.querySelector('[data-slot="message-mark"]')).toBeNull();
  });

  it("keeps the column but visually hides its mark and author for a continued reply", () => {
    const { container } = render(<Message from="assistant" continued><p>More detail.</p></Message>);
    expect(container.querySelector('[data-slot="message-avatar"]')).toHaveClass("invisible");
    expect(screen.getByText("Assistant")).toHaveClass("sr-only");
    expect(container.querySelector('[data-slot="message-header"]')).toHaveClass("sr-only");
  });

  it("shows a same-day time and a dated time for an older message", () => {
    const { container, rerender } = render(<Message from="assistant" sentAt="2026-11-11T09:53:00Z" now={now} timeZone="UTC"><p>Today.</p></Message>);
    let time = container.querySelector("time");
    expect(time).toHaveAttribute("dateTime", "2026-11-11T09:53:00Z");
    expect(time?.textContent).toMatch(/9:53/);
    expect(time).toHaveAttribute("title", expect.stringMatching(/Nov 11/));
    rerender(<Message from="assistant" sentAt="2026-11-09T09:53:00Z" now={now} timeZone="UTC"><p>Earlier.</p></Message>);
    time = container.querySelector("time");
    expect(time?.textContent).toMatch(/Nov 9/);
    expect(time?.textContent).toMatch(/9:53/);
  });

  it("uses the requested zone when comparing calendar days", () => {
    const { container } = render(<Message from="assistant" sentAt="2026-11-11T01:00:00Z" now={new Date("2026-11-11T23:00:00Z")} timeZone="Pacific/Honolulu"><p>Earlier.</p></Message>);
    expect(container.querySelector("time")?.textContent).toMatch(/Nov 10/);
  });

  it("omits missing or invalid times", () => {
    const { container, rerender } = render(<Message from="assistant" sentAt="not a date"><p>First.</p></Message>);
    expect(container.querySelector("time")).toBeNull();
    rerender(<Message from="assistant"><p>Second.</p></Message>);
    expect(container.querySelector("time")).toBeNull();
  });

  it("shows an origin and keeps a continued header visible when origin exists", () => {
    const { container } = render(<Message from="assistant" continued origin="From Slack"><p>Shared.</p></Message>);
    expect(screen.getByText("From Slack")).toBeVisible();
    expect(container.querySelector('[data-slot="message-header"]')).not.toHaveClass("sr-only");
  });

  it("shows translatable cancelled and failed status lines", () => {
    const { rerender } = render(<Message from="assistant" status="cancelled"><p>Partial.</p></Message>);
    expect(screen.getByRole("status")).toHaveTextContent("This response was cancelled. Any visible text is a saved partial response.");
    rerender(<Message from="assistant" status="cancelled" cancelledLabel="Geannuleerd"><p>Partial.</p></Message>);
    expect(screen.getByRole("status")).toHaveTextContent("Geannuleerd");
    rerender(<Message from="assistant" status="failed"><p>Partial.</p></Message>);
    expect(screen.getByRole("status")).toHaveTextContent("This response did not finish. Review what was saved before retrying.");
    rerender(<Message from="assistant" status="failed" failedLabel="Mislukt"><p>Partial.</p></Message>);
    expect(screen.getByRole("status")).toHaveTextContent("Mislukt");
  });

  it("marks streaming assistant content busy without a status line", () => {
    const { rerender } = render(<Message from="assistant" status="streaming"><p>Writing.</p></Message>);
    expect(screen.getByRole("article")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByRole("status")).toBeNull();
    rerender(<Message from="assistant"><p>Done.</p></Message>);
    expect(screen.getByRole("article")).not.toHaveAttribute("aria-busy");
  });

  it("renders assistant actions only when provided", () => {
    const { container, rerender } = render(<Message from="assistant"><p>Done.</p></Message>);
    expect(container.querySelector('[data-slot="message-actions"]')).toBeNull();
    rerender(<Message from="assistant" actions={<button type="button">Copy</button>}><p>Done.</p></Message>);
    expect(container.querySelector('[data-slot="message-actions"]')).toContainElement(screen.getByRole("button", { name: "Copy" }));
  });

  it("renders user content in a quiet bubble and ignores assistant-only parts", () => {
    const { container, rerender } = render(<Message from="user" avatar={<span data-testid="avatar">A</span>} actions={<button>Copy</button>} status="failed" sentAt="2026-11-11T09:53:00Z" now={now} timeZone="UTC"><p>Find the record.</p></Message>);
    const article = screen.getByRole("article");
    expect(article).toHaveAttribute("data-from", "user");
    expect(screen.getByText("You")).toHaveClass("sr-only");
    expect(container.querySelector('[data-slot="message-bubble"]')).toContainElement(screen.getByText("Find the record."));
    expect(container.querySelector("time")?.textContent).toMatch(/9:53/);
    expect(container.querySelector('[data-slot="message-mark"]')).toBeNull();
    expect(container.querySelector('[data-slot="message-avatar"]')).toBeNull();
    expect(container.querySelector('[data-slot="message-actions"]')).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
    expect(article).not.toHaveAttribute("aria-busy");
    rerender(<Message from="user" author="Me"><p>Again.</p></Message>);
    expect(screen.getByText("Me")).toHaveClass("sr-only");
  });

  it("forwards the root ref, className and DOM attributes", () => {
    const ref = createRef<HTMLElement>();
    render(<Message from="assistant" ref={ref} className="custom-message" data-testid="message"><p>Hi.</p></Message>);
    expect(ref.current).toBe(screen.getByTestId("message"));
    expect(ref.current).toHaveClass("group/message", "custom-message");
  });
});

describe("MessageMark", () => {
  it("supports a registered icon name and forwards its ref and DOM props", () => {
    const ref = createRef<HTMLSpanElement>();
    const { container } = render(<MessageMark icon="inbox" ref={ref} className="custom-mark" data-testid="mark" />);
    expect(ref.current).toBe(screen.getByTestId("mark"));
    expect(ref.current).toHaveAttribute("aria-hidden", "true");
    expect(ref.current).toHaveClass("custom-mark");
    expect(container.querySelector("svg")).toHaveClass("lucide-inbox");
  });
});
