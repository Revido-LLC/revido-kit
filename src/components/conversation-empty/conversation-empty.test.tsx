// @vitest-environment jsdom
import { createRef } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConversationEmpty, type ConversationSuggestion } from "./conversation-empty";

afterEach(cleanup);

describe("ConversationEmpty", () => {
  it("renders a greeting, optional description, and decorative default icon", () => {
    const { container, rerender } = render(<ConversationEmpty title="What can I help with?" description="Ask about your work." />);
    expect(screen.getByRole("heading", { name: "What can I help with?" })).toBeInTheDocument();
    expect(screen.getByText("Ask about your work.")).toBeInTheDocument();
    expect(container.querySelector("svg.lucide-sparkles")).toHaveAttribute("aria-hidden", "true");
    rerender(<ConversationEmpty title="What can I help with?" />);
    expect(container.querySelector("p")).toBeNull();
  });

  it("resolves a registered icon name", () => {
    const { container } = render(<ConversationEmpty icon="inbox" title="Hello" />);
    expect(container.querySelector("svg.lucide-inbox")).toHaveAttribute("aria-hidden", "true");
  });

  it("shows no suggestions without a callback or with an empty array", () => {
    const suggestions = [{ label: "Summarize projects" }];
    const { rerender } = render(<ConversationEmpty title="Hello" suggestions={suggestions} />);
    expect(screen.queryByRole("list")).toBeNull();
    rerender(<ConversationEmpty title="Hello" suggestions={[]} onSuggestion={vi.fn()} />);
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("names the suggestion list, caps it at four, and passes the pressed object", () => {
    const suggestions: ConversationSuggestion[] = [
      { label: "Summarize projects" },
      { id: "clients", label: "Find clients", icon: "search" },
      { label: "Plan meetings" },
      { label: "Review documents" },
      { label: "Fifth prompt" },
    ];
    const onSuggestion = vi.fn();
    const { rerender } = render(<ConversationEmpty title="Hello" suggestions={suggestions} onSuggestion={onSuggestion} />);
    expect(screen.getByRole("list", { name: "Suggestions" })).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(4);
    expect(screen.queryByRole("button", { name: "Fifth prompt" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Find clients" }));
    expect(onSuggestion).toHaveBeenCalledExactlyOnceWith(suggestions[1]);
    rerender(<ConversationEmpty title="Hello" suggestions={suggestions} onSuggestion={onSuggestion} suggestionsLabel="Ide" />);
    expect(screen.getByRole("list", { name: "Ide" })).toBeInTheDocument();
  });

  it("centers a panel greeting and forwards the section ref, classes and DOM props", () => {
    const ref = createRef<HTMLElement>();
    render(<ConversationEmpty ref={ref} title="Hello" align="center" className="custom-root" data-testid="welcome" />);
    const root = screen.getByTestId("welcome");
    expect(ref.current).toBe(root);
    expect(root).toHaveAttribute("data-slot", "conversation-empty");
    expect(root).toHaveAttribute("data-align", "center");
    expect(root).toHaveClass("items-center", "text-center", "custom-root");
  });
});
