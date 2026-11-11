// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { Editor as TiptapEditor } from "@tiptap/core";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Editor } from "../editor";
import { EditorReadOnly } from "../read-only";
import { validateRichDoc, type RichDoc, type RichMark, type RichNode } from "../codec/schema";
import { fromHtml } from "../codec/html";
import { applyEditorProfile } from "../profiles";
import type { EditorProfileInput } from "../profiles";

beforeAll(() => {
  const rect = () => ({ x: 0, y: 0, top: 0, bottom: 16, left: 0, right: 120, width: 120, height: 16, toJSON: () => ({}) } as DOMRect);
  Range.prototype.getBoundingClientRect = rect;
  Range.prototype.getClientRects = () => [rect()] as unknown as DOMRectList;
  document.elementFromPoint ??= () => document.body;
  window.scrollBy = () => {};
});
afterEach(cleanup);

const textbox = () => screen.getByRole("textbox", { name: "Reply" });
const instance = () => (textbox() as HTMLElement & { editor: TiptapEditor }).editor;
const nodes = (doc: RichDoc): RichNode[] => doc.content.flatMap(function visit(node): RichNode[] { return [node, ...(node.content ?? []).flatMap(visit)]; });
const styleOf = (doc: RichDoc, value: string) => nodes(doc).find((node) => node.text?.includes(value))?.marks?.find((mark) => mark.type === "textStyle")?.attrs;
const set = (attrs: Record<string, unknown>) => Object.fromEntries(Object.entries(attrs).filter(([, value]) => value != null));
const styled = (value: string, attrs: Record<string, unknown>, ...marks: RichMark[]): RichDoc => ({
  type: "doc",
  content: [{ type: "paragraph", content: [{ type: "text", text: value, marks: [...marks, { type: "textStyle", attrs }] }] }],
});
function paste(html: string, text: string) {
  fireEvent.paste(textbox(), { clipboardData: { files: [], getData: (type: string) => (type === "text/html" ? html : type === "text/plain" ? text : "") } });
}

