// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EditorReadOnly } from "./read-only";
import { fromMarkdown } from "./codec/from-markdown";
import type { RichDoc } from "./codec/schema";
afterEach(cleanup);
describe("EditorReadOnly", () => {
  it("renders mentions and document identities as links", () => {
    render(
      <EditorReadOnly markdown="Ping @[Ana](user:u1) about [[id:d7|Spec]]" />
    );
    expect(screen.getByRole("link", { name: "@Ana" })).toHaveAttribute(
      "href",
      "#user:u1"
    );
    expect(screen.getByRole("link", { name: "Spec" })).toHaveAttribute(
      "href",
      "#doc:d7"
    );
    expect(screen.queryByRole("textbox")).toBeNull();
  });
  it("highlights comment marks and supplied ranges through the same renderer", () => {
    const onAnchorClick = vi.fn();
    render(
      <EditorReadOnly
        value={fromMarkdown("hello world")}
        commentAnchors={{
          anchors: [{ id: "c1", from: 7, to: 12 }],
          onAnchorClick,
        }}
      />
    );
    const highlight = screen.getByText("world");
    expect(highlight.tagName).toBe("MARK");
    fireEvent.click(highlight);
    expect(onAnchorClick).toHaveBeenCalledWith("c1");
  });
  it("renders persisted anchors without app providers", () => {
    const value: RichDoc = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "commented",
              marks: [{ type: "commentAnchor", attrs: { id: "c1" } }],
            },
          ],
        },
      ],
    };
    render(<EditorReadOnly value={value} />);
    expect(screen.getByText("commented").closest("mark")).toHaveAttribute(
      "data-comment-anchor",
      "c1"
    );
  });
  it("uses canonical JSON before fallback Markdown and renders tables and tasks", () => {
    render(
      <EditorReadOnly
        value={fromMarkdown(
          "- [x] Done\n- [ ] Pending\n\n| Name | State |\n| --- | --- |\n| Ana | Ready |"
        )}
        markdown="fallback"
      />
    );
    expect(screen.queryByText("fallback")).toBeNull();
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText("Done")).toBeInTheDocument();
    expect(screen.getAllByRole("checkbox")[0]).toBeChecked();
    expect(screen.getAllByRole("checkbox")[1]).not.toBeChecked();
  });
  it("treats raw HTML as text and refuses unsafe JSON URLs", () => {
    const { container } = render(
      <EditorReadOnly markdown='<script>alert("x")</script>' />
    );
    expect(container.querySelector("script")).toBeNull();
    expect(container.textContent).toContain("<script>");
    expect(() =>
      render(
        <EditorReadOnly
          value={{
            type: "doc",
            content: [
              {
                type: "paragraph",
                content: [
                  { type: "image", attrs: { src: "javascript:bad()" } },
                ],
              },
            ],
          }}
        />
      )
    ).toThrow(/image URL/);
  });
});
