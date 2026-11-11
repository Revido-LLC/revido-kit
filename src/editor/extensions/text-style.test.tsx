// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { Editor as TiptapEditor } from "@tiptap/core";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Editor } from "../editor";
import { EditorReadOnly } from "../read-only";
import { validateRichDoc, type RichDoc, type RichMark, type RichNode } from "../codec/schema";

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
    // The browser reports a pasted hex colour as rgb(); both are canonical literal colours.
    expect(set(styleOf(json, "Signature")!)).toEqual({ fontFamily: "Times New Roman, serif", fontSize: "11pt", color: "rgb(31, 73, 125)" });
    expect(styleOf(json, "plain")).toBeUndefined();
    expect(validateRichDoc(json).ok).toBe(true);
  });

  it("parses legacy font tags and ignores spans without a safe style", () => {
    render(<Editor aria-label="Reply" profile="email" />);
    paste('<p><font face="Verdana" color="#008000">Old</font> <span style="font-size: 2em; color: red">Unsafe</span></p>', "Old Unsafe");
    const json = instance().getJSON() as RichDoc;
    expect(set(styleOf(json, "Old")!)).toEqual({ fontFamily: "Verdana", color: "#008000" });
  });

  it("merges a nested pasted span with its styled parent, the inner value winning", () => {
    render(<Editor aria-label="Reply" profile="email" />);
    paste('<p><span style="font-family: Calibri; font-size: 11pt; color: rgb(0, 0, 0)">Ana <span style="color: rgb(192, 0, 0)">Silva</span></span></p>', "Ana Silva");
    const json = instance().getJSON() as RichDoc;
    expect(set(styleOf(json, "Ana")!)).toEqual({ fontFamily: "Calibri", fontSize: "11pt", color: "rgb(0, 0, 0)" });
    expect(set(styleOf(json, "Silva")!)).toEqual({ fontFamily: "Calibri", fontSize: "11pt", color: "rgb(192, 0, 0)" });
    expect(styleOf(json, "Unsafe")).toBeUndefined();
    expect(textbox().innerHTML).not.toMatch(/2em|red/);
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
    expect(set(styleOf(instance().getJSON() as RichDoc, "Hello")!)).toEqual({ fontSize: "16px", fontFamily: "Calibri" });
    act(() => { instance().commands.setTextStyle({ fontSize: null }); });
    expect(set(styleOf(instance().getJSON() as RichDoc, "Hello")!)).toEqual({ fontFamily: "Calibri" });
    act(() => { instance().commands.setTextStyle({ fontFamily: null }); });
    expect(styleOf(instance().getJSON() as RichDoc, "Hello")).toBeUndefined();
    expect(validateRichDoc(instance().getJSON()).ok).toBe(true);
  });

  it("refuses text style in the WhatsApp profile, degrading a styled paste to plain text", () => {
    render(<Editor aria-label="Reply" profile="whatsapp" />);
    paste('<p><span style="font-size: 18px; color: #f00">Styled</span></p>', "Styled");
    expect(textbox()).toHaveTextContent("Styled");
    expect(textbox().querySelector("span[style]")).toBeNull();
    expect(styleOf(instance().getJSON() as RichDoc, "Styled")).toBeUndefined();
    act(() => { instance().commands.selectAll(); });
    act(() => { instance().commands.setTextStyle({ fontSize: "18px" }); });
    expect(styleOf(instance().getJSON() as RichDoc, "Styled")).toBeUndefined();
  });

  it("drops stored text style when the value is shown with a WhatsApp profile", () => {
    render(<Editor aria-label="Reply" profile="whatsapp" value={styled("Styled", { fontSize: "18px" }, { type: "bold" })} />);
    expect(textbox().querySelector("span[style]")).toBeNull();
    expect(textbox().querySelector("strong")).toHaveTextContent("Styled");
  });

  it("shows, pastes and keeps paragraph alignment", () => {
    const onChange = vi.fn();
    render(<Editor aria-label="Reply" profile="email" onChange={onChange} value={{ type: "doc", content: [{ type: "paragraph", attrs: { textAlign: "center" }, content: [{ type: "text", text: "Centered" }] }] }} />);
    expect(textbox().querySelector("p")).toHaveStyle({ textAlign: "center" });
    act(() => { instance().commands.setTextSelection(instance().state.doc.content.size - 1); });
    paste('<p>Left</p><p style="text-align: right">Right</p>', "Left\nRight");
    const json = onChange.mock.lastCall?.[0].json as RichDoc;
    expect(json.content.map((node) => node.attrs?.textAlign ?? null)).toContain("right");
    expect(validateRichDoc(json).ok).toBe(true);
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

  it("refuses an unsafe stored style instead of rendering it", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<EditorReadOnly value={styled("Bad", { fontFamily: "x; background: url(https://e.com)" })} />)).toThrow(/Text style/);
  });
});
