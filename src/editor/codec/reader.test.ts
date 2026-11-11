import { describe, expect, it } from "vitest";
import { fromHtml } from "./html";
import { validateRichDoc, type RichDoc, type RichNode } from "./schema";

// fromHtml reads HTML as a browser does (WHATWG parsing): malformed email markup gives the text a reader sees.
const walk = (doc: RichDoc): RichNode[] => doc.content.flatMap(function visit(node): RichNode[] { return [node, ...(node.content ?? []).flatMap(visit)]; });
const lineText = (node: RichNode): string => (node.content ?? []).map((child) => child.type === "hardBreak" ? "\n" : child.text ?? lineText(child)).join("");
const paragraphs = (doc: RichDoc) => walk(doc).filter((node) => node.type === "paragraph" || node.type === "codeBlock").map(lineText);
const read = (html: string) => {
  const doc = fromHtml(html);
  expect(validateRichDoc(doc).ok).toBe(true);
  return doc;
};

describe("fromHtml reads malformed HTML like a browser", () => {
  it("keeps text after a dotted capital I before comments, styles and scripts", () => {
    const comment = read('<p>İSTANBUL İZMİR</p><!--[if gte mso 9]><xml><o:PixelsPerInch>96</o:PixelsPerInch></xml><![endif]--><p>Merhaba</p>');
    expect(paragraphs(comment)).toEqual(["İSTANBUL İZMİR", "Merhaba"]);
    expect(paragraphs(read(`<p>${"İ".repeat(12)}</p><style>p { color: red }</style><p>after</p>`))).toEqual(["İ".repeat(12), "after"]);
    expect(paragraphs(read(`<p>${"İ".repeat(20)}</p><script>alert(1)</script><p>after</p>`))).toEqual(["İ".repeat(20), "after"]);
  });

  it("reads stray quotes in attributes as a browser does", () => {
    expect(paragraphs(read("<p>Hi <img alt=Rod's src=x.png> there</p><p>Bye</p>"))).toEqual(["Hi Rod's there", "Bye"]);
    expect(paragraphs(read("<p data-x=it's>one</p><p>two</p>"))).toEqual(["one", "two"]);
    // An attribute value open until the end of the input: the browser shows nothing of the tag.
    expect(paragraphs(read('<p>before</p><div title="5>World</div>'))).toEqual(["before"]);
  });

  it("closes table cells and rows whose end tags are omitted", () => {
    expect(paragraphs(read("<table><tr><td>a<td>b<tr><td>c<td>d</table>"))).toEqual(["a · b", "c · d"]);
    const rows = Array.from({ length: 45 }, (_, i) => `<tr><td>r${i}<td>v${i}`).join("");
    expect(paragraphs(read(`<table>${rows}</table><p>after</p>`))).toEqual([...Array.from({ length: 45 }, (_, i) => `r${i} · v${i}`), "after"]);
  });

  it("keeps a Gmail list nested directly in a list and content wrapped in a list", () => {
    const nested = read("<ul><li>a</li><ul><li>b</li></ul><li>c</li></ul>");
    expect(paragraphs(nested)).toEqual(["a", "b", "c"]);
    expect(nested.content[0]?.type).toBe("bulletList");
    expect(walk(nested).filter((node) => node.type === "bulletList")).toHaveLength(2);
    expect(paragraphs(read("<ul><div>Item</div></ul>"))).toEqual(["Item"]);
    expect(walk(read("<ul><div>Item</div></ul>")).some((node) => node.type === "listItem")).toBe(true);
  });

  it("survives an unterminated object and unusual comments", () => {
    expect(paragraphs(read('<p>a</p><object data="x.swf"><p>fallback</p>'))).toEqual(["a", "fallback"]);
    expect(paragraphs(read("<p>a<!-->b</p>"))).toEqual(["ab"]);
    expect(paragraphs(read("<p>a<!--->b</p>"))).toEqual(["ab"]);
    expect(paragraphs(read("<p>a<!-- hidden --!>b</p>"))).toEqual(["ab"]);
  });

  it("decodes every named character reference", () => {
    expect(paragraphs(read("<p>&rsquo;quoted&rdquo; &mdash; caf&eacute; &hellip; &euro;5</p>"))).toEqual(["’quoted” — café … €5"]);
  });

  it("reads </br> and a stray </p> as breaks", () => {
    expect(paragraphs(read("<p>a</br>b</p>"))).toEqual(["a\nb"]);
    expect(paragraphs(read("<div>a</p>b</div>"))).toEqual(["a", "", "b"]);
  });

  it("never shows the content of self-closing style and script tags", () => {
    expect(paragraphs(read("<style/>p { color: red }</style><p>x</p><script/>alert(1)</script><p>y</p>"))).toEqual(["x", "y"]);
  });

  it("keeps a link whose unquoted href ends in a slash", () => {
    const doc = read("<p><a href=/path/>link</a></p>");
    expect(walk(doc).find((node) => node.text === "link")?.marks).toEqual([{ type: "link", attrs: { href: "/path/" } }]);
  });

  it("drops the newline right after <pre>", () => {
    const doc = read("<pre>\ncode\n  indented</pre>");
    expect(doc.content[0]).toEqual({ type: "codeBlock", content: [{ type: "text", text: "code\n  indented" }] });
  });

  it("closes an open paragraph when the next one starts", () => {
    expect(paragraphs(read("<p>One<p>Two<p>Three"))).toEqual(["One", "Two", "Three"]);
    expect(paragraphs(read("<p>Before<div>Block</div>After"))).toEqual(["Before", "Block", "After"]);
  });

  it("does not bold Google Docs' normal-weight wrapper", () => {
    const doc = read('<b style="font-weight:normal;" id="docs-internal-guid-1"><p>Plain</p><p><span style="font-weight:700">Bold</span></p></b>');
    expect(walk(doc).find((node) => node.text === "Plain")?.marks).toBeUndefined();
  });

  it("keeps its limits with distinct reasons", () => {
    expect(() => fromHtml("x".repeat(1_000_001))).toThrow(new RangeError("HTML exceeds the 1,000,000-character limit"));
    expect(() => fromHtml(`${"<div>".repeat(101)}x`)).toThrow(new RangeError("HTML is too deeply nested"));
    expect(() => fromHtml("<p>x</p>".repeat(50_001))).toThrow(new RangeError("HTML cannot be stored: Document has more than 100,000 nodes"));
  });

  it("never shows noscript content or its tracking links", () => {
    const doc = read('<p>Story text</p><noscript><img src="https://www.facebook.com/tr?id=1&amp;ev=PageView&amp;noscript=1" height="1" width="1" style="display:none"></noscript><p>More text</p>');
    expect(paragraphs(doc)).toEqual(["Story text", "More text"]);
    expect(JSON.stringify(doc)).not.toContain("facebook");
  });

  it("keeps the text inside SVG and MathML", () => {
    expect(paragraphs(read('<p>Chart: <svg viewBox="0 0 10 10"><title>Hidden title</title><text x="0" y="5">Sales</text><style>text{fill:red}</style></svg> up</p><p><math><mi>x</mi><mo>=</mo><mn>2</mn></math></p>'))).toEqual(["Chart: Sales up", "x=2"]);
  });

  it("reads CSS-only bold, italic, underline and strike-through like the tags", () => {
    const doc = read('<p><span style="font-weight:700">B</span><span style="font-weight: bold">B2</span><span style="font-style:italic">I</span><span style="text-decoration:underline">U</span><span style="text-decoration-line: line-through">S</span><span style="font-weight:400">N</span></p><p style="font-weight:bold">Para</p>');
    const marksOf = (text: string) => walk(doc).find((node) => node.text === text)?.marks?.map((mark) => mark.type).sort();
    expect(marksOf("B")).toEqual(["bold"]);
    expect(marksOf("B2")).toEqual(["bold"]);
    expect(marksOf("I")).toEqual(["italic"]);
    expect(marksOf("U")).toEqual(["underline"]);
    expect(marksOf("S")).toEqual(["strike"]);
    expect(marksOf("N")).toBeUndefined();
    expect(marksOf("Para")).toEqual(["bold"]);
  });

  it("takes a highlight only from an inline element, and keeps a link's own colour", () => {
    const doc = read('<div style="background-color: rgb(255, 255, 255); color: #333"><p>Plain <a href="https://example.com">link</a> <span style="background-color: yellow">marked</span> <a href="https://example.com" style="color: #0563c1">blue</a></p></div>');
    const styleOf = (text: string) => walk(doc).find((node) => node.text === text)?.marks?.find((mark) => mark.type === "textStyle")?.attrs;
    expect(styleOf("Plain ")).toEqual({ color: "#333" });
    expect(styleOf("link")).toBeUndefined();
    expect(styleOf("marked")).toEqual({ color: "#333", backgroundColor: "#ffff00" });
    expect(styleOf("blue")).toEqual({ color: "#0563c1" });
  });

  it("reads xmp and plaintext as preformatted text", () => {
    expect(read("<xmp><b>raw</b></xmp><p>after</p>").content[0]).toEqual({ type: "codeBlock", content: [{ type: "text", text: "<b>raw</b>" }] });
    expect(paragraphs(read("<p>before</p><plaintext><p>all raw"))).toEqual(["before", "<p>all raw"]);
  });

  it("adds no empty paragraph after a table inside a paragraph (quirks mode)", () => {
    expect(paragraphs(read("<p>Intro<table><tr><td>a</td><td>b</td></tr></table>Outro</p>"))).toEqual(["Intro", "a · b", "Outro"]);
  });
});

