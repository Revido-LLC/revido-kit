// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { Editor as TiptapEditor } from "@tiptap/core";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Editor } from "../editor";
import { EditorReadOnly } from "../read-only";
import { validateRichDoc, type RichDoc, type RichMark, type RichNode } from "../codec/schema";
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

  it("normalizes a stored style or alignment deep in a document as deep as validation allows", () => {
    let node: RichNode = { type: "paragraph", attrs: { textAlign: "start" }, content: [{ type: "text", text: "Deep", marks: [{ type: "textStyle", attrs: { color: "#FFF" } }] }] };
    for (let i = 0; i < 95; i++) node = { type: "blockquote", content: [node] };
    const stored = { type: "doc", content: [node] } as RichDoc;
    expect(() => render(<Editor aria-label="Reply" value={stored} />)).not.toThrow();
    expect(textbox()).toHaveTextContent("Deep");
    expect(set(styleOf(instance().getJSON() as RichDoc, "Deep")!)).toEqual({ color: "#fff" });
    const { container } = render(<EditorReadOnly value={stored} />);
    expect(container).toHaveTextContent("Deep");
  });

  it("strips pasted table-cell alignment when the profile has no alignment", () => {
    render(<Editor aria-label="Reply" profile={{ alignment: false }} />);
    paste('<p>start</p><table><tr><td align="right">a</td><td style="text-align: center">b</td></tr></table><p>end</p>', "start a b end");
    const cells = nodes(instance().getJSON() as RichDoc).filter((node) => node.type === "tableCell");
    expect(cells).toHaveLength(2);
    expect(cells.map((cell) => [cell.attrs?.textAlign ?? null, cell.attrs?.align ?? null])).toEqual([[null, null], [null, null]]);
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

describe("Editor text style toolbar", () => {
  // The text style controls load on demand; load them up front so a slow import cannot outlast findByRole.
  beforeAll(() => import("../text-style-controls").then(() => undefined));
  const controls = () => screen.findByRole("button", { name: "Text color" }, { timeout: 5_000 });
  // A Select trigger is named by its value and then its label; colour pickers by their label.
  const label = (name: string) => new RegExp(`(^|\\s)${name}$`);
  it("offers font, size, text colour and highlight only when the profile allows text style", async () => {
    const { rerender } = render(<Editor aria-label="Reply" toolbar profile="email" />);
    await controls();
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
    await controls();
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

  it("shows a pasted size that is not a preset", async () => {
    render(<Editor aria-label="Reply" toolbar profile="email" value={styled("Odd", { fontSize: "11pt" })} />);
    await controls();
    act(() => { instance().commands.setTextSelection(2); });
    expect(within(screen.getByRole("toolbar", { name: "Editor formatting" })).getByRole("button", { name: label("Font size") })).toHaveTextContent("11pt");
  });

  it("sets text colour and highlight through the colour pickers", async () => {
    render(<Editor aria-label="Reply" toolbar profile="email" defaultMarkdown="Hello" />);
    await controls();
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
    await controls();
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
    await controls();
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

  it("disables every text style control with the editor", async () => {
    render(<Editor aria-label="Reply" toolbar profile="email" isDisabled defaultMarkdown="Hello" />);
    await controls();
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
      expect(container.querySelector("span[style]")?.getAttribute("style") ?? "").not.toMatch(/url|background/);
      unmount();
    }
    const { container } = render(<EditorReadOnly value={styled("Kept", JSON.parse('{"color":"#00f","constructor":null}'))} />);
    expect((container.querySelector("span[style]") as HTMLElement).style.color).toBe("rgb(0, 0, 255)");
  });
});
