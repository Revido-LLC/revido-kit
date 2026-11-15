// @vitest-environment jsdom
import { createRef } from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { Editor as TiptapEditor } from "@tiptap/core";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Editor } from "./editor";
import { EditorComposer } from "./composer";
import { fromMarkdown } from "./codec/from-markdown";
import type { RichDoc, RichNode } from "./codec/schema";
import type { EditorHandle } from "./types";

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
const markNames = () => nodes(instance().getJSON() as RichDoc).flatMap((node) => node.marks?.map((mark) => mark.type) ?? []);
function selectAll() {
  act(() => { instance().view.focus(); instance().commands.selectAll(); });
}
function insert(text: string) {
  act(() => { const view = instance().view; view.focus(); view.dispatch(view.state.tr.insertText(text)); });
}
function typeWithRules(text: string) {
  for (const character of text) act(() => {
    const view = instance().view;
    const { from, to } = view.state.selection;
    const handled = view.someProp("handleTextInput", (handler) => handler(view, from, to, character, () => view.state.tr.insertText(character, from, to)));
    if (!handled) view.dispatch(view.state.tr.insertText(character, from, to));
  });
}
function paste(html: string, text: string) {
  fireEvent.paste(textbox(), { clipboardData: { files: [], getData: (type: string) => type === "text/html" ? html : type === "text/plain" ? text : "" } });
}