describe("Editor text style", () => {
  it("shows stored colours, font size and font family while editing", () => {
    render(<Editor aria-label="Reply" profile="email" value={styled("Styled", { color: "#ff0000", backgroundColor: "#ffff00", fontSize: "18px", fontFamily: "Georgia, serif" })} />);
    const span = textbox().querySelector("span[style]") as HTMLElement;
    expect(span).toHaveTextContent("Styled");
    expect(span.style.color).toBe("rgb(255, 0, 0)");
    expect(span.style.backgroundColor).toBe("rgb(255, 255, 0)");
    expect(span.style.fontSize).toBe("18px");
    expect(span.style.fontFamily).toMatch(/Georgia, serif/);
  });

  it("parses pasted styles into the canonical textStyle mark and emits a valid document", () => {
    const onChange = vi.fn();
    render(<Editor aria-label="Reply" profile="email" onChange={onChange} />);
    paste('<p><span style="font-family: \'Times New Roman\', serif; font-size: 11pt; color: #1F497D">Signature</span> plain</p>', "Signature plain");
    const json = onChange.mock.lastCall?.[0].json as RichDoc;
    expect(set(styleOf(json, "Signature")!)).toEqual({ fontFamily: "Times New Roman, serif", fontSize: "11pt", color: "#1f497d" });
    expect(styleOf(json, "plain")).toBeUndefined();
    expect(validateRichDoc(json).ok).toBe(true);
  });

  it("parses legacy font tags and ignores spans without a safe style", () => {
    render(<Editor aria-label="Reply" profile="email" />);
    paste('<p><font face="Verdana" color="#008000">Old</font> <span style="font-size: 2em; color: currentColor">Unsafe</span></p>', "Old Unsafe");
    const json = instance().getJSON() as RichDoc;
    expect(set(styleOf(json, "Old")!)).toEqual({ fontFamily: "Verdana", color: "#008000" });
    expect(styleOf(json, "Unsafe")).toBeUndefined();
    expect(textbox().innerHTML).not.toMatch(/2em|currentColor/);
  });

  it("merges a nested pasted span with its styled parent, the inner value winning", () => {
    render(<Editor aria-label="Reply" profile="email" />);
    paste('<p><span style="font-family: Calibri; font-size: 11pt; color: rgb(0, 0, 0)">Ana <span style="color: rgb(192, 0, 0)">Silva</span></span></p>', "Ana Silva");
    const json = instance().getJSON() as RichDoc;
    expect(set(styleOf(json, "Ana")!)).toEqual({ fontFamily: "Calibri", fontSize: "11pt", color: "rgb(0, 0, 0)" });
    expect(set(styleOf(json, "Silva")!)).toEqual({ fontFamily: "Calibri", fontSize: "11pt", color: "rgb(192, 0, 0)" });
  });

  it("keeps the style for text typed inside a styled run", () => {
    render(<Editor aria-label="Reply" profile="email" value={styled("Styled", { fontSize: "24px", fontFamily: "Arial" })} />);
    act(() => { const view = instance().view; view.focus(); instance().commands.setTextSelection(4); view.dispatch(view.state.tr.insertText("XYZ")); });
    const json = instance().getJSON() as RichDoc;
    expect(nodes(json).filter((node) => node.type === "text").map((node) => node.text)).toEqual(["StyXYZled"]);
    expect(set(styleOf(json, "StyXYZled")!)).toEqual({ fontSize: "24px", fontFamily: "Arial" });
  });

  it("sets and clears each style through one validated command, removing an empty mark", () => {
    render(<Editor aria-label="Reply" profile="email" defaultMarkdown="Hello" />);
    act(() => { instance().commands.selectAll(); });
    expect(instance().commands.setTextStyle({ fontSize: "16px", fontFamily: "Calibri" })).toBe(true);
    expect(set(styleOf(instance().getJSON() as RichDoc, "Hello")!)).toEqual({ fontSize: "16px", fontFamily: "Calibri" });
    expect(instance().commands.setTextStyle({ fontSize: "2em" })).toBe(false);
    expect(instance().commands.setTextStyle({ fontFamily: "Arial; color: red" })).toBe(false);
    expect(instance().commands.setTextStyle(JSON.parse('{"constructor":"x"}'))).toBe(false);
    expect(set(styleOf(instance().getJSON() as RichDoc, "Hello")!)).toEqual({ fontSize: "16px", fontFamily: "Calibri" });
    act(() => { instance().commands.setTextStyle({ fontSize: null }); });
    expect(set(styleOf(instance().getJSON() as RichDoc, "Hello")!)).toEqual({ fontFamily: "Calibri" });
    act(() => { instance().commands.setTextStyle({ fontFamily: null }); });
    expect(styleOf(instance().getJSON() as RichDoc, "Hello")).toBeUndefined();
    expect(validateRichDoc(instance().getJSON()).ok).toBe(true);
  });

  it.each<[string, EditorProfileInput | undefined]>([
    ["whatsapp", "whatsapp"],
    ["whatsapp-markup-literal", "whatsapp-markup-literal"],
    ["a custom profile without textStyle", { allowedMarks: ["bold", "italic", "link"] }],
  ])("refuses setTextStyle with %s", (_, profile) => {
    render(<Editor aria-label="Reply" profile={profile} defaultMarkdown="Hello" />);
    act(() => { instance().commands.selectAll(); });
    let result = true;
    act(() => { result = instance().commands.setTextStyle({ fontSize: "18px" }); });
    expect(result).toBe(false);
    expect(styleOf(instance().getJSON() as RichDoc, "Hello")).toBeUndefined();
  });

  const wrapper = '<p><span style="color: rgb(34, 34, 34); font-family: Arial, sans-serif; font-size: 14px"><strong>Bold</strong> and <em>italic</em></span></p><ul><li>One</li></ul>';
  it.each<[string, EditorProfileInput | undefined]>([
    ["whatsapp", "whatsapp"],
    ["a custom profile without textStyle", { allowedMarks: ["bold", "italic", "link"] }],
  ])("strips the styled wrapper of a paste with %s and keeps its formatting and list", (_, profile) => {
    render(<Editor aria-label="Reply" profile={profile} />);
    paste(wrapper, "Bold and italic\nOne");
    const json = instance().getJSON() as RichDoc;
    const marks = nodes(json).flatMap((node) => node.marks?.map((mark) => mark.type) ?? []);
    expect(marks).toEqual(expect.arrayContaining(["bold", "italic"]));
    expect(marks).not.toContain("textStyle");
    expect(nodes(json).some((node) => node.type === "bulletList")).toBe(true);
    expect(textbox().querySelector("span[style]")).toBeNull();
  });

  it("drops a pasted alignment but keeps the paste when the profile has no alignment", () => {
    render(<Editor aria-label="Reply" profile="whatsapp" />);
    paste('<p style="text-align: center"><strong>Centered</strong></p>', "Centered");
    const json = instance().getJSON() as RichDoc;
    expect(nodes(json).flatMap((node) => node.marks?.map((mark) => mark.type) ?? [])).toContain("bold");
    expect(nodes(json).every((node) => !node.attrs?.textAlign)).toBe(true);
  });

  it("drops stored text style when the value is shown with a WhatsApp profile", () => {
    render(<Editor aria-label="Reply" profile="whatsapp" value={styled("Styled", { fontSize: "18px" }, { type: "bold" })} />);
    expect(textbox().querySelector("span[style]")).toBeNull();
    expect(textbox().querySelector("strong")).toHaveTextContent("Styled");
  });

  // No profile is the full schema, as in Kit 0.4.0-heedbox.8: text style is kept, pasted and settable.
  it("keeps, pastes and sets text style in an editor without a profile", () => {
    const { unmount } = render(<Editor aria-label="Reply" value={styled("Styled", { color: "#000000" })} />);
    expect(set(styleOf(instance().getJSON() as RichDoc, "Styled")!)).toEqual({ color: "#000000" });
    act(() => { instance().commands.selectAll(); });
    let result = false;
    act(() => { result = instance().commands.setTextStyle({ fontSize: "18px" }); });
    expect(result).toBe(true);
    expect(set(styleOf(instance().getJSON() as RichDoc, "Styled")!)).toEqual({ color: "#000000", fontSize: "18px" });
    unmount();
    render(<Editor aria-label="Reply" />);
    paste(wrapper, "Bold and italic\nOne");
    const json = instance().getJSON() as RichDoc;
    expect(nodes(json).find((node) => node.text === "Bold")?.marks?.map((mark) => mark.type)).toEqual(["textStyle", "bold"]);
    expect(set(styleOf(json, "Bold")!)).toEqual({ color: "rgb(34, 34, 34)", fontFamily: "Arial, sans-serif", fontSize: "14px" });
    expect(nodes(json).some((node) => node.type === "bulletList")).toBe(true);
  });

  it.each([
    '<meta charset="utf-8"><p>One</p><p>Two</p><br class="Apple-interchange-newline">',
    '<meta charset="utf-8"><div><p>One</p><p>Two</p><br class="Apple-interchange-newline"></div>',
    '<meta charset="utf-8"><b style="font-weight:normal;" id="docs-internal-guid-1234"><p>One</p><p>Two</p></b><br class="Apple-interchange-newline">',
  ])("adds no empty paragraph for the trailing line break browsers add: %s", (html) => {
    for (const profile of ["email", undefined] as const) {
      const { unmount } = render(<Editor aria-label="Reply" profile={profile} defaultMarkdown="Hello" />);
      act(() => { instance().commands.setTextSelection(instance().state.doc.content.size - 1); });
      paste(html, "One\nTwo");
      expect((instance().getJSON() as RichDoc).content.map((node) => node.content?.map((child) => child.text ?? "").join("") ?? "")).toEqual(["HelloOne", "Two"]);
      unmount();
    }
  });

  it("keeps the text and inline formatting of pasted headings, table cells, images and rules in the email profile", () => {
    const onChange = vi.fn();
    render(<Editor aria-label="Reply" profile="email" onChange={onChange} />);
    const html = '<p>start</p><h2><strong>Title</strong></h2><table><tbody><tr><td style="color: #f00"><a href="https://example.com">Cell</a></td><td>Two</td></tr></tbody></table><p><em><img src="x.png" alt="Logo"></em></p><hr><p>end</p>';
    paste(html, "start\nTitle\nCell Two\nLogo\nend");
    const json = onChange.mock.lastCall?.[0].json as RichDoc;
    expect(validateRichDoc(json).ok).toBe(true);
    expect(nodes(json).map((node) => node.type)).not.toEqual(expect.arrayContaining(["heading", "table", "image", "horizontalRule"]));
    expect(json.content.map((node) => node.content?.map((child) => child.text).join(""))).toEqual(["start", "Title", "Cell · Two", "Logo", "end"]);
    expect(nodes(json).find((node) => node.text === "Title")?.marks).toEqual([{ type: "bold" }]);
    // A link shows its own colour, not the cell's.
    expect(styleOf(json, "Cell")).toBeUndefined();
    expect(nodes(json).find((node) => node.text === "Cell")?.marks?.map((mark) => mark.type)).toEqual(["link"]);
    expect(nodes(json).find((node) => node.text === "Logo")?.marks).toEqual([{ type: "italic" }]);
  });

  it("shows, pastes and keeps paragraph alignment, including the align attribute", () => {
    const onChange = vi.fn();
    render(<Editor aria-label="Reply" profile="email" onChange={onChange} value={{ type: "doc", content: [{ type: "paragraph", attrs: { textAlign: "center" }, content: [{ type: "text", text: "Centered" }] }] }} />);
    expect(textbox().querySelector("p")).toHaveStyle({ textAlign: "center" });
    act(() => { instance().commands.setTextSelection(instance().state.doc.content.size - 1); });
    paste('<p>Left</p><p style="text-align: right">Right</p><p align="center">Legacy</p>', "Left\nRight\nLegacy");
    const json = onChange.mock.lastCall?.[0].json as RichDoc;
    const aligned = json.content.map((node) => [node.content?.map((child) => child.text).join(""), node.attrs?.textAlign ?? null]);
    expect(aligned).toContainEqual(["Right", "right"]);
    expect(aligned).toContainEqual(["Legacy", "center"]);
    expect(validateRichDoc(json).ok).toBe(true);
  });

  it("reads table-cell alignment only as left, center, right or justify", () => {
    const onChange = vi.fn();
    render(<Editor aria-label="Reply" onChange={onChange} />);
    paste('<p>start</p><table><tr><td textalign="start">a</td><td style="text-align: center">b</td><td align="right">c</td><th textalign="justify" style="text-align: middle">d</th></tr></table><p>end</p>', "a b c d");
    const json = onChange.mock.lastCall?.[0].json as RichDoc;
    expect(validateRichDoc(json).ok).toBe(true);
    expect(nodes(json).filter((node) => node.type === "tableCell" || node.type === "tableHeader").map((node) => node.attrs?.textAlign ?? null)).toEqual([null, "center", "right", null]);
    expect(() => render(<Editor aria-label="Again" value={json} />)).not.toThrow();
  });

  it("drops a stored alignment it cannot show instead of failing to render", () => {
    const stored = { type: "doc", content: [
      { type: "paragraph", attrs: { textAlign: "start" }, content: [{ type: "text", text: "Para" }] },
      { type: "table", content: [{ type: "tableRow", content: [{ type: "tableCell", attrs: { textAlign: "middle" }, content: [{ type: "paragraph", content: [{ type: "text", text: "Cell" }] }] }] }] },
    ] } as RichDoc;
    expect(() => render(<Editor aria-label="Reply" value={stored} />)).not.toThrow();
    expect(textbox()).toHaveTextContent("ParaCell");
    expect(validateRichDoc(instance().getJSON()).ok).toBe(true);
    const { container } = render(<EditorReadOnly value={stored} />);
    expect(container).toHaveTextContent("Para");
    expect(container.querySelector("p")?.getAttribute("style") ?? "").not.toContain("text-align");
  });

  it("renders no CSS from an unsafe stored table-cell align attribute", () => {
    const stored = { type: "doc", content: [{ type: "table", content: [{ type: "tableRow", content: [{ type: "tableCell", attrs: { align: "left; background-image: url(https://attacker.example/pixel.gif)" }, content: [{ type: "paragraph", content: [{ type: "text", text: "Cell" }] }] }] }] }] } as RichDoc;
    render(<Editor aria-label="Reply" value={stored} />);
    expect(textbox().innerHTML).not.toContain("attacker");
    expect(validateRichDoc(instance().getJSON()).ok).toBe(true);
  });

  it("pastes the plain text when the HTML has no readable content or is over the limits", () => {
    for (const html of ["<script>x</script><style>p{}</style>", `<p>${Array.from({ length: 1_000 }, (_, i) => `<b id=${i}>`).join("")}x${"<p>x".repeat(50)}`]) {
      const { unmount } = render(<Editor aria-label="Reply" profile="email" />);
      paste(html, "Plain fallback");
      expect(textbox()).toHaveTextContent("Plain fallback");
      unmount();
    }
  });

  it("never crashes on stored attributes named like object members", () => {
    for (const json of ['{"toString":"x"}', '{"constructor":"x"}', '{"__proto__":"x"}', '{"color":"#fff","constructor":null}']) {
      const { unmount } = render(<Editor aria-label="Reply" profile="email" value={styled("Odd", JSON.parse(json))} />);
      expect(textbox()).toHaveTextContent("Odd");
      expect(validateRichDoc(instance().getJSON()).ok).toBe(true);
      unmount();
    }
  });
});

