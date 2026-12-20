// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LauncherButton } from "./launcher-button";

afterEach(cleanup);

describe("LauncherButton", () => {
  it("is a button named by its title that opens on press", () => {
    const onPress = vi.fn();
    render(<LauncherButton title="Ask Rev anything…" description="Projects · clients" onPress={onPress} />);
    fireEvent.click(screen.getByRole("button", { name: /Ask Rev anything…/ }));
    expect(onPress).toHaveBeenCalledOnce();
  });

  it("keeps an explicit accessible name", () => {
    render(<LauncherButton aria-label="Open Rev AI assistant" title="Ask Rev anything…" />);
    expect(screen.getByRole("button", { name: "Open Rev AI assistant" })).toBeInTheDocument();
  });

  it("renders the mark, both lines and the shortcut in their slots", () => {
    const { container } = render(<LauncherButton leading={<span data-testid="mark" />} title="Ask" description="Hint" shortcut="mod+j" />);
    expect(container.querySelector('[data-slot="launcher-button-leading"]')).toContainElement(screen.getByTestId("mark"));
    expect(container.querySelector('[data-slot="launcher-button-text"]')).toHaveTextContent("AskHint");
    expect(container.querySelector('[data-slot="kbd-group"]')).toBeInTheDocument();
  });

  it("omits optional parts and insets text from the start without a mark", () => {
    const { container } = render(<LauncherButton title="Write a reply…" />);
    expect(container.querySelector('[data-slot="launcher-button-leading"]')).toBeNull();
    expect(container.querySelector('[data-slot="kbd-group"]')).toBeNull();
    expect(container.querySelector('[data-slot="launcher-button"]')).toHaveClass("ps-4");
  });

  it("dims and blocks the pointer when disabled and shortens the transition", () => {
    render(<LauncherButton title="Ask Rev anything…" isDisabled />);
    const button = screen.getByRole("button", { name: /Ask Rev anything…/ });
    expect(button).toBeDisabled();
    expect(button).toHaveClass(
      "data-disabled:opacity-50",
      "data-disabled:cursor-not-allowed",
      "duration-(--duration-fast)",
      "motion-reduce:transition-none",
    );
  });
});
