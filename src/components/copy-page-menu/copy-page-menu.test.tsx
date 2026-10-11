// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CopyPageMenu } from "./copy-page-menu";

const writeText = vi.fn();
const originalClipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");

beforeEach(() => {
  writeText.mockReset().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  if (originalClipboard) Object.defineProperty(navigator, "clipboard", originalClipboard);
  else Reflect.deleteProperty(navigator, "clipboard");
});

function openMenu() {
  fireEvent.click(screen.getByRole("button", { name: "More page actions" }));
}

describe("CopyPageMenu", () => {
  it("fetches and copies Markdown from the primary button", async () => {
    const fetchMarkdown = vi.fn().mockResolvedValue(new Response("# Button\n\nUse Kit Button."));
    vi.stubGlobal("fetch", fetchMarkdown);
    render(<CopyPageMenu markdownUrl="/design/docs/button.md" />);

    fireEvent.click(screen.getByRole("button", { name: "Copy page" }));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith("# Button\n\nUse Kit Button."));
    expect(fetchMarkdown).toHaveBeenCalledWith("/design/docs/button.md");
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");
  });

  it("copies custom Markdown through the menu without fetching", async () => {
    const fetchMarkdown = vi.fn();
    vi.stubGlobal("fetch", fetchMarkdown);
    const getMarkdown = vi.fn().mockResolvedValue("# Custom page");
    render(<CopyPageMenu markdownUrl="/docs.md" getMarkdown={getMarkdown} />);
    openMenu();

    const item = screen.getByRole("menuitem", { name: "Copy page as Markdown" });
    expect(item).toHaveAccessibleDescription("Copy the full page to your clipboard.");
    fireEvent.click(item);

    await waitFor(() => expect(writeText).toHaveBeenCalledWith("# Custom page"));
    expect(getMarkdown).toHaveBeenCalledTimes(1);
    expect(fetchMarkdown).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("offers a Markdown link that opens in a new tab", () => {
    render(<CopyPageMenu markdownUrl="/design/docs/button.md" />);
    openMenu();
    const item = screen.getByRole("menuitem", { name: "View as Markdown" });
    expect(item).toHaveAttribute("href", "/design/docs/button.md");
    expect(item).toHaveAttribute("target", "_blank");
    expect(item).toHaveAttribute("rel", "noopener noreferrer");
    expect(item).toHaveAccessibleDescription("Open the Markdown page in a new tab.");
  });

  it("copies a ready-to-paste agent instruction with an absolute URL", async () => {
    render(<CopyPageMenu markdownUrl="/design/docs/button.md" />);
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: "Copy link for AI agents" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(
      `Read ${new URL("/design/docs/button.md", window.location.href).href} and follow it when building with Revido Kit.`,
    ));
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
  });

  it("supports a custom label and agent instruction", async () => {
    const instruction = vi.fn((url: string) => `Build from ${url}`);
    render(<CopyPageMenu label="Copy guide" markdownUrl="https://docs.example.com/guide.md" agentInstruction={instruction} />);
    expect(screen.getByRole("button", { name: "Copy guide" })).toBeInTheDocument();
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: "Copy link for AI agents" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("Build from https://docs.example.com/guide.md"));
    expect(instruction).toHaveBeenCalledWith("https://docs.example.com/guide.md");
  });

  it("clears the Copied feedback after two seconds", async () => {
    render(<CopyPageMenu markdownUrl="/docs.md" getMarkdown={async () => "# Page"} />);
    vi.useFakeTimers();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Copy page" })));
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1999));
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByRole("button", { name: "Copy page" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("opens, navigates and closes the menu from the keyboard", async () => {
    render(<CopyPageMenu markdownUrl="/docs.md" />);
    const trigger = screen.getByRole("button", { name: "More page actions" });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Copy page as Markdown" })).toHaveFocus());
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "View as Markdown" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("does not copy an HTTP error response or announce success", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Sign in", { status: 401 })));
    render(<CopyPageMenu markdownUrl="/docs.md" />);
    fireEvent.click(screen.getByRole("button", { name: "Copy page" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Unable to copy"));
    expect(writeText).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Copied" })).toBeNull();
  });

  it("announces clipboard errors and allows retry", async () => {
    writeText.mockRejectedValueOnce(new Error("Permission denied"));
    render(<CopyPageMenu markdownUrl="/docs.md" getMarkdown={async () => "# Page"} />);
    fireEvent.click(screen.getByRole("button", { name: "Copy page" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Unable to copy"));
    fireEvent.click(screen.getByRole("button", { name: "Copy page" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Copied"));
    expect(writeText).toHaveBeenCalledTimes(2);
  });

  it("handles browsers without the clipboard API", async () => {
    Reflect.deleteProperty(navigator, "clipboard");
    render(<CopyPageMenu markdownUrl="/docs.md" getMarkdown={async () => "# Page"} />);
    fireEvent.click(screen.getByRole("button", { name: "Copy page" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Unable to copy"));
    expect(writeText).not.toHaveBeenCalled();
  });
});