// The editor's paste and the server's fromHtml must read the same HTML the same way.
describe("Editor paste and fromHtml parity", () => {
  // The block structure: every text block in order with its container path, alignment and marked runs. Adjacent runs
  // with the same marks are merged and whitespace is collapsed, so only real differences (merged or split paragraphs,
  // lost or extra marks and styles) fail the comparison. Empty blocks are left out.
  const signature = (marks: RichMark[] = []) => marks.map((mark) => mark.type === "textStyle" ? `textStyle${JSON.stringify(Object.entries(set(mark.attrs ?? {})).sort())}` : mark.type === "link" ? `link:${String(mark.attrs?.href)}` : mark.type).sort().join("+");
  const runs = (doc: RichDoc) => {
    const out: { path: string; align: unknown; runs: [string, string][] }[] = [];
    const visit = (node: RichNode, path: string[]) => {
      if (node.type === "paragraph" || node.type === "heading") {
        const merged: [string, string][] = [];
        for (const child of node.content ?? []) {
          const [text, marks] = child.type === "hardBreak" ? ["\n", ""] : [child.text ?? "", signature(child.marks)];
          const last = merged.at(-1);
          if (last && last[1] === marks) last[0] += text; else merged.push([text, marks]);
        }
        const cleaned = merged.map(([text, marks]) => [text.replace(/[ \t\r]+/g, " ").replace(/ ?\n ?/g, "\n"), marks] as [string, string]);
        if (cleaned.length) { cleaned[0]![0] = cleaned[0]![0].trimStart(); cleaned.at(-1)![0] = cleaned.at(-1)![0].trimEnd(); }
        const content = cleaned.filter(([text]) => text);
        if (content.length) out.push({ path: path.join(">"), align: node.attrs?.textAlign ?? null, runs: content });
        return;
      }
      for (const child of node.content ?? []) visit(child, [...path, node.type]);
    };
    for (const node of doc.content) visit(node, []);
    return out;
  };
  it.each([
    '<p><span style="color:#1F497D">Ana <b style="color: rgb(192,0,0)">Silva</b></span></p>',
    '<p><a href="https://example.com" style="color:#0563C1">Site</a> after</p>',
    '<p align="center">Legacy centered</p>',
    '<div class="elementToProof" style="font-family: Aptos, Aptos_EmbeddedFont, Aptos_MSFontService, Calibri, Helvetica, sans-serif; font-size: 12pt; color: rgb(0,0,0)">Outlook web</div>',
    '<div style="text-align:center">Block centered</div>',
    '<div align="center"><span style="font-size: 7.5pt">Disclaimer</span></div>',
    '<div style="color: navy"><p style="text-align: right">Right <span style="font-size: 14.6667px">sized</span></p></div>',
    '<p><font face="Georgia" color="#008000">Gmail</font> <span style="font-family: \'Segoe UI\', \'Segoe UI Web (West European)\', sans-serif !important">Segoe</span></p>',
    '<div style="text-align:center">Lead<center>Hi</center>Tail</div>',
    '<div>Before<hr>After</div><section><p>Section</p></section><address>Address</address>',
    '<span style="color: #f00"><p>Wrapped A</p><p>Wrapped B</p></span>',
    '<p><span style="mso-highlight: yellow; background: yellow">Marked</span> <span style="font: italic 11pt/1.2 Calibri, sans-serif">Shorthand</span></p>',
    '<h2><strong>Heading</strong></h2><table><tbody><tr><td style="color: #f00"><a href="https://example.com">Cell</a></td><td>Two</td></tr></tbody></table><p><em><img src="x.png" alt="Logo"></em></p>',
    '<span>Before<hr>After</span>',
    '<b>Bold before<hr>Bold after</b>',
    '<p>One<p>Two<p>Three</p>',
    '<p>Para before<hr>Para after</p>',
    '<p><img alt="<head>">After <span title="<script>">kept</span></p>',
    '<table style="color: navy"><tr><th>Name</th><th>Qty</th></tr><tr><td> Apples </td><td><b>3</b></td></tr><tr><td><img alt="Logo"><img alt="Banner"></td><td><p>Ana</p><p style="font-size: 9pt">Sales</p><table><tr><td>Inner</td><td>Cell</td></tr></table></td></tr></table>',
    '<p><img alt="One"><img alt="Two"></p>',
  ])("reads %s identically", (html) => {
    // Plain first and last paragraphs: ProseMirror merges the open ends of a paste into the paragraph at the caret.
    const framed = `<p>start</p>${html}<p>end</p>`;
    render(<Editor aria-label="Reply" profile="email" />);
    paste(framed, "");
    expect(runs(instance().getJSON() as RichDoc)).toEqual(runs(fromHtml(framed)));
    expect(runs(fromHtml(framed)).length).toBeGreaterThan(2);
  });

  // Malformed markup from real mail, read by both paths through the same parser and rules, for the email profile and
  // the restricted WhatsApp profile (fromHtml's email subset narrowed to WhatsApp, as the editor narrows a paste).
  const malformed = [
    '<p>İSTANBUL İZMİR</p><!--[if gte mso 9]><xml><o:PixelsPerInch>96</o:PixelsPerInch></xml><![endif]--><p>Merhaba</p>',
    `<p>${"İ".repeat(12)}</p><style>p { color: red }</style><p>after style</p>`,
    `<p>${"İ".repeat(20)}</p><script>alert(1)</script><p>after script</p>`,
    "<p>Hi <img alt=Rod's src=x.png> there</p><p>Bye</p>",
    "<p data-x=it's>one</p><p>two</p>",
    '<p>before</p><div title="5>World</div>',
    "<table><tr><td>a<td>b<tr><td>c<td>d</table>",
    `<table>${Array.from({ length: 42 }, (_, i) => `<tr><td>r${i}<td>v${i}`).join("")}</table>`,
    "<ul><li>a</li><ul><li>b</li></ul><li>c</li></ul>",
    "<ul><div>Item</div></ul>",
    '<p>a</p><object data="x.swf"><p>fallback</p>',
    "<p>a<!-->b</p><p>c<!--->d</p><p>e<!-- x --!>f</p>",
    "<p>&rsquo;quoted&rdquo; &mdash; caf&eacute;</p>",
    "<p>a</br>b</p><div>c</p>d</div>",
    "<style/>p { color: red }</style><p>x</p><script/>alert(1)</script><p>y</p>",
    "<pre>\ncode</pre><p>after</p>",
    "<p>One<p>Two<p>Three",
    '<b style="font-weight:normal;" id="docs-internal-guid-1"><p>Plain</p><p><b>Bold</b></p></b>',
    '<p>Story text</p><noscript><img src="https://www.facebook.com/tr?id=1&amp;ev=PageView&amp;noscript=1" height="1" width="1"></noscript><p>More text</p>',
    '<p>Chart: <svg viewBox="0 0 10 10"><title>Hidden</title><text x="0" y="5">Sales</text></svg> up</p>',
    '<p><span style="font-weight:700">B</span> <span style="font-style:italic">I</span> <span style="font-weight:400">N</span></p><p style="font-weight:bold">Para</p>',
    '<div style="background-color: rgb(255, 255, 255); color: #333"><p>Plain <a href="https://example.com">link</a> <span style="background-color: yellow">marked</span></p></div>',
    "<xmp><b>raw</b></xmp><p>after xmp</p>",
    "<p>Intro<table><tr><td>a</td><td>b</td></tr></table>Outro</p>",
  ];
  it.each(malformed)("reads malformed %s identically with the email profile", (html) => {
    const framed = `<p>start</p>${html}<p>end</p>`;
    render(<Editor aria-label="Reply" profile="email" />);
    paste(framed, "");
    expect(runs(instance().getJSON() as RichDoc)).toEqual(runs(fromHtml(framed)));
  });
  // WhatsApp turns a paste with links into plain text by design, so link cases are compared for email only.
  it.each([...malformed.filter((html) => !html.includes("<a ")), '<p><span style="color: #f00">Red</span> <b>bold</b></p><table><tr><td>x<td>y</table><h2>Title</h2>'])("reads malformed %s identically with the WhatsApp profile", (html) => {
    const framed = `<p>start</p>${html}<p>end</p>`;
    render(<Editor aria-label="Reply" profile="whatsapp" />);
    paste(framed, "");
    expect(runs(instance().getJSON() as RichDoc)).toEqual(runs(applyEditorProfile(fromHtml(framed), "whatsapp")));
  });
  it("reads a link with an unquoted href ending in a slash identically", () => {
    const html = "<p>start</p><p><a href=/path/>link</a></p><p>end</p>";
    render(<Editor aria-label="Reply" profile="email" />);
    paste(html, "");
    expect(runs(instance().getJSON() as RichDoc)).toEqual(runs(fromHtml(html)));
    expect(nodes(instance().getJSON() as RichDoc).find((node) => node.text === "link")?.marks).toEqual([{ type: "link", attrs: { href: "/path/", target: "_blank", rel: "noopener noreferrer nofollow", class: null, title: null } }].map((mark) => expect.objectContaining({ type: mark.type, attrs: expect.objectContaining({ href: "/path/" }) })));
  });

  it.each([
    '<html><head><meta charset="utf-8"><p>start</p><p>Hello</p><p>end</p></html>',
    "<title>Title</title><p>start</p><p>A</p><p>end</p>",
  ])("reads the document %s like fromHtml", (html) => {
    render(<Editor aria-label="Reply" profile="email" />);
    paste(html, "");
    expect(runs(instance().getJSON() as RichDoc)).toEqual(runs(fromHtml(html)));
    expect(textbox()).not.toHaveTextContent("Title");
  });

  it("applies the body style of a full HTML document like fromHtml", () => {
    const html = '<html><head><title>Ignored</title></head><body style="font-family: Arial; font-size: 10pt"><p>start</p><p>Body A</p><p>Body B</p><p>end</p></body></html>';
    render(<Editor aria-label="Reply" profile="email" />);
    paste(html, "");
    expect(runs(instance().getJSON() as RichDoc)).toEqual(runs(fromHtml(html)));
    expect(set(styleOf(instance().getJSON() as RichDoc, "Body A")!)).toEqual({ fontFamily: "Arial", fontSize: "10pt" });
    expect(textbox()).not.toHaveTextContent("Ignored");
  });

  it("carries a table-cell font down to its text in the editor paste", () => {
    render(<Editor aria-label="Reply" profile={{ allowedMarks: ["bold", "textStyle"], alignment: true }} />);
    paste('<table><tbody><tr><td style="font-family:Georgia">Cell</td></tr></tbody></table>', "Cell");
    expect(set(styleOf(instance().getJSON() as RichDoc, "Cell")!)).toEqual({ fontFamily: "Georgia" });
  });
});