describe("Editor channel profiles", () => {
  it("filters imported Markdown and controlled JSON without echoing an authored change", async () => {
    const onChange = vi.fn();
    const { rerender } = render(<Editor aria-label="Reply" profile="whatsapp" defaultMarkdown={'# Title\n\n<u>Under</u> [Site](https://example.com) ==highlight==\n\n- [x] Done'} onChange={onChange} />);
    expect(textbox().querySelector("h1,a,u,mark,input")).toBeNull();
    expect(textbox()).toHaveTextContent("Title");
    for (const mark of ["link", "underline", "highlight"]) expect(markNames()).not.toContain(mark);
    rerender(<Editor aria-label="Reply" profile="whatsapp" value={fromMarkdown("## Updated\n\n[Site](https://example.com)")} onChange={onChange} />);
    await waitFor(() => expect(textbox()).toHaveTextContent("Updated"));
    expect(textbox().querySelector("h2,a")).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("degrades unsupported inline nodes to text while keeping the document valid", () => {
    render(<Editor aria-label="Reply" profile="whatsapp" value={fromMarkdown("Before ![Photo](/photo.png) @[Ana](user:u1) after")} />);
    expect(textbox()).toHaveTextContent("Before Photo Ana after");
    expect(textbox().querySelector("img,[data-type=reference]")).toBeNull();
    expect(() => instance().state.doc.check()).not.toThrow();
    expect(nodes(instance().getJSON() as RichDoc).filter((node) => node.type === "paragraph")).toHaveLength(1);
  });

  it("keeps email underline, links and paragraph alignment while excluding headings", () => {
    const value: RichDoc = { type: "doc", content: [{ type: "paragraph", attrs: { textAlign: "right" }, content: [{ type: "text", text: "Email", marks: [{ type: "underline" }, { type: "link", attrs: { href: "https://example.com" } }] }] }] };
    render(<Editor aria-label="Reply" profile="email" value={value} />);
    expect(markNames()).toEqual(expect.arrayContaining(["underline", "link"]));
    expect(textbox().querySelector("p")).toHaveStyle({ textAlign: "right" });
  });

  it("removes disallowed formatting applied by direct commands or keyboard shortcuts", () => {
    render(<Editor aria-label="Reply" profile="whatsapp" defaultMarkdown="Hello" />);
    selectAll();
    act(() => { instance().commands.toggleUnderline(); instance().commands.setLink({ href: "https://example.com" }); instance().commands.toggleHeading({ level: 1 }); });
    fireEvent.keyDown(textbox(), { key: "u", ctrlKey: true });
    expect(textbox()).toHaveTextContent("Hello");
    expect(textbox().querySelector("u,a,h1")).toBeNull();
    expect(markNames()).not.toContain("underline");
    expect(markNames()).not.toContain("link");
  });

  it("filters slash commands to the channel's supported block types", async () => {
    render(<Editor aria-label="Reply" profile="whatsapp" />);
    insert("/");
    const menu = await screen.findByRole("listbox", { name: "Insert block" });
    for (const name of ["Bullet list", "Numbered list", "Quote", "Code block"])
      expect(within(menu).getByRole("option", { name })).toBeInTheDocument();
    for (const name of ["Heading 1", "Task list", "Divider", "Image", "Video", "Table"])
      expect(within(menu).queryByRole("option", { name })).toBeNull();
  });

  it("filters the selection and context menus to allowed marks and blocks", async () => {
    render(<Editor aria-label="Reply" profile="whatsapp" defaultMarkdown="Hello" />);
    selectAll();
    const bar = await screen.findByRole("toolbar", { name: "Format" });
    expect(within(bar).getByRole("button", { name: "Bold" })).toBeInTheDocument();
    expect(within(bar).queryByRole("button", { name: "Underline" })).toBeNull();
    expect(within(bar).queryByRole("button", { name: "Link" })).toBeNull();
    fireEvent.keyDown(textbox(), { key: "Escape" });
    fireEvent.contextMenu(textbox(), { clientX: 20, clientY: 20 });
    const menu = await screen.findByRole("menu", { name: "Format text" });
    expect(within(menu).getByRole("menuitem", { name: "Bold" })).toBeInTheDocument();
    for (const name of ["Underline", "Link", "Heading 1", "Task list"])
      expect(within(menu).queryByRole("menuitem", { name })).toBeNull();
  });

  it("supports custom mark and node allowlists", async () => {
    render(<Editor aria-label="Reply" profile={{ allowedMarks: ["bold"], allowedNodes: ["paragraph", "text", "hardBreak"] }} defaultMarkdown="**Bold** _italic_\n\n> Quote" toolbar />);
    expect(markNames()).toContain("bold");
    expect(markNames()).not.toContain("italic");
    expect(textbox().querySelector("blockquote")).toBeNull();
    const toolbar = screen.getByRole("toolbar", { name: "Editor formatting" });
    expect(within(toolbar).getByRole("button", { name: "Bold" })).toBeInTheDocument();
    expect(within(toolbar).queryByRole("button", { name: "Italic" })).toBeNull();
  });

  it("keeps structural table children when a custom profile enables tables", () => {
    render(<Editor aria-label="Reply" profile={{ allowedNodes: ["table"], allowedMarks: [] }} defaultMarkdown={"| Name | State |\n| --- | --- |\n| Ana | Ready |"} />);
    expect(textbox().querySelector("table")).toBeInTheDocument();
    expect(textbox().querySelectorAll("th")).toHaveLength(2);
    expect(textbox().querySelectorAll("td")).toHaveLength(2);
    expect(() => instance().state.doc.check()).not.toThrow();
  });

  it("parses hostile pasted HTML in an inert document, never through the live document", () => {
    render(<Editor aria-label="Reply" profile="whatsapp" />);
    const payload = '<p>Hi</p><img src="x" onerror="window.__kitPasteXss=1"><svg onload="window.__kitPasteXss=1"></svg>';
    const descriptor = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML")!;
    const liveAssignments: string[] = [];
    Object.defineProperty(Element.prototype, "innerHTML", { ...descriptor, set(this: Element, value: string) {
      if (this.ownerDocument === document && value.includes("onerror")) liveAssignments.push(value);
      descriptor.set!.call(this, value);
    } });
    try {
      paste(payload, "Hi");
    } finally {
      Object.defineProperty(Element.prototype, "innerHTML", descriptor);
    }
    expect(liveAssignments).toEqual([]);
    expect((window as unknown as { __kitPasteXss?: number }).__kitPasteXss).toBeUndefined();
    expect(textbox()).toHaveTextContent("Hi");
    expect(textbox().querySelector("img,svg")).toBeNull();
  });

  it("degrades the entire disallowed HTML paste to plain text without inherited marks", () => {
    render(<Editor aria-label="Reply" profile="whatsapp" defaultMarkdown="**Before**" />);
    act(() => instance().commands.setTextSelection(7));
    paste('<p><strong>Allowed</strong> <u>forbidden</u> <a href="https://example.com">link</a></p>', "Allowed forbidden link");
    expect(textbox()).toHaveTextContent("BeforeAllowed forbidden link");
    const pasted = nodes(instance().getJSON() as RichDoc).filter((node) => node.text?.includes("Allowed"));
    expect(pasted).toHaveLength(1);
    expect(pasted[0]?.marks ?? []).toEqual([]);
    expect(textbox().querySelector("u,a")).toBeNull();
  });

  it.each([
    '<h1>Unsupported</h1>',
    '<p><mark>Unsupported</mark></p>',
    '<table><tr><td>Unsupported</td></tr></table>',
    '<ul data-type="taskList"><li data-type="taskItem" data-checked="true"><p>Unsupported</p></li></ul>',
    '<p><img src="/safe.png" alt="Unsupported"></p>',
  ])("degrades unsupported pasted HTML structure to unmarked text: %s", (html) => {
    render(<Editor aria-label="Reply" profile="whatsapp" />);
    paste(html, "Unsupported");
    expect(textbox()).toHaveTextContent("Unsupported");
    expect(textbox().querySelector("h1,mark,table,input,img")).toBeNull();
    expect(markNames()).toEqual([]);
    expect(nodes(instance().getJSON() as RichDoc).map((node) => node.type)).toEqual(["paragraph", "text"]);
  });

  it("preserves allowed formatting in HTML paste", () => {
    render(<Editor aria-label="Reply" profile="whatsapp" />);
    paste("<p><strong>Bold</strong> <em>italic</em></p>", "Bold italic");
    expect(textbox()).toHaveTextContent("Bold italic");
    expect(markNames()).toEqual(expect.arrayContaining(["bold", "italic"]));
  });

  it("degrades disallowed Markdown paste before input or paste rules format it", () => {
    render(<Editor aria-label="Reply" profile="whatsapp" />);
    paste("", "# Heading\n\n[Link](https://example.com) **Bold**");
    expect(textbox()).toHaveTextContent("# Heading");
    expect(textbox()).toHaveTextContent("**Bold**");
    expect(textbox().querySelector("h1,a,strong")).toBeNull();
  });

  it("retains literal WhatsApp punctuation while typing and pasting by default", () => {
    render(<Editor aria-label="Reply" profile="whatsapp-markup-literal" />);
    typeWithRules("*x* ");
    expect(textbox()).toHaveTextContent("*x*");
    expect(markNames()).toEqual([]);
    paste("", "_literal_ **bold**");
    expect(textbox()).toHaveTextContent("_literal_ **bold**");
    expect(markNames()).toEqual([]);
  });

  it("lets the caller enable input rules for the literal profile", () => {
    render(<Editor aria-label="Reply" profile="whatsapp-markup-literal" inputRules />);
    typeWithRules("*x* ");
    expect(markNames()).toContain("italic");
    expect(textbox()).toHaveTextContent("x");
    expect(textbox()).not.toHaveTextContent("*x*");
  });

  it("honors inputRules configured inside a custom profile", () => {
    render(<Editor aria-label="Reply" profile={{ allowedMarks: ["bold", "italic"], inputRules: false }} />);
    typeWithRules("*x* ");
    expect(textbox()).toHaveTextContent("*x*");
    expect(markNames()).toEqual([]);
  });

  it("disables input rules independently of a profile's supported marks", () => {
    render(<Editor aria-label="Reply" profile="email" inputRules={false} />);
    typeWithRules("**bold** ");
    expect(textbox()).toHaveTextContent("**bold**");
    expect(markNames()).toEqual([]);
  });
});

describe("Editor integration hooks", () => {
  it.each([Editor, EditorComposer])("exposes focus, blur and plain getText through its ref", async (Component) => {
    const ref = createRef<EditorHandle>();
    render(<Component aria-label="Reply" ref={ref} defaultMarkdown="**Hello** world" textboxClassName="reply-textbox" textboxAttributes={{ "data-consumer": "heedbox", "aria-describedby": "reply-help" }} />);
    expect(textbox()).toHaveClass("reply-textbox");
    expect(textbox()).toHaveAttribute("data-consumer", "heedbox");
    expect(textbox()).toHaveAttribute("aria-describedby", "reply-help");
    expect(ref.current?.getText()).toBe("Hello world");
    act(() => ref.current?.focus());
    await waitFor(() => expect(textbox()).toHaveFocus());
    act(() => ref.current?.blur());
    await waitFor(() => expect(textbox()).not.toHaveFocus());
  });

  it.each([Editor, EditorComposer])("focuses at the end, after content an app inserted", async (Component) => {
    const ref = createRef<EditorHandle>();
    render(<Component aria-label="Reply" ref={ref} defaultMarkdown="Hello world" />);
    act(() => ref.current?.focus("end"));
    await waitFor(() => expect(textbox()).toHaveFocus());
    const { from, to } = instance().state.selection;
    expect(from).toBe(to);
    expect(from).toBe(instance().state.doc.content.size - 1);
  });

  it.each([Editor, EditorComposer])("does not accept typing, paste or submission when disabled", (Component) => {
    const onSubmit = vi.fn();
    const onChange = vi.fn();
    const { container } = render(<Component aria-label="Reply" isDisabled defaultMarkdown="Existing" onSubmit={onSubmit} onChange={onChange} toolbar />);
    const surface = container.querySelector(".tiptap")!;
    expect(surface).toHaveAttribute("contenteditable", "false");
    fireEvent.keyDown(surface, { key: "Enter" });
    fireEvent.paste(surface, { clipboardData: { files: [], getData: () => "ignored" } });
    expect(surface).toHaveTextContent("Existing");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each(["return", "preventDefault"])("allows onPaste to handle clipboard content with %s", (mode) => {
    const onPaste = vi.fn((event: ClipboardEvent) => { if (mode === "preventDefault") event.preventDefault(); else return true; });
    render(<Editor aria-label="Reply" onPaste={onPaste} />);
    paste("<p>ignored</p>", "ignored");
    expect(onPaste).toHaveBeenCalledOnce();
    expect(onPaste.mock.calls[0]?.[0].type).toBe("paste");
    expect(textbox()).not.toHaveTextContent("ignored");
  });

  it("continues normal paste when the consumer does not consume it", () => {
    const onPaste = vi.fn();
    render(<EditorComposer aria-label="Reply" profile="email" onPaste={onPaste} />);
    paste("<p>Accepted</p>", "Accepted");
    expect(onPaste).toHaveBeenCalledOnce();
    expect(textbox()).toHaveTextContent("Accepted");
  });
});

describe("Editor submitShortcut", () => {
  it("supports the same explicit submit mode on the composer variant", () => {
    const onSubmit = vi.fn();
    render(<Editor aria-label="Reply" variant="composer" submitShortcut="mod-enter" onSubmit={onSubmit} />);
    fireEvent.keyDown(textbox(), { key: "Enter" });
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.keyDown(textbox(), { key: "Enter", ctrlKey: true });
    expect(onSubmit).toHaveBeenCalledOnce();
  });
});

describe("EditorComposer submitShortcut", () => {
  it("submits on plain Enter and keeps Shift+Enter for a newline", () => {
    const onSubmit = vi.fn();
    render(<EditorComposer aria-label="Reply" submitShortcut="enter" onSubmit={onSubmit} defaultMarkdown="Draft" />);
    fireEvent.keyDown(textbox(), { key: "Enter", shiftKey: true });
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.keyDown(textbox(), { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit.mock.calls[0]?.[0]).toBeInstanceOf(KeyboardEvent);
    expect(onSubmit.mock.calls[0]?.[0].shiftKey).toBe(false);
  });

  it.each(["metaKey", "ctrlKey"])("submits only on %s+Enter and passes Shift through", (modifier) => {
    const onSubmit = vi.fn();
    render(<EditorComposer aria-label="Reply" submitShortcut="mod-enter" onSubmit={onSubmit} defaultMarkdown="Draft" />);
    fireEvent.keyDown(textbox(), { key: "Enter" });
    fireEvent.keyDown(textbox(), { key: "Enter", shiftKey: true });
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.keyDown(textbox(), { key: "Enter", [modifier]: true, shiftKey: true });
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit.mock.calls[0]?.[0]).toBeInstanceOf(KeyboardEvent);
    expect(onSubmit.mock.calls[0]?.[0].shiftKey).toBe(true);
  });

  it("keeps all Enter combinations available for editing with none", () => {
    const onSubmit = vi.fn();
    render(<EditorComposer aria-label="Reply" submitShortcut="none" onSubmit={onSubmit} defaultMarkdown="Draft" />);
    for (const modifiers of [{}, { shiftKey: true }, { metaKey: true }, { ctrlKey: true }])
      fireEvent.keyDown(textbox(), { key: "Enter", ...modifiers });
    expect(onSubmit).not.toHaveBeenCalled();
    expect(instance().state.doc.childCount).toBeGreaterThan(1);
  });

  it("ignores a submit shortcut during IME composition", () => {
    const onSubmit = vi.fn();
    render(<EditorComposer aria-label="Reply" submitShortcut="mod-enter" onSubmit={onSubmit} />);
    fireEvent.keyDown(textbox(), { key: "Enter", ctrlKey: true, isComposing: true });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("handles suggestion selection before the submit shortcut", async () => {
    const onSubmit = vi.fn();
    render(<EditorComposer aria-label="Reply" profile="email" submitShortcut="enter" onSubmit={onSubmit} />);
    insert("/quo");
    await screen.findByRole("option", { name: "Quote" });
    fireEvent.keyDown(textbox(), { key: "Enter" });
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.keyDown(textbox(), { key: "ArrowDown" });
    fireEvent.keyDown(textbox(), { key: "Enter" });
    expect(textbox().querySelector("blockquote")).toBeInTheDocument();
  });
});

describe("Editor fixed toolbar", () => {
  it("offers email controls and filters unsupported WhatsApp actions", () => {
    const { rerender } = render(<Editor aria-label="Reply" toolbar profile="email" />);
    let toolbar = screen.getByRole("toolbar", { name: "Editor formatting" });
    for (const name of ["Bold", "Italic", "Underline", "Strikethrough", "Bullet list", "Numbered list", "Quote", "Link", "Undo", "Redo", "Clear formatting"])
      expect(within(toolbar).getByRole("button", { name })).toBeInTheDocument();
    rerender(<Editor aria-label="Reply" toolbar profile="whatsapp" />);
    toolbar = screen.getByRole("toolbar", { name: "Editor formatting" });
    expect(within(toolbar).queryByRole("button", { name: "Underline" })).toBeNull();
    expect(within(toolbar).queryByRole("button", { name: "Link" })).toBeNull();
  });

  it("applies formatting, supports undo/redo and clears marks", async () => {
    render(<Editor aria-label="Reply" toolbar profile="email" defaultMarkdown="Hello" />);
    selectAll();
    const toolbar = screen.getByRole("toolbar", { name: "Editor formatting" });
    fireEvent.click(within(toolbar).getByRole("button", { name: "Bold" }));
    await waitFor(() => expect(markNames()).toContain("bold"));
    fireEvent.click(within(toolbar).getByRole("button", { name: "Undo" }));
    expect(markNames()).not.toContain("bold");
    fireEvent.click(within(toolbar).getByRole("button", { name: "Redo" }));
    expect(markNames()).toContain("bold");
    fireEvent.click(within(toolbar).getByRole("button", { name: "Clear formatting" }));
    expect(markNames()).toEqual([]);
  });

  it("uses roving keyboard focus and exposes control tooltips", async () => {
    render(<Editor aria-label="Reply" toolbar profile="email" />);
    const toolbar = screen.getByRole("toolbar", { name: "Editor formatting" });
    const bold = within(toolbar).getByRole("button", { name: "Bold" });
    const italic = within(toolbar).getByRole("button", { name: "Italic" });
    act(() => bold.focus());
    fireEvent.keyDown(bold, { key: "ArrowRight" });
    await waitFor(() => expect(italic).toHaveFocus());
    fireEvent.keyDown(italic, { key: "ArrowLeft" });
    await waitFor(() => expect(bold).toHaveFocus());
    expect(fireEvent.keyDown(bold, { key: "Tab" })).toBe(true);
    expect(within(toolbar).getByRole("button", { name: "Clear formatting" })).toHaveFocus();
    fireEvent.pointerMove(bold, { pointerType: "mouse" });
    fireEvent.pointerEnter(bold, { pointerType: "mouse" });
    fireEvent.mouseEnter(bold);
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Bold");
  });
});

describe("Editor alignment display", () => {
  it("retains email alignment on read-only paragraphs and strips it for WhatsApp", () => {
    const value: RichDoc = { type: "doc", content: [{ type: "paragraph", attrs: { textAlign: "center" }, content: [{ type: "text", text: "Aligned" }] }] };
    const { container, rerender } = render(<Editor aria-label="Reply" readOnly profile="email" value={value} />);
    expect(container.querySelector("p")).toHaveStyle({ textAlign: "center" });
    rerender(<Editor aria-label="Reply" readOnly profile="whatsapp" value={value} />);
    expect(container.querySelector("p")?.style.textAlign).toBe("");
  });
});

describe("Editor channel URL paste", () => {
  it.each(["email", "whatsapp"] as const)("retains plain video URLs in %s instead of swallowing a forbidden embed", (profile) => {
    render(<Editor aria-label="Reply" profile={profile} />);
    const url = "https://youtu.be/dQw4w9WgXcQ";
    paste("", url);
    expect(textbox()).toHaveTextContent(url);
    expect(textbox().querySelector("iframe")).toBeNull();
    expect(Boolean(textbox().querySelector("a"))).toBe(profile === "email");
  });
});

describe("Editor live policy and attributes", () => {
  it("preserves uncontrolled edits, selection and undo when input rules change", () => {
    const { rerender } = render(<Editor aria-label="Reply" profile="email" defaultMarkdown="Initial" />);
    insert("Draft ");
    const original = instance();
    const selection = original.state.selection.from;
    rerender(<Editor aria-label="Reply" profile="email" defaultMarkdown="Initial" inputRules={false} />);
    expect(instance()).toBe(original);
    expect(textbox()).toHaveTextContent("Draft Initial");
    expect(original.state.selection.from).toBe(selection);
    typeWithRules("*literal* ");
    expect(markNames()).not.toContain("italic");
    expect(textbox()).toHaveTextContent("*literal*");
  });
  it("normalizes a changed profile against the current uncontrolled draft", async () => {
    const { rerender } = render(<Editor aria-label="Reply" profile="email" defaultMarkdown="<u>Initial</u>" />);
    act(() => { instance().commands.setTextSelection(8); instance().commands.unsetAllMarks(); });
    insert(" Draft");
    rerender(<Editor aria-label="Reply" profile="whatsapp" defaultMarkdown="<u>Initial</u>" />);
    await waitFor(() => expect(markNames()).not.toContain("underline"));
    expect(textbox()).toHaveTextContent("Initial Draft");
  });
  it("refreshes textbox label, attributes, classes and disabled state without rebuilding", () => {
    const { rerender } = render(<Editor aria-label="Reply" textboxClassName="first" textboxAttributes={{ "aria-describedby": "first-help" }} />);
    const original = instance();
    rerender(<Editor aria-label="Updated reply" textboxClassName="second" textboxAttributes={{ "aria-describedby": "second-help" }} isDisabled />);
    const updated = screen.getByRole("textbox", { name: "Updated reply" });
    expect((updated as HTMLElement & { editor: TiptapEditor }).editor).toBe(original);
    expect(updated).toHaveClass("second");
    expect(updated).not.toHaveClass("first");
    expect(updated).toHaveAttribute("aria-describedby", "second-help");
    expect(updated).toHaveAttribute("aria-disabled", "true");
    expect(updated).toHaveAttribute("contenteditable", "false");
  });
});

describe("Editor channel stored marks", () => {
  it("clears forbidden pending marks on a profile switch so typing continues", () => {
    const { rerender } = render(<Editor aria-label="Reply" profile="email" />);
    act(() => instance().commands.toggleUnderline());
    expect(instance().state.storedMarks?.map((mark) => mark.type.name)).toContain("underline");
    rerender(<Editor aria-label="Reply" profile="whatsapp" />);
    expect(instance().state.storedMarks ?? []).toEqual([]);
    insert("Continues typing");
    expect(textbox()).toHaveTextContent("Continues typing");
    expect(markNames()).not.toContain("underline");
  });
});

describe("Editor channel file paste", () => {
  it("keeps accompanying plain text when pasted files are disallowed", () => {
    const upload = vi.fn();
    render(<Editor aria-label="Reply" profile="whatsapp" onUploadImage={upload} />);
    const file = new File(["image"], "photo.png", { type: "image/png" });
    fireEvent.paste(textbox(), { clipboardData: { files: [file], getData: (type: string) => type === "text/plain" ? "Photo caption" : type === "text/html" ? "<p><strong>Photo caption</strong></p>" : "" } });
    expect(textbox()).toHaveTextContent("Photo caption");
    expect(markNames()).toEqual([]);
    expect(textbox().querySelector("img")).toBeNull();
    expect(upload).not.toHaveBeenCalled();
  });
  it("leaves the selection intact for disallowed image-only paste with no text alternative", () => {
    render(<Editor aria-label="Reply" profile="whatsapp" defaultMarkdown="Keep" />);
    selectAll();
    const file = new File(["image"], "photo.png", { type: "image/png" });
    fireEvent.paste(textbox(), { clipboardData: { files: [file], getData: () => "" } });
    expect(textbox()).toHaveTextContent("Keep");
  });
});
