// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { InlineRichText, parseInlineRichText } from "./inline-rich-text";

afterEach(cleanup);

describe("parseInlineRichText", () => {
  it("parses a link and preserves surrounding text", () => {
    expect(parseInlineRichText("[D-9002](https://x.test/d) — Acme")).toEqual([
      { type: "link", url: "https://x.test/d", children: [{ type: "text", text: "D-9002" }] },
      { type: "text", text: " — Acme" },
    ]);
  });

  it("allows one bracket level in labels and one parenthesis level in URLs", () => {
    expect(parseInlineRichText("[[SP Demo] Delivery (ACME-APP-M8)](https://x.test/a)")).toEqual([
      { type: "link", url: "https://x.test/a", children: [{ type: "text", text: "[SP Demo] Delivery (ACME-APP-M8)" }] },
    ]);
    expect(parseInlineRichText("[Rev](https://en.wikipedia.org/wiki/Rev_(disambiguation))")).toEqual([
      { type: "link", url: "https://en.wikipedia.org/wiki/Rev_(disambiguation)", children: [{ type: "text", text: "Rev" }] },
    ]);
  });

  it("parses bold around links and inside link labels without nesting bold", () => {
    expect(parseInlineRichText("**[D-1](https://x.test/d)**")).toEqual([
      { type: "bold", children: [{ type: "link", url: "https://x.test/d", children: [{ type: "text", text: "D-1" }] }] },
    ]);
    expect(parseInlineRichText("[**D-1**](https://x.test/d)")).toEqual([
      { type: "link", url: "https://x.test/d", children: [{ type: "bold", children: [{ type: "text", text: "D-1" }] }] },
    ]);
    expect(parseInlineRichText("**on_track** this week")).toEqual([
      { type: "bold", children: [{ type: "text", text: "on_track" }] },
      { type: "text", text: " this week" },
    ]);
    expect(parseInlineRichText("**a **b** c**")).toEqual([
      { type: "bold", children: [{ type: "text", text: "a " }] },
      { type: "text", text: "b" },
      { type: "bold", children: [{ type: "text", text: " c" }] },
    ]);
  });

  it("converts one bare URL into a link with a concise label", () => {
    expect(parseInlineRichText("https://x.test/path/")).toEqual([
      { type: "link", url: "https://x.test/path/", children: [{ type: "text", text: "x.test/path" }] },
    ]);
  });

  it("keeps unsupported or incomplete syntax as one literal text token", () => {
    const literals = [
      "[x](javascript:alert(1))", "[x](/relative)", "*one star*", "_under_scores_", "`code`",
      "~25–28%", "# 3", "1. Core", "<b>html</b>", "**bold", "[label](https://x.test",
    ];
    for (const literal of literals) expect(parseInlineRichText(literal)).toEqual([{ type: "text", text: literal }]);
  });

  it("parses two links in one string", () => {
    expect(parseInlineRichText("[A](https://x.test/a) and [B](https://x.test/b)")).toEqual([
      { type: "link", url: "https://x.test/a", children: [{ type: "text", text: "A" }] },
      { type: "text", text: " and " },
      { type: "link", url: "https://x.test/b", children: [{ type: "text", text: "B" }] },
    ]);
  });
});