describe("Editor text style toolbar", () => {
  // A Select trigger is named by its value and then its label; colour pickers by their label.
  const label = (name: string) => new RegExp(`(^|\\s)${name}$`);
  it("offers font, size, text colour and highlight only when the profile allows text style", () => {
    const { rerender } = render(<Editor aria-label="Reply" toolbar profile="email" />);
    const toolbar = () => screen.getByRole("toolbar", { name: "Editor formatting" });
    for (const name of ["Font", "Font size", "Text color", "Highlight color"]) expect(within(toolbar()).getAllByRole("button", { name: label(name) }).length).toBeGreaterThan(0);
    // An editor without a profile keeps text style but only an explicit textStyle profile adds the controls.
    for (const profile of ["whatsapp", undefined] as const) {
      rerender(<Editor aria-label="Reply" toolbar profile={profile} />);
      for (const name of ["Font", "Font size", "Text color", "Highlight color"]) expect(within(toolbar()).queryByRole("button", { name: label(name) })).toBeNull();
    }
  });

  it("applies a preset font and size, shows the current value and clears it with Default", async () => {
    render(<Editor aria-label="Reply" toolbar profile="email" defaultMarkdown="Hello" />);
    act(() => { instance().commands.selectAll(); });
    const toolbar = screen.getByRole("toolbar", { name: "Editor formatting" });
    const choose = async (control: string, option: string) => {
      fireEvent.click(within(toolbar).getByRole("button", { name: label(control) }));
      fireEvent.click(await screen.findByRole("option", { name: option }));
    };
    await choose("Font", "Georgia");
    await waitFor(() => expect(set(styleOf(instance().getJSON() as RichDoc, "Hello")!)).toEqual({ fontFamily: "Georgia" }));
    act(() => { instance().commands.selectAll(); });
    await choose("Font size", "18");
    await waitFor(() => expect(set(styleOf(instance().getJSON() as RichDoc, "Hello")!)).toEqual({ fontFamily: "Georgia", fontSize: "18px" }));
    act(() => { instance().commands.selectAll(); });
    expect(within(toolbar).getByRole("button", { name: label("Font size") })).toHaveTextContent("18");
    expect(within(toolbar).getByRole("button", { name: label("Font") })).toHaveTextContent("Georgia");
    await choose("Font", "Default");
    await waitFor(() => expect(set(styleOf(instance().getJSON() as RichDoc, "Hello")!)).toEqual({ fontSize: "18px" }));
  });

  it("shows a pasted size that is not a preset", () => {
    render(<Editor aria-label="Reply" toolbar profile="email" value={styled("Odd", { fontSize: "11pt" })} />);
    act(() => { instance().commands.setTextSelection(2); });
    expect(within(screen.getByRole("toolbar", { name: "Editor formatting" })).getByRole("button", { name: label("Font size") })).toHaveTextContent("11pt");
  });

  it("sets text colour and highlight through the colour pickers", async () => {
    render(<Editor aria-label="Reply" toolbar profile="email" defaultMarkdown="Hello" />);
    // The open picker hides the rest of the page from the accessibility tree; keep a handle on the editor.
    const editor = instance();
    act(() => { editor.commands.selectAll(); });
    const toolbar = screen.getByRole("toolbar", { name: "Editor formatting" });
    for (const [label, key, value] of [["Text color", "color", "#1F497D"], ["Highlight color", "backgroundColor", "#FFFF00"]] as const) {
      fireEvent.click(within(toolbar).getByRole("button", { name: label }));
      const hex = await screen.findByRole("textbox", { name: "Hex" });
      fireEvent.change(hex, { target: { value } });
      fireEvent.blur(hex);
      await waitFor(() => expect(set(styleOf(editor.getJSON() as RichDoc, "Hello")!)[key]).toBe(value.toLowerCase()));
      fireEvent.keyDown(hex, { key: "Escape" });
      // Closing after a pick returns focus to the text; let that land before opening the next picker.
      await waitFor(() => expect(screen.queryByRole("textbox", { name: "Hex" })).toBeNull());
      await waitFor(() => expect(document.activeElement).toBe(editor.view.dom));
      act(() => { editor.commands.selectAll(); });
    }
  });

  it("returns focus to the editor after a pick, and the next typed text at a collapsed caret gets the colour", async () => {
    render(<Editor aria-label="Reply" toolbar profile="email" defaultMarkdown="Hello" />);
    const editor = instance();
    act(() => { editor.commands.focus("end"); });
    await waitFor(() => expect(editor.view.hasFocus()).toBe(true));
    fireEvent.click(within(screen.getByRole("toolbar", { name: "Editor formatting" })).getByRole("button", { name: "Text color" }));
    const hex = await screen.findByRole("textbox", { name: "Hex" });
    act(() => hex.focus());
    fireEvent.change(hex, { target: { value: "#C00000" } });
    fireEvent.keyDown(hex, { key: "Enter" });
    expect(document.activeElement).toBe(hex);
    fireEvent.keyDown(hex, { key: "Escape" });
    await waitFor(() => expect(document.activeElement).toBe(editor.view.dom));
    act(() => { editor.view.dispatch(editor.state.tr.insertText(" world")); });
    const json = editor.getJSON() as RichDoc;
    expect(styleOf(json, "Hello")).toBeUndefined();
    expect(set(styleOf(json, "world")!)).toEqual({ color: "#c00000" });
  });

  it("leaves focus on the picker's trigger when it closes without a pick", async () => {
    render(<Editor aria-label="Reply" toolbar profile="email" defaultMarkdown="Hello" />);
    const editor = instance();
    act(() => { editor.commands.focus("end"); });
    // TipTap focuses on the next frame; let that land before moving focus to the trigger.
    await waitFor(() => expect(editor.view.hasFocus()).toBe(true));
    const trigger = within(screen.getByRole("toolbar", { name: "Editor formatting" })).getByRole("button", { name: "Highlight color" });
    act(() => trigger.focus());
    fireEvent.click(trigger);
    const hex = await screen.findByRole("textbox", { name: "Hex" });
    act(() => hex.focus());
    fireEvent.keyDown(hex, { key: "Escape" });
    await waitFor(() => expect(document.activeElement).toBe(trigger));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(document.activeElement).toBe(trigger);
    expect(styleOf(editor.getJSON() as RichDoc, "Hello")).toBeUndefined();
  });

  it("disables every text style control with the editor", () => {
    render(<Editor aria-label="Reply" toolbar profile="email" isDisabled defaultMarkdown="Hello" />);
    const toolbar = screen.getByRole("toolbar", { name: "Editor formatting" });
    for (const name of ["Text color", "Highlight color"]) expect(within(toolbar).getByRole("button", { name })).toBeDisabled();
    for (const name of ["Font", "Font size"]) expect(within(toolbar).getByRole("button", { name: label(name) })).toBeDisabled();
  });
});

