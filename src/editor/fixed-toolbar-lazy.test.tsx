// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

// An old tab after a deploy can fail to load the text-style controls' chunk.
vi.mock("./text-style-controls", () => { throw new Error("Failed to fetch dynamically imported module"); });
const { Editor } = await import("./editor");

afterEach(cleanup);

describe("Editor toolbar when the text-style controls fail to load", () => {
  it("keeps the editor and the rest of the toolbar, without the controls", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Editor aria-label="Reply" toolbar profile="email" defaultMarkdown="Hello" />);
    // Let the failed chunk import settle and React render the result.
    await new Promise((resolve) => setTimeout(resolve, 300));
    const toolbar = screen.getByRole("toolbar", { name: "Editor formatting" });
    expect(within(toolbar).getByRole("button", { name: "Bold" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Text color" })).toBeNull();
    expect(screen.getByRole("textbox", { name: "Reply" })).toHaveTextContent("Hello");
  });
});
