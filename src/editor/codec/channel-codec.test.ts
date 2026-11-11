// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { fromHtml, fromWhatsAppMarkup, toHtml, toWhatsAppMarkup } from "./index";
import { fromMarkdown } from "./from-markdown";
import { toMarkdown } from "./to-markdown";
import fixtures from "./fixtures/heedbox-8-text-color.json";
import { validateRichDoc, type RichDoc, type RichMark, type RichNode } from "./schema";

const text = (value: string, marks?: RichMark[]): RichNode => ({ type: "text", text: value, ...(marks?.length ? { marks } : {}) });
const paragraph = (...content: RichNode[]): RichNode => ({ type: "paragraph", ...(content.length ? { content } : {}) });
const documentWith = (...content: RichNode[]): RichDoc => ({ type: "doc", content });
const walk = (doc: RichDoc): RichNode[] => doc.content.flatMap(function visit(node): RichNode[] { return [node, ...(node.content ?? []).flatMap(visit)]; });
const plainText = (doc: RichDoc) => walk(doc).filter((node) => node.type === "text").map((node) => node.text).join("");

// Canonical JSON keeps persistence metadata that transport codecs deliberately omit.
const emailRoundTrip = (doc: RichDoc) => {
  const html = toHtml(doc, { profile: "email" });
  const restored = fromHtml(html);
  expect(validateRichDoc(restored).ok).toBe(true);
  expect(toHtml(restored, { profile: "email" })).toBe(html);
  return { html, restored };
};
const whatsAppRoundTrip = (doc: RichDoc) => {
  const markup = toWhatsAppMarkup(doc);
  const restored = fromWhatsAppMarkup(markup);
  expect(validateRichDoc(restored).ok).toBe(true);
  expect(toWhatsAppMarkup(restored)).toBe(markup);
  return { markup, restored };
};

describe("toHtml", () => {
  it("writes minimal escaped email HTML with every allowed inline mark", () => {
    const doc = documentWith(paragraph(text('<Hello & "world">'), ...["bold", "italic", "underline", "strike", "code"].flatMap((type) => [text(" "), text(type, [{ type }])]), text(" Site", [{ type: "link", attrs: { href: "https://example.com/?a=1&b=2" } }])));
    const { html, restored } = emailRoundTrip(doc);
    expect(html).toContain("&lt;Hello &amp;");
    for (const tag of ["strong", "em", "u", "s", "code", "a"])
      expect(html).toContain(`<${tag}${tag === "a" ? " " : ">"}`);
    expect(html).toContain('href="https://example.com/?a=1&amp;b=2"');
    expect(html).not.toMatch(/class=|data-|onclick|target=/);
    expect(plainText(restored)).toBe(plainText(doc));
  });

  it("round-trips nested lists, blockquotes, code blocks and hard breaks", () => {
    const doc = fromMarkdown("- First\n  1. Nested\n  2. Next\n- Second\n\n> **Quoted**\n>\n> More\n\n```\nconst x = '<tag>'\n```\n\nBefore  \nAfter");
    const { html, restored } = emailRoundTrip(doc);
    for (const tag of ["ul", "ol", "li", "blockquote", "pre", "br"])
      expect(html).toContain(`<${tag}`);
    expect(plainText(restored)).toBe(plainText(doc));
    expect(restored.content[0]?.content?.[0]?.content?.some((node) => node.type === "orderedList")).toBe(true);
  });

  it("round-trips paragraph alignment only for the email profile", () => {
    const doc = documentWith({ ...paragraph(text("Aligned")), attrs: { textAlign: "center", blockId: "private-id" } });
    const { html, restored } = emailRoundTrip(doc);
    expect(html).toMatch(/text-align:\s*center/);
    expect(restored.content[0]?.attrs?.textAlign).toBe("center");
    expect(html).not.toContain("private-id");
    expect(toHtml(doc, { profile: "whatsapp" })).not.toContain("text-align");
  });

  it("omits unsupported nodes and marks while keeping their readable text", () => {
    const doc = fromMarkdown("# Title\n\n==Highlight== and [link](https://example.com)\n\n- [x] Done\n\n![Photo](/photo.png)");
    const html = toHtml(doc, { profile: "whatsapp" });
    expect(html).not.toMatch(/<h[1-6]|<a\b|<mark\b|<input\b|<img\b/);
    expect(html).toContain("Title");
    expect(html).toContain("link");
    expect(html).toContain("Done");
  });

  it.each(["javascript:alert(1)", "data:text/html,bad", "//evil.example/path", "https://user:password@example.com", "java\nscript:bad"])("never emits unsafe href %s", (href) => {
    const html = toHtml(documentWith(paragraph(text("Safe label", [{ type: "link", attrs: { href } }]))));
    expect(html).not.toContain("href=");
    expect(html).toContain("Safe label");
  });

  it.each(["https://example.com", "http://example.com", "mailto:person@example.com", "/guide", "guides/spec.md"])("retains the supported safe href %s", (href) => {
    const { restored } = emailRoundTrip(documentWith(paragraph(text("Link", [{ type: "link", attrs: { href } }]))));
    expect(walk(restored).flatMap((node) => node.marks ?? [])).toContainEqual(expect.objectContaining({ type: "link", attrs: expect.objectContaining({ href }) }));
  });
});