describe("EditorReadOnly text style", () => {
  it("renders literal colours, font size and font family", () => {
    const { container } = render(<EditorReadOnly value={styled("Styled", { color: "#ff0000", backgroundColor: "rgba(0, 0, 255, 0.5)", fontSize: "10.5pt", fontFamily: "Times New Roman, serif" }, { type: "bold" })} />);
    const span = container.querySelector("span[style]") as HTMLElement;
    expect(span).toHaveTextContent("Styled");
    expect(span.closest("strong")).not.toBeNull();
    expect(span.style.color).toBe("rgb(255, 0, 0)");
    expect(span.style.backgroundColor).toBe("rgba(0, 0, 255, 0.5)");
    expect(span.style.fontSize).toBe("10.5pt");
    expect(span.style.fontFamily).toMatch(/^"?Times New Roman"?, serif$/);
  });

  it("renders paragraph alignment", () => {
    const { container } = render(<EditorReadOnly value={{ type: "doc", content: [{ type: "paragraph", attrs: { textAlign: "justify" }, content: [{ type: "text", text: "Justified" }] }] }} />);
    expect(container.querySelector("p")).toHaveStyle({ textAlign: "justify" });
  });

  it("drops an unsafe or unknown stored style instead of rendering it or crashing", () => {
    for (const attrs of [{ fontFamily: "x; background: url(https://e.com)" }, JSON.parse('{"toString":"x"}'), JSON.parse('{"__proto__":"x"}'), JSON.parse('{"color":"#00f","constructor":null}')]) {
      const { container, unmount } = render(<EditorReadOnly value={styled("Text", attrs)} />);
      expect(container).toHaveTextContent("Text");
      expect(container.innerHTML).not.toMatch(/url|background/);
      unmount();
    }
    const { container } = render(<EditorReadOnly value={styled("Kept", JSON.parse('{"color":"#00f","constructor":null}'))} />);
    expect((container.querySelector("span[style]") as HTMLElement).style.color).toBe("rgb(0, 0, 255)");
  });
});
