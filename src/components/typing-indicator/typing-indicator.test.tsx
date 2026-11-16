// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { TypingIndicator } from "./typing-indicator";

afterEach(cleanup);

describe("TypingIndicator", () => {
  it("announces a default label and renders three decorative, reduced-motion dots", () => {
    const { container } = render(<TypingIndicator />);
    const status = screen.getByRole("status", { name: "Assistant is responding" });
    expect(status).toHaveAttribute("data-slot", "typing-indicator");
    const dots = container.querySelectorAll(".animate-bounce");
    expect(dots).toHaveLength(3);
    for (const dot of dots) {
      expect(dot).toHaveClass("motion-reduce:animate-none");
      expect(dot.parentElement).toHaveAttribute("aria-hidden", "true");
    }
    expect(dots[0]).toHaveStyle({ animationDelay: "0ms" });
    expect(dots[1]).toHaveStyle({ animationDelay: "160ms" });
    expect(dots[2]).toHaveStyle({ animationDelay: "320ms" });
  });

  it("accepts a translated status label", () => {
    render(<TypingIndicator label="Assistent antwoordt" />);
    expect(screen.getByRole("status", { name: "Assistent antwoordt" })).toBeInTheDocument();
  });

  it("uses MessageMark by default", () => {
    const { container } = render(<TypingIndicator />);
    expect(container.querySelector('[data-slot="message-mark"]')).toBeInTheDocument();
  });

  it("omits the mark for null and accepts a custom avatar", () => {
    const { container, rerender } = render(<TypingIndicator avatar={null} />);
    expect(container.querySelector('[data-slot="message-mark"]')).toBeNull();
    rerender(<TypingIndicator avatar={<span data-testid="custom-avatar">R</span>} />);
    expect(screen.getByTestId("custom-avatar")).toBeInTheDocument();
    expect(container.querySelector('[data-slot="message-mark"]')).toBeNull();
  });

  it("forwards ref, className and DOM attributes", () => {
    const ref = createRef<HTMLDivElement>();
    render(<TypingIndicator ref={ref} className="custom-typing" data-testid="typing" />);
    expect(ref.current).toBe(screen.getByTestId("typing"));
    expect(ref.current).toHaveClass("custom-typing");
  });

  it("shows the inline label once in a polite status with a compact mark and decorative dots", () => {
    const { container, rerender } = render(<TypingIndicator variant="inline" busy label="Rev is replying…" />);
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveAttribute("data-variant", "inline");
    expect(status).toHaveTextContent("Rev is replying…");
    expect(status.querySelectorAll('[data-slot="message-mark"]')).toHaveLength(1);
    expect(status.querySelector('[data-slot="message-mark"]')).toHaveClass("size-(--size-step-5)");
    expect(container.querySelectorAll(".motion-reduce\\:animate-none")).toHaveLength(3);
    expect(status.querySelectorAll(':scope > [aria-hidden="true"]')).toHaveLength(2);
    rerender(<TypingIndicator variant="inline" busy label="Rev is replying…" />);
    expect(screen.getAllByText("Rev is replying…")).toHaveLength(1);
  });
});