describe("fromHtml", () => {
  it("parses and serializes without browser globals for server send paths", () => {
    vi.stubGlobal("document", undefined);
    vi.stubGlobal("window", undefined);
    try {
      expect(toHtml(fromHtml("<p><strong>Server</strong></p>"))).toBe("<p><strong>Server</strong></p>");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("accepts the email HTML subset and decodes entities exactly once", () => {
    const html = '<p><strong>Bold</strong> <em>italic</em> <u>under</u> <s>strike</s> <code>code</code><br>&lt;tag&gt; &amp; &amp;lt;</p><ol start="3"><li><p>Third</p></li></ol>';
    const doc = fromHtml(html);
    expect(validateRichDoc(doc).ok).toBe(true);
    const marks = walk(doc).flatMap((node) => node.marks?.map((mark) => mark.type) ?? []);
    expect(marks).toEqual(expect.arrayContaining(["bold", "italic", "underline", "strike", "code"]));
    expect(plainText(doc)).toContain("<tag> & &lt;");
    expect(doc.content[1]?.attrs?.start).toBe(3);
  });

  it("drops active HTML and unsafe attributes instead of persisting executable content", () => {
    const doc = fromHtml('<script>alert("script")</script><style>body{display:none}</style><p onclick="alert(1)"><a href="javascript:alert(1)">Label</a><img src="bad" onerror="alert(1)"><iframe src="evil">frame</iframe>Safe</p>');
    const html = toHtml(doc);
    expect(validateRichDoc(doc).ok).toBe(true);
    expect(html).not.toMatch(/script|style|onclick|onerror|iframe|javascript|<img/);
    expect(html).toContain("Label");
    expect(html).toContain("Safe");
  });

  it("refuses entity-obfuscated executable hrefs", () => {
    const html = toHtml(fromHtml('<p><a href="jav&#97;script:alert(1)">Label</a></p>'));
    expect(html).not.toContain("href=");
    expect(html).toContain("Label");
  });

  it("returns a valid editable empty paragraph for empty input", () => {
    const doc = fromHtml("");
    expect(doc.content[0]?.type).toBe("paragraph");
    expect(validateRichDoc(doc).ok).toBe(true);
    expect(plainText(doc)).toBe("");
  });

  it("tolerates malformed HTML without introducing invalid nesting", () => {
    const doc = fromHtml("<ul><li>First<li><strong>Second</ul><p>After");
    expect(validateRichDoc(doc).ok).toBe(true);
    expect(plainText(doc)).toContain("After");
  });
});

describe("toWhatsAppMarkup", () => {
  it("uses WhatsApp's single-character marks and inline monospace syntax", () => {
    const doc = documentWith(paragraph(text("Bold", [{ type: "bold" }]), text(" "), text("italic", [{ type: "italic" }]), text(" "), text("strike", [{ type: "strike" }]), text(" "), text("code", [{ type: "code" }])));
    const { markup, restored } = whatsAppRoundTrip(doc);
    expect(markup).toBe("*Bold* _italic_ ~strike~ `code`");
    expect(plainText(restored)).toBe("Bold italic strike code");
    expect(walk(restored).flatMap((node) => node.marks?.map((mark) => mark.type) ?? [])).toEqual(expect.arrayContaining(["bold", "italic", "strike", "code"]));
  });

  it("round-trips literal delimiters inside inline monospace", () => {
    const value = "*literal* _word_ ~strike~ `ticks` \\path";
    const { restored } = whatsAppRoundTrip(documentWith(paragraph(text(value, [{ type: "code" }]))));
    expect(plainText(restored)).toBe(value);
    expect(walk(restored).find((node) => node.type === "text")?.marks).toEqual([{ type: "code" }]);
  });

  it("preserves combined inline formatting across the round trip", () => {
    const doc = documentWith(paragraph(text("Combined", [{ type: "bold" }, { type: "italic" }, { type: "strike" }])));
    const { restored } = whatsAppRoundTrip(doc);
    expect(walk(restored).find((node) => node.type === "text")?.marks?.map((mark) => mark.type)).toEqual(expect.arrayContaining(["bold", "italic", "strike"]));
    expect(plainText(restored)).toBe("Combined");
  });

  it("round-trips bullets, numbered and nested lists, quotes and fenced monospace", () => {
    const doc = fromMarkdown("- First\n  1. Nested\n  2. Next\n- Second\n\n1. One\n2. Two\n\n> Quote\n>\n> More\n\n```\nconst x = '*literal*'\n_second_\n```");
    const { markup, restored } = whatsAppRoundTrip(doc);
    expect(markup).toContain("- First");
    expect(markup).toContain("1. One");
    expect(markup).toContain("> Quote");
    expect(markup).toContain("```\nconst x = '*literal*'\n_second_\n```");
    expect(plainText(restored)).toBe(plainText(doc));
    expect(restored.content[0]?.content?.[0]?.content?.some((node) => node.type === "orderedList")).toBe(true);
  });

  it.each(["Literal *asterisks* and _underscores_", "\\path\\file * _ ~ `", "- literal bullet", "1. literal number", "> literal quote"])("escapes literal punctuation without creating formatting: %s", (value) => {
    const { restored } = whatsAppRoundTrip(documentWith(paragraph(text(value))));
    expect(plainText(restored)).toBe(value);
    expect(walk(restored).flatMap((node) => node.marks ?? [])).toEqual([]);
    expect(restored.content[0]?.type).toBe("paragraph");
  });

  it("keeps literal punctuation inside formatted text", () => {
    const value = "*actual* _characters_";
    const { restored } = whatsAppRoundTrip(documentWith(paragraph(text(value, [{ type: "bold" }]))));
    expect(plainText(restored)).toBe(value);
    expect(walk(restored).find((node) => node.type === "text")?.marks).toContainEqual({ type: "bold" });
  });

  it("drops channel-unsupported formatting while retaining readable labels", () => {
    const doc = documentWith(paragraph(text("Under", [{ type: "underline" }]), text(" "), text("Site", [{ type: "link", attrs: { href: "https://example.com" } }])));
    expect(toWhatsAppMarkup(doc)).toBe("Under Site");
  });
});

describe("fromWhatsAppMarkup", () => {
  it("does not treat escaped delimiters as formatting", () => {
    const doc = fromWhatsAppMarkup("\\*literal\\* \\_literal\\_");
    expect(plainText(doc)).toBe("*literal* _literal_");
    expect(walk(doc).flatMap((node) => node.marks ?? [])).toEqual([]);
  });

  it("keeps unmatched delimiters as literal text", () => {
    const doc = fromWhatsAppMarkup("*unfinished _ and ~");
    expect(plainText(doc)).toBe("*unfinished _ and ~");
    expect(walk(doc).flatMap((node) => node.marks ?? [])).toEqual([]);
  });

  it("leaves markup punctuation literal inside inline and fenced code", () => {
    const doc = fromWhatsAppMarkup("`*literal* _word_`\n\n```\n~literal~\n```");
    const code = walk(doc).find((node) => node.type === "text" && node.marks?.some((mark) => mark.type === "code"));
    expect(code?.text).toBe("*literal* _word_");
    expect(code?.marks?.map((mark) => mark.type)).toEqual(["code"]);
    expect(doc.content[1]?.type).toBe("codeBlock");
    expect(doc.content[1]?.content?.[0]?.text).toBe("~literal~");
  });

  it("returns a valid empty paragraph for empty markup", () => {
    const doc = fromWhatsAppMarkup("");
    expect(doc.content[0]?.type).toBe("paragraph");
    expect(validateRichDoc(doc).ok).toBe(true);
    expect(plainText(doc)).toBe("");
  });
});

describe("WhatsApp monospace punctuation", () => {
  it("keeps literal punctuation raw inside inline code for external WhatsApp consumers", () => {
    const doc = documentWith(paragraph(text("*literal* _word_", [{ type: "code" }])));
    expect(toWhatsAppMarkup(doc)).toBe("`*literal* _word_`");
    expect(plainText(fromWhatsAppMarkup(toWhatsAppMarkup(doc)))).toBe("*literal* _word_");
  });
});

describe("WhatsApp composite and block round trips", () => {
  it("does not close outer emphasis on code delimiters inside monospace", () => {
    const doc = documentWith(paragraph(text("a*b_c~d", [{ type: "bold" }, { type: "italic" }, { type: "code" }])));
    const { restored } = whatsAppRoundTrip(doc);
    expect(plainText(restored)).toBe("a*b_c~d");
    expect(walk(restored).find((node) => node.type === "text")?.marks?.map((mark) => mark.type)).toEqual(["bold", "italic", "code"]);
  });
  it("preserves backslashes before literal code fence lines", () => {
    for (const value of ["```", "\\```", "\\\\```", "*literal*\n\\```\ntext"]) {
      const doc = documentWith({ type: "codeBlock", content: [text(value)] });
      expect(plainText(whatsAppRoundTrip(doc).restored)).toBe(value);
    }
  });
  it("preserves empty paragraphs between, before and after authored blocks", () => {
    const doc = documentWith(paragraph(), paragraph(text("First")), paragraph(), paragraph(text("Last")), paragraph());
    const { restored } = whatsAppRoundTrip(doc);
    expect(restored.content.map((node) => node.content?.[0]?.text ?? "")).toEqual(["", "First", "", "Last", ""]);
  });
  it("keeps a greater-than sign without a space literal", () => {
    const { restored } = whatsAppRoundTrip(documentWith(paragraph(text(">literal"))));
    expect(restored.content[0]?.type).toBe("paragraph");
    expect(plainText(restored)).toBe(">literal");
  });
});

describe("WhatsApp marked newlines", () => {
  it("normalizes literal newlines in text runs into separately marked lines", () => {
    const doc = documentWith(paragraph(text("One\nTwo", [{ type: "bold" }, { type: "italic" }])));
    const { markup, restored } = whatsAppRoundTrip(doc);
    expect(markup).toBe("*_One_*\n*_Two_*");
    expect(walk(restored).some((node) => node.type === "hardBreak")).toBe(true);
  });
});

describe("fromHtml quoted attributes", () => {
  it("accepts greater-than signs inside quoted attribute values", () => {
    const doc = fromHtml('<p title="a>b"><a href="https://example.com?a=>">hello</a></p>');
    expect(plainText(doc)).toBe("hello");
    expect(walk(doc).flatMap((node) => node.marks ?? [])).toContainEqual({ type: "link", attrs: { href: "https://example.com?a=>" } });
  });
});

describe("email text style", () => {
  const styled = (value: string, attrs: Record<string, unknown>, ...marks: RichMark[]) => text(value, [...marks, { type: "textStyle", attrs }]);
  const styleOf = (doc: RichDoc, value: string) => walk(doc).find((node) => node.text === value)?.marks?.find((mark) => mark.type === "textStyle")?.attrs;

  it("round-trips literal colours, font size and font family through the email profile", () => {
    const doc = documentWith(paragraph(
      styled("Red", { color: "#ff0000" }),
      text(" "),
      styled("Marked", { backgroundColor: "rgb(255, 255, 0)" }),
      text(" "),
      styled("Big", { fontSize: "24px" }),
      text(" "),
      styled("Serif", { fontFamily: "Times New Roman, serif" }),
      text(" "),
      styled("All", { color: "#00f", backgroundColor: "#eee", fontSize: "10.5pt", fontFamily: "Arial" }, { type: "bold" }),
    ));
    const { html, restored } = emailRoundTrip(doc);
    expect(html).toContain('<span style="color: #ff0000">Red</span>');
    expect(html).toContain('<span style="background-color: rgb(255, 255, 0)">Marked</span>');
    expect(html).toContain('<span style="font-size: 24px">Big</span>');
    expect(html).toContain('<span style="font-family: Times New Roman, serif">Serif</span>');
    expect(html).toContain('<strong><span style="color: #00f; background-color: #eee; font-size: 10.5pt; font-family: Arial">All</span></strong>');
    expect(styleOf(restored, "Big")).toEqual({ fontSize: "24px" });
    expect(styleOf(restored, "All")).toEqual({ color: "#00f", backgroundColor: "#eee", fontSize: "10.5pt", fontFamily: "Arial" });
  });

  it("escapes a quoted font family inside the style attribute", () => {
    const html = toHtml(documentWith(paragraph(styled("Quoted", { fontFamily: '"Font 3", sans-serif' }))));
    expect(html).toBe('<p><span style="font-family: &quot;Font 3&quot;, sans-serif">Quoted</span></p>');
    expect(walk(fromHtml(html)).find((node) => node.text === "Quoted")?.marks).toEqual([{ type: "textStyle", attrs: { fontFamily: '"Font 3", sans-serif' } }]);
  });

  it("parses pasted signature styles from spans and legacy font tags, inner values overriding outer ones", () => {
    const doc = fromHtml('<p><span style="font-family: Calibri, sans-serif; font-size: 11pt; color: #1F497D">Ana <b style="color: rgb(192, 0, 0)">Silva</b></span> <font face="Georgia" color="#008000">Sales</font></p>');
    expect(validateRichDoc(doc).ok).toBe(true);
    expect(styleOf(doc, "Ana ")).toEqual({ fontFamily: "Calibri, sans-serif", fontSize: "11pt", color: "#1f497d" });
    expect(styleOf(doc, "Silva")).toEqual({ fontFamily: "Calibri, sans-serif", fontSize: "11pt", color: "rgb(192, 0, 0)" });
    expect(walk(doc).find((node) => node.text === "Silva")?.marks?.map((mark) => mark.type)).toEqual(["bold", "textStyle"]);
    expect(styleOf(doc, "Sales")).toEqual({ fontFamily: "Georgia", color: "#008000" });
  });

  it("drops unsafe or unsupported pasted styles while keeping the text", () => {
    const doc = fromHtml('<p><span style="color: red; font-size: 2em; font-family: Arial;background:url(https://e.com/x)">Plain</span> <span style="font-family: expression(alert(1))">Safe</span> <font size="7" face="x;y">Old</font></p>');
    expect(validateRichDoc(doc).ok).toBe(true);
    expect(styleOf(doc, "Plain")).toEqual({ color: "#ff0000", fontFamily: "Arial" });
    expect(walk(doc).flatMap((node) => node.marks ?? [])).toHaveLength(1);
    expect(plainText(doc)).toBe("Plain Safe Old");
    expect(toHtml(doc)).not.toMatch(/url|expression|2em|x;y/);
  });

  it("drops every text style from the WhatsApp profiles and keeps the text", () => {
    const doc = documentWith(paragraph(styled("Styled", { color: "#f00", fontSize: "18px", fontFamily: "Arial" }, { type: "bold" })));
    expect(toWhatsAppMarkup(doc)).toBe("*Styled*");
    for (const profile of ["whatsapp", "whatsapp-markup-literal"] as const) {
      const html = toHtml(doc, { profile });
      expect(html).toBe("<p><strong>Styled</strong></p>");
    }
  });

  it("keeps the text of styled runs in Markdown", () => {
    expect(toMarkdown(documentWith(paragraph(styled("Styled", { fontSize: "18px" }), text(" text"))))).toBe("Styled text");
  });
});

describe("email alignment", () => {
  it.each(["left", "center", "right", "justify"])("round-trips %s paragraphs", (textAlign) => {
    const doc = documentWith({ ...paragraph(text("Aligned")), attrs: { textAlign } });
    const { html, restored } = emailRoundTrip(doc);
    expect(html).toBe(`<p style="text-align: ${textAlign}">Aligned</p>`);
    expect(restored.content[0]?.attrs).toEqual({ textAlign });
  });

  it("parses pasted alignment from styles and the align attribute, never other CSS", () => {
    const doc = fromHtml('<p style="TEXT-ALIGN:Center;color:red">One</p><p align="right">Two</p><p style="text-align: start">Three</p><p style="text-align: center; position: fixed">Four</p>');
    expect(validateRichDoc(doc).ok).toBe(true);
    expect(doc.content.map((node) => node.attrs?.textAlign ?? null)).toEqual(["center", "right", null, "center"]);
    expect(toHtml(doc)).not.toMatch(/position|start|red/);
  });

  it("drops alignment from the WhatsApp profiles", () => {
    const doc = documentWith({ ...paragraph(text("Centered")), attrs: { textAlign: "center" } });
    expect(toWhatsAppMarkup(doc)).toBe("Centered");
    expect(toHtml(doc, { profile: "whatsapp" })).toBe("<p>Centered</p>");
  });
});

describe("fromHtml block styles", () => {
  const styleOf = (doc: RichDoc, value: string) => walk(doc).find((node) => node.text?.includes(value))?.marks?.find((mark) => mark.type === "textStyle")?.attrs;
  const paragraphs = (doc: RichDoc) => doc.content.map((node) => [plainText({ type: "doc", content: [node] }), node.attrs?.textAlign ?? null]);

  it("carries an Outlook on the web block style down to its text", () => {
    const doc = fromHtml('<div class="elementToProof" style="font-family: Aptos, Aptos_EmbeddedFont, Aptos_MSFontService, Calibri, Helvetica, sans-serif; font-size: 12pt; color: rgb(0, 0, 0);">Kind regards,<br>Ana</div>');
    expect(validateRichDoc(doc).ok).toBe(true);
    expect(styleOf(doc, "Kind regards")).toEqual({ fontFamily: "Aptos, Aptos_EmbeddedFont, Aptos_MSFontService, Calibri, Helvetica, sans-serif", fontSize: "12pt", color: "rgb(0, 0, 0)" });
    expect(styleOf(doc, "Ana")).toEqual(styleOf(doc, "Kind regards"));
  });

  it("passes block alignment to the paragraphs inside, an inner alignment winning", () => {
    const doc = fromHtml('<div style="text-align:center">Centered<p>Also</p><p style="text-align: right">Right</p></div><div align="center"><p>Legacy</p></div><p align="justify">Own</p>');
    expect(doc.content.map((node) => [plainText({ type: "doc", content: [node] }), node.attrs?.textAlign ?? null])).toEqual([
      ["Centered", "center"], ["Also", "center"], ["Right", "right"], ["Legacy", "center"], ["Own", "justify"],
    ]);
  });

  it("passes table-cell styles down to the cell text", () => {
    const doc = fromHtml('<table><tbody><tr><td style="font-family:Georgia; color: navy">Name</td><td><span style="font-size: 9pt">Title</span></td></tr></tbody></table>');
    expect(styleOf(doc, "Name")).toEqual({ fontFamily: "Georgia", color: "#000080" });
    expect(styleOf(doc, "Title")).toEqual({ fontSize: "9pt" });
    expect(paragraphs(doc)).toEqual([["Name · Title", null]]);
  });

  it("keeps block styles in lists and lets an inline value override them", () => {
    const doc = fromHtml('<ul style="color: #333"><li style="font-size: 10pt">One <span style="color: #f00">red</span></li></ul>');
    expect(styleOf(doc, "One")).toEqual({ color: "#333", fontSize: "10pt" });
    expect(styleOf(doc, "red")).toEqual({ color: "#f00", fontSize: "10pt" });
  });

  it("normalizes decimal, tiny and !important sizes, named colours and partly safe family lists", () => {
    const doc = fromHtml(`<p><span style="font-size: 14.6667px; color: Navy !important; font-family: 'Segoe UI', 'Segoe UI Web (West European)', expression(x), sans-serif">A</span> <span style="font-size: 7.5pt">disclaimer</span></p>`);
    expect(styleOf(doc, "A")).toEqual({ fontSize: "14.67px", color: "#000080", fontFamily: 'Segoe UI, "Segoe UI Web (West European)", sans-serif' });
    expect(styleOf(doc, "disclaimer")).toEqual({ fontSize: "8pt" });
  });
});

describe("fromHtml containers and structure", () => {
  const styleOf = (doc: RichDoc, value: string) => walk(doc).find((node) => node.text?.includes(value))?.marks?.find((mark) => mark.type === "textStyle")?.attrs;
  const paragraphs = (doc: RichDoc) => doc.content.map((node) => [plainText({ type: "doc", content: [node] }), node.attrs?.textAlign ?? null]);

  it("keeps paragraph breaks inside a full HTML document and drops its head", () => {
    const doc = fromHtml("<html><head><title>Title</title><meta charset=\"utf-8\"></head><body><p>A</p><p>B</p></body></html>");
    expect(paragraphs(doc)).toEqual([["A", null], ["B", null]]);
  });

  it("keeps paragraph breaks inside an inline wrapper and passes its style and marks down", () => {
    const doc = fromHtml('<span style="color: #f00"><p>A</p><p>B</p></span><strong><p>C</p></strong>');
    expect(paragraphs(doc)).toEqual([["A", null], ["B", null], ["C", null]]);
    expect(styleOf(doc, "A")).toEqual({ color: "#f00" });
    expect(styleOf(doc, "B")).toEqual({ color: "#f00" });
    expect(walk(doc).find((node) => node.text === "C")?.marks).toEqual([{ type: "bold" }]);
  });

  it("applies the body style", () => {
    const doc = fromHtml('<html><body style="font-family: Arial; font-size: 10pt"><p>Body</p></body></html>');
    expect(styleOf(doc, "Body")).toEqual({ fontFamily: "Arial", fontSize: "10pt" });
  });

  it("treats block-level HTML elements as paragraph breaks", () => {
    expect(paragraphs(fromHtml('<div style="text-align:center">Lead<center>Hi</center>Tail</div>'))).toEqual([["Lead", "center"], ["Hi", "center"], ["Tail", "center"]]);
    expect(paragraphs(fromHtml("<div>Before<hr>After</div><section><p>S</p></section><address>Addr</address>"))).toEqual([["Before", null], ["After", null], ["S", null], ["Addr", null]]);
  });

  it("keeps the text and inline formatting of headings, table cells and image alt text", () => {
    const doc = fromHtml('<h2><strong>Title</strong></h2><table><tbody><tr><td style="color: #f00"><a href="https://example.com">Cell</a></td><td>Two</td></tr></tbody></table><p><em><img src="x.png" alt="Logo"></em></p>');
    expect(validateRichDoc(doc).ok).toBe(true);
    expect(paragraphs(doc)).toEqual([["Title", null], ["Cell · Two", null], ["Logo", null]]);
    expect(walk(doc).find((node) => node.text === "Title")?.marks).toEqual([{ type: "bold" }]);
    expect(walk(doc).find((node) => node.text === "Cell")?.marks).toEqual(expect.arrayContaining([{ type: "textStyle", attrs: { color: "#f00" } }, { type: "link", attrs: { href: "https://example.com" } }]));
    expect(walk(doc).find((node) => node.text === "Logo")?.marks).toEqual([{ type: "italic" }]);
  });

  it("reads Word highlight and the font shorthand", () => {
    const doc = fromHtml('<p><span style="mso-highlight: yellow; background: yellow">Marked</span> <span style="font: 11pt Calibri, sans-serif">Body</span></p>');
    expect(styleOf(doc, "Marked")).toEqual({ backgroundColor: "#ffff00" });
    expect(styleOf(doc, "Body")).toEqual({ fontSize: "11pt", fontFamily: "Calibri, sans-serif" });
  });
});

describe("fromHtml document head", () => {
  it("drops a head whose end tag is omitted, keeping the body", () => {
    expect(plainText(fromHtml("<html><head><meta charset=utf-8><title>T</title><body><p>Body</p></body></html>"))).toBe("Body");
  });
});

describe("fromHtml document structure like a browser", () => {
  const paragraphs = (doc: RichDoc) => doc.content.map((node) => walk({ type: "doc", content: [node] }).map((child) => child.type === "hardBreak" ? "\n" : child.text ?? "").join(""));

  it("keeps the document when the head's end tag and the body's start tag are both omitted", () => {
    expect(paragraphs(fromHtml('<html><head><meta charset="utf-8"><p>start</p><p>Hello</p><p>end</p></html>'))).toEqual(["start", "Hello", "end"]);
    expect(paragraphs(fromHtml('<head><title>Title</title><link rel="x">Loose text<p>After</p>'))).toEqual(["Loose text", "After"]);
  });

  it("never reads markup inside attribute values", () => {
    expect(paragraphs(fromHtml('<p><img alt="<head>">After <span title="<script>">kept</span> <a href="https://example.com" title="<!--">link</a></p><p>end</p>'))).toEqual(["<head>After kept link", "end"]);
  });

  it("closes open paragraphs and headings like a browser", () => {
    expect(paragraphs(fromHtml("<p>One<p>Two<p>end</p>"))).toEqual(["One", "Two", "end"]);
    // The <hr> closes the paragraph; the stray </p> then opens an empty one, as in a browser.
    expect(paragraphs(fromHtml("<p>Before<hr>After</p>"))).toEqual(["Before", "After", ""]);
    expect(paragraphs(fromHtml("<p>Para<div>Block</div>"))).toEqual(["Para", "Block"]);
    expect(paragraphs(fromHtml("<h1>One<h2>Two</h2>"))).toEqual(["One", "Two"]);
    expect(fromHtml("<ul><li>One<li>Two</ul>").content[0]?.content).toHaveLength(2);
  });

  it("drops a title anywhere", () => {
    expect(paragraphs(fromHtml("<title>Title</title><p>A</p>"))).toEqual(["A"]);
  });

  it("splits an inline wrapper around a rule", () => {
    expect(paragraphs(fromHtml("<span>Before<hr>After</span>"))).toEqual(["Before", "After"]);
    const bold = fromHtml("<b>Before<hr>After</b>");
    expect(paragraphs(bold)).toEqual(["Before", "After"]);
    expect(walk(bold).filter((node) => node.type === "text").every((node) => node.marks?.some((mark) => mark.type === "bold"))).toBe(true);
  });

  it("keeps one paragraph per table row with cells separated by ' · ', cell blocks becoming line breaks", () => {
    const doc = fromHtml('<table><tr><th>Name</th><th>Qty</th></tr><tr><td> Apples </td><td><b>3</b></td></tr><tr><td><img alt="Logo"><img alt="Banner"></td><td><p>Ana</p><p>Sales</p><table><tr><td>Inner</td><td>Cell</td></tr></table></td></tr></table>');
    expect(validateRichDoc(doc).ok).toBe(true);
    expect(paragraphs(doc)).toEqual(["Name · Qty", "Apples · 3", "Logo Banner · Ana\nSales\nInner · Cell"]);
    expect(walk(doc).find((node) => node.text === "3")?.marks).toEqual([{ type: "bold" }]);
  });

  it("separates adjacent image alt texts", () => {
    expect(paragraphs(fromHtml('<p><img alt="One"><img alt="Two"> <img alt="Three"></p>'))).toEqual(["One Two Three"]);
  });

  it("stops adding links at the gate's limit and keeps their text", () => {
    const doc = fromHtml(Array.from({ length: 205 }, (_, i) => `<a href="https://example.com/${i}">${i}</a>`).join(" "));
    expect(walk(doc).filter((node) => node.marks?.some((mark) => mark.type === "link"))).toHaveLength(200);
    expect(plainText(doc)).toContain("204");
  });
});

describe("fromHtml always returns what validateRichDoc accepts", () => {
  // A small deterministic generator mixes styles, structures and edge values.
  const random = (() => { let seed = 7; return () => (seed = (seed * 16807) % 2147483647) / 2147483647; })();
  const pick = <T,>(items: readonly T[]) => items[Math.floor(random() * items.length)]!;
  // Ten long names starting with a digit: CSS needs them quoted, which used to grow the list past the 1,000-character limit.
  const longFamily = Array.from({ length: 10 }, (_, i) => `${i}${"a".repeat(96)}`).join(", ");
  const styles = ["color: Navy !important", "color: #ABC", "font-size: 14.6667px", "font-size: 7.5pt", "font-size: 9999px", `font-family: ${longFamily}`,
    "font-family: 'Segoe UI', 'Segoe UI Web (West European)', expression(x), sans-serif", "background: yellow", "mso-highlight: lime", "font: italic 700 11pt/1.2 Calibri, sans-serif",
    "text-align: center", "color: rgb(1,2,3)", "font-family: inherit"];
  const tags = ["p", "div", "span", "b", "td", "li", "h2", "font", "a"];
  const generated = Array.from({ length: 200 }, () => {
    const tag = pick(tags);
    const inner = `<${pick(tags)} style="${pick(styles)}">${pick(["text", "<br>more", "<img alt=\"x\">", "<hr>"])}</${pick(tags)}>`;
    return `<${tag} style="${pick(styles)}; ${pick(styles)}"${tag === "a" ? ' href="https://example.com"' : ""}>${inner}</${tag}>`;
  });
  const corpus = [
    ...(fixtures as { cases: { input?: string }[] }).cases.flatMap((c) => c.input ? [c.input] : []),
    `<p style="font-family: ${longFamily}">Long family</p>`,
    "<table><tr><td>a</td></tr></table>", "<html><head><meta charset=utf-8><p>x</p></html>", "<p>One<p>Two", "<span>Before<hr>After</span>",
    ...generated,
  ];
  it.each(corpus.map((html, index) => [index, html] as const))("input %i", (_, html) => {
    expect(validateRichDoc(fromHtml(html)).ok).toBe(true);
  });

  it("normalizes a long family list within the limit", () => {
    const style = walk(fromHtml(`<p style="font-family: ${longFamily}">x</p>`)).find((node) => node.text === "x")?.marks?.[0]?.attrs?.fontFamily as string;
    expect(longFamily.length).toBeLessThan(1000);
    expect(style.length).toBeLessThanOrEqual(1000);
    expect(style.split(", ")).toHaveLength(9);
  });
});