describe("InlineRichText", () => {
  it("renders an external link followed by literal text", () => {
    const { container } = render(<InlineRichText>[D-9002](https://x.test/dash/deals/D-9002) — Acme retainer Q2</InlineRichText>);
    const link = screen.getByRole("link", { name: /^D-9002/ });
    expect(link).toHaveAttribute("href", "https://x.test/dash/deals/D-9002");
    expect(link).toHaveAttribute("target", "_blank");
    expect(container).toHaveTextContent(" — Acme retainer Q2");
    expect(container.textContent).not.toContain("](");
  });

  it("resolves a URL to an in-app path", () => {
    render(<InlineRichText resolveHref={(url) => new URL(url).pathname}>[D-9002](https://x.test/dash/deals/D-9002)</InlineRichText>);
    const link = screen.getByRole("link", { name: "D-9002" });
    expect(link).toHaveAttribute("href", "/dash/deals/D-9002");
    expect(link).not.toHaveAttribute("target");
  });

  it("renders bold with trailing text", () => {
    const { container } = render(<InlineRichText>**on_track** this week</InlineRichText>);
    expect(container.querySelector("strong")).toHaveTextContent("on_track");
    expect(container).toHaveTextContent("on_track this week");
  });

  it("renders a bracketed label as one link", () => {
    render(<InlineRichText>[[SP Demo] Delivery (ACME-APP-M8)](https://x.test/a)</InlineRichText>);
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link")).toHaveTextContent("[SP Demo] Delivery (ACME-APP-M8)");
  });

  it("renders link inside bold and bold inside link", () => {
    const { container } = render(<InlineRichText>**[D-1](https://x.test/d)** and [**D-1**](https://x.test/d)</InlineRichText>);
    expect(container.querySelector("strong a")).toBeInTheDocument();
    expect(container.querySelector("a strong")).toBeInTheDocument();
  });

  it("preserves the closing parenthesis in a URL", () => {
    render(<InlineRichText>[Rev](https://en.wikipedia.org/wiki/Rev_(disambiguation))</InlineRichText>);
    expect(screen.getByRole("link")).toHaveAttribute("href", "https://en.wikipedia.org/wiki/Rev_(disambiguation)");
  });

  it("renders a bare URL without its scheme or trailing slash in the label", () => {
    render(<InlineRichText>https://x.test/path/</InlineRichText>);
    expect(screen.getByRole("link")).toHaveTextContent("x.test/path");
    expect(screen.getByRole("link")).toHaveAttribute("href", "https://x.test/path/");
  });

  it("renders unsupported syntax literally without rich elements", () => {
    const literals = ["[x](javascript:alert(1))", "[x](/relative)", "*one star*", "_under_scores_", "`code`", "~25–28%", "# 3", "1. Core", "<b>html</b>", "**bold", "[label](https://x.test"];
    for (const literal of literals) {
      const { container, unmount } = render(<InlineRichText>{literal}</InlineRichText>);
      expect(container).toHaveTextContent(literal);
      expect(container.querySelector("a, strong, em, code, del, ol, h1, h2, h3, h4, h5, h6")).toBeNull();
      unmount();
    }
  });

  it("keeps natural word spacing in a flex parent by wrapping tokens in one inline context", () => {
    const { container } = render(
      <div className="flex items-center gap-1">
        <InlineRichText>Milestone [M-12](https://x.test/m/12) is **on track** for Friday's release.</InlineRichText>
      </div>,
    );
    const inline = container.querySelector('[data-slot="inline-rich-text"]')!;
    expect(inline.tagName).toBe("SPAN");
    expect(inline).toHaveClass("inline");
    expect(inline.textContent).toContain(" is ");
    expect(inline.textContent).toContain("on track");
    expect(inline.textContent).toContain(" for Friday's release.");
    // The flex parent sees a single item, so whitespace-only text nodes between
    // the link and bold are not dropped as anonymous flex items.
    expect(container.firstElementChild!.children).toHaveLength(1);
    expect(container.firstElementChild!.firstElementChild).toBe(inline);
  });

  it("keeps short link labels together and lets long ones wrap", () => {
    const long = "A".repeat(40);
    render(<InlineRichText>{`[1234567890](https://x.test/a) [${long}](https://x.test/b)`}</InlineRichText>);
    const [shortLink, longLink] = screen.getAllByRole("link");
    expect(shortLink).toHaveClass("whitespace-nowrap");
    expect(longLink).not.toHaveClass("whitespace-nowrap");
  });

  it("renders two links in one string", () => {
    render(<InlineRichText>[A](https://x.test/a) and [B](https://x.test/b)</InlineRichText>);
    expect(screen.getAllByRole("link")).toHaveLength(2);
  });
  it("ignores a resolved href that is not an in-app path or an http(s) URL", () => {
    for (const unsafe of ["//evil.test/phish", "/\\evil.test", "javascript:alert(1)", "data:text/html,x", ""]) {
      const { container, unmount } = render(<InlineRichText resolveHref={() => unsafe}>[D-1](https://x.test/dash/deals/D-1)</InlineRichText>);
      expect(container.querySelector("a")).toHaveAttribute("href", "https://x.test/dash/deals/D-1");
      unmount();
    }
    const { container } = render(<InlineRichText resolveHref={() => "/dash/deals/D-1?tab=notes#top"}>[D-1](https://x.test/dash/deals/D-1)</InlineRichText>);
    expect(container.querySelector("a")).toHaveAttribute("href", "/dash/deals/D-1?tab=notes#top");
  });
});