describe("fromHtml reads styles and preformatted text precisely", () => {
  it("lets the last declaration win", () => {
    const doc = read('<p><span style="color: red; color: blue">x</span></p>');
    expect(walk(doc).find((node) => node.text === "x")?.marks).toEqual([{ type: "textStyle", attrs: { color: "#0000ff" } }]);
  });

  it("reads <listing> like <pre>, keeping its markup's text", () => {
    expect(read("<listing><b>bold</b> rest</listing>").content[0]).toEqual({ type: "codeBlock", content: [{ type: "text", text: "bold rest" }] });
  });

  it("keeps a table cell's and row's CSS bold in the flattened row", () => {
    const doc = read('<table><tr><td style="font-weight:700">Total</td><td>9</td></tr><tr style="font-style:italic"><td>Note</td></tr></table>');
    expect(walk(doc).find((node) => node.text === "Total")?.marks).toEqual([{ type: "bold" }]);
    expect(walk(doc).find((node) => node.text === "9")?.marks).toBeUndefined();
    expect(walk(doc).find((node) => node.text === "Note")?.marks).toEqual([{ type: "italic" }]);
  });
});

describe("serializeHtml round trip", () => {
  it("keeps a leading blank line in <pre> through paste serialization", async () => {
    const { readHtml, serializeHtml } = await import("./html-reader");
    const html = serializeHtml(readHtml("<pre>\n\nfirst line after a blank</pre>", { textStyle: true, alignment: true }));
    expect(fromHtml(html).content[0]).toEqual({ type: "codeBlock", content: [{ type: "text", text: "\nfirst line after a blank" }] });
  });
});
