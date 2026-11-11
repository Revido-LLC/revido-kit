// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Editor } from "../editor";

afterEach(cleanup);

// Pasting nested styled spans reads each element's style once: nesting must not cost more than the same spans side by
// side (the old ancestor walk re-read every ancestor's style for each attribute of each span).
describe("pasting nested styled spans", { timeout: 60_000 }, () => {
  const style = `color: #1f497d; font-family: Calibri; ${"mso-ansi-language: en-us; ".repeat(320)}`;
  const nested = `<p>${`<span style="${style}">x`.repeat(400)}${"</span>".repeat(400)}</p>`;
  const flat = `<p>${`<span style="${style}">x</span>`.repeat(400)}</p>`;
  const paste = (html: string) => {
    render(<Editor aria-label="Reply" profile="email" />);
    const start = performance.now();
    fireEvent.paste(screen.getByRole("textbox", { name: "Reply" }), { clipboardData: { files: [], getData: (type: string) => (type === "text/html" ? html : "") } });
    const time = performance.now() - start;
    cleanup();
    return time;
  };
  it("costs about the same as the spans side by side", () => {
    expect(style.length).toBeGreaterThan(8_000);
    const best = (html: string) => Math.min(paste(html), paste(html));
    expect(best(nested)).toBeLessThan(best(flat) * 4 + 50);
  });
});
