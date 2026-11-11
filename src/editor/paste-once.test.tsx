// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

// Count normalizations while keeping the real implementation.
const calls = vi.hoisted(() => ({ count: 0 }));
vi.mock("./paste-html", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./paste-html")>();
  return { ...actual, normalizePastedHtml: (...args: Parameters<typeof actual.normalizePastedHtml>) => { calls.count++; return actual.normalizePastedHtml(...args); } };
});
const { Editor } = await import("./editor");

afterEach(cleanup);

describe("Editor paste normalization", () => {
  it.each(["email", "whatsapp", undefined] as const)("normalizes each pasted HTML once (profile %s)", (profile) => {
    render(<Editor aria-label="Reply" profile={profile} />);
    calls.count = 0;
    const html = '<p><span style="color: #f00">Red</span> <strong>bold</strong></p><ul><li>One</li></ul>';
    fireEvent.paste(screen.getByRole("textbox", { name: "Reply" }), { clipboardData: { files: [], getData: (type: string) => (type === "text/html" ? html : type === "text/plain" ? "Red bold\nOne" : "") } });
    expect(screen.getByRole("textbox", { name: "Reply" })).toHaveTextContent("Red bold");
    expect(calls.count).toBe(1);
  });
});
