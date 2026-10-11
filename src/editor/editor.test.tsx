// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { TextSelection } from "@tiptap/pm/state";
import type { EditorView } from "@tiptap/pm/view";
import type { Editor as TiptapEditor } from "@tiptap/core";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Editor } from "./editor";
import { Sheet } from "../components/sheet/sheet";
import { fromMarkdown } from "./codec/from-markdown";

beforeAll(() => {
  const rect = () =>
    ({
      x: 16,
      y: 16,
      top: 16,
      bottom: 32,
      left: 16,
      right: 120,
      width: 104,
      height: 16,
      toJSON: () => ({}),
    } as DOMRect);
  Range.prototype.getBoundingClientRect = rect;
  Range.prototype.getClientRects = () => [rect()] as unknown as DOMRectList;
  document.elementFromPoint ??= () => document.body;
  window.scrollBy = () => {};
});
afterEach(cleanup);
function viewOf(el: HTMLElement): EditorView {
  return (el as HTMLElement & { editor: TiptapEditor }).editor.view;
}
function typeInEditor(text: string, name = "Doc") {
  const view = viewOf(screen.getByRole("textbox", { name }));
  act(() => {
    view.focus();
    view.dispatch(view.state.tr.insertText(text));
  });
}
function selectText(el: HTMLElement, text: string) {
  const view = viewOf(el);
  let from = -1;
  view.state.doc.descendants((node, pos) => {
    if (node.isText && node.text?.includes(text))
      from = pos + node.text.indexOf(text);
  });
  if (from < 0) throw new Error(`Missing selection text: ${text}`);
  act(() => {
    view.focus();
    view.dispatch(
      view.state.tr.setSelection(
        TextSelection.create(view.state.doc, from, from + text.length)
      )
    );
  });
}
const press = (el: HTMLElement) => {
  fireEvent.pointerDown(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.pointerUp(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.click(el);
};

describe("Editor", () => {
  it("has no fixed toolbar", () => {
    render(<Editor aria-label="Description" variant="inline" />);
    expect(screen.queryByRole("toolbar")).toBeNull();
    expect(
      screen.getByRole("textbox", { name: "Description" })
    ).toHaveAttribute("data-placeholder", "Write, or type / for commands");
  });
  it("shows the format bar on selection and applies bold", async () => {
    const onChange = vi.fn();
    render(
      <Editor
        aria-label="Description"
        defaultMarkdown="hello world"
        onChange={onChange}
      />
    );
    selectText(screen.getByRole("textbox", { name: "Description" }), "world");
    const bar = await screen.findByRole("toolbar", { name: "Format" });
    press(within(bar).getByRole("button", { name: /Bold/ }));
    await waitFor(() =>
      expect(onChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ markdown: "hello **world**" })
      )
    );
  });
  it("opens the / menu and inserts a heading", async () => {
    const onChange = vi.fn();
    render(<Editor aria-label="Doc" variant="document" onChange={onChange} />);
    typeInEditor("/hea");
    fireEvent.click(await screen.findByRole("option", { name: "Heading 1" }));
    typeInEditor("Title");
    await waitFor(() =>
      expect(onChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ markdown: "# Title" })
      )
    );
  });
  it("composer: Enter submits unless the mention menu is open", async () => {
    const onSubmit = vi.fn();
    const onChange = vi.fn();
    render(
      <Editor
        aria-label="Comment"
        variant="composer"
        onSubmit={onSubmit}
        onChange={onChange}
        mentionProvider={async () => [{ id: "u1", label: "Ana", kind: "user" }]}
      />
    );
    typeInEditor("hi @an", "Comment");
    await screen.findByRole("option", { name: "Ana" });
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Comment" }), {
      key: "Enter",
    });
    expect(onSubmit).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(onChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ markdown: "hi @[Ana](user:u1)" })
      )
    );
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Comment" }), {
      key: "Enter",
    });
    expect(onSubmit).toHaveBeenCalledOnce();
  });
  it("emits both formats, JSON canonical", async () => {
    const onChange = vi.fn();
    render(<Editor aria-label="Doc" onChange={onChange} />);
    typeInEditor("x");
    await waitFor(() =>
      expect(onChange.mock.lastCall?.[0]).toEqual({
        json: expect.objectContaining({ type: "doc" }),
        markdown: "x",
      })
    );
  });
  it("does not emit onChange when content or editability changes from props (no echo saves)", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <Editor aria-label="Doc" defaultMarkdown="a" onChange={onChange} />
    );
    rerender(
      <Editor
        aria-label="Doc"
        defaultMarkdown="b"
        onChange={onChange}
        readOnly
      />
    );
    expect(screen.getByText("b")).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });
  it("JSON value takes precedence and controlled changes never echo", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <Editor
        aria-label="Doc"
        value={fromMarkdown("json")}
        defaultMarkdown="legacy"
        onChange={onChange}
      />
    );
    expect(screen.getByText("json")).toBeInTheDocument();
    rerender(
      <Editor
        aria-label="Doc"
        value={fromMarkdown("updated")}
        onChange={onChange}
      />
    );
    expect(screen.getByText("updated")).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });
  it("loads emphasized inline code into a valid engine document without losing marks", () => {
    render(<Editor aria-label="Doc" defaultMarkdown="**`code`**" />);
    const view = viewOf(screen.getByRole("textbox", { name: "Doc" }));
    expect(() => view.state.doc.check()).not.toThrow();
    expect(
      view.state.doc.firstChild?.firstChild?.marks.map((mark) => mark.type.name)
    ).toEqual(expect.arrayContaining(["bold", "code"]));
  });
  it("supports arrow keys and Escape without submitting or changing the document", async () => {
    const onSubmit = vi.fn();
    render(<Editor aria-label="Doc" variant="composer" onSubmit={onSubmit} />);
    typeInEditor("/hea");
    await screen.findByRole("option", { name: "Heading 1" });
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Doc" }), {
      key: "ArrowDown",
    });
    expect(screen.getByRole("option", { name: "Heading 2" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Doc" }), {
      key: "Escape",
    });
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
    expect(onSubmit).not.toHaveBeenCalled();
  });
  it("Alt+F10 focuses the format bar and Escape returns focus", async () => {
    render(<Editor aria-label="Doc" defaultMarkdown="hello" />);
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Doc" }), {
      key: "F10",
      altKey: true,
    });
    const bar = await screen.findByRole("toolbar", { name: "Format" });
    await waitFor(() =>
      expect(within(bar).getByRole("button", { name: /Bold/ })).toHaveFocus()
    );
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Doc" })).toHaveFocus()
    );
  });
  it("opens contextual format actions on right-click", async () => {
    render(<Editor aria-label="Doc" defaultMarkdown="hello" />);
    fireEvent.contextMenu(screen.getByRole("textbox", { name: "Doc" }), {
      clientX: 20,
      clientY: 20,
    });
    expect(
      await screen.findByRole("menuitem", { name: "Heading 1" })
    ).toBeInTheDocument();
  });
  it("validates links inline and rejects executable protocols", async () => {
    const onChange = vi.fn();
    render(
      <Editor aria-label="Doc" defaultMarkdown="hello" onChange={onChange} />
    );
    selectText(screen.getByRole("textbox", { name: "Doc" }), "hello");
    const bar = await screen.findByRole("toolbar", { name: "Format" });
    press(within(bar).getByRole("button", { name: "Link" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Link URL" }), {
      target: { value: "javascript:alert(1)" },
    });
    press(screen.getByRole("button", { name: "Apply link" }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByText(/Use https/)).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "Link URL" }), {
      target: { value: "/docs/spec" },
    });
    press(screen.getByRole("button", { name: "Apply link" }));
    await waitFor(() =>
      expect(onChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ markdown: "[hello](/docs/spec)" })
      )
    );
  });
  it("readOnly prevents format UI and submission", () => {
    const onSubmit = vi.fn();
    render(
      <Editor
        aria-label="Doc"
        readOnly
        defaultMarkdown="hello"
        onSubmit={onSubmit}
      />
    );
    expect(screen.getByText("hello")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).toBeNull();
    fireEvent.contextMenu(screen.getByText("hello"));
    expect(screen.queryByRole("menu")).toBeNull();
    expect(onSubmit).not.toHaveBeenCalled();
  });
  it("offers async wikilinks and keeps their immutable id", async () => {
    const onChange = vi.fn();
    render(
      <Editor
        aria-label="Doc"
        onChange={onChange}
        wikilinks={{ search: async () => [{ id: "d1", title: "Spec" }] }}
      />
    );
    typeInEditor("[[sp");
    fireEvent.click(await screen.findByRole("option", { name: "Spec" }));
    await waitFor(() =>
      expect(onChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ markdown: "[[id:d1|Spec]]" })
      )
    );
  });
  it("offers comments only with an anchor callback and reports the selected range", async () => {
    const onCommentSelection = vi.fn();
    render(
      <Editor
        aria-label="Doc"
        defaultMarkdown="hello world"
        commentAnchors={{ anchors: [], onCommentSelection }}
      />
    );
    selectText(screen.getByRole("textbox", { name: "Doc" }), "world");
    press(
      within(await screen.findByRole("toolbar", { name: "Format" })).getByRole(
        "button",
        { name: "Comment" }
      )
    );
    expect(onCommentSelection).toHaveBeenCalledWith({
      from: 7,
      to: 12,
      text: "world",
    });
  });
  it("reserves Enter while mention results load, and ignores stale results after Escape", async () => {
    let resolve!: (
      items: { id: string; label: string; kind: string }[]
    ) => void;
    const onSubmit = vi.fn();
    const pending = new Promise<{ id: string; label: string; kind: string }[]>(
      (done) => {
        resolve = done;
      }
    );
    render(
      <Editor
        aria-label="Doc"
        variant="composer"
        onSubmit={onSubmit}
        mentionProvider={() => pending}
      />
    );
    typeInEditor("@a");
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Doc" }), {
      key: "Enter",
    });
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Doc" }), {
      key: "Escape",
    });
    await act(async () => {
      resolve([{ id: "u1", label: "Ana", kind: "user" }]);
      await pending;
    });
    expect(screen.queryByRole("option", { name: "Ana" })).toBeNull();
  });
  it("does not show unavailable identity menus or submit while composing text", async () => {
    const onSubmit = vi.fn();
    render(<Editor aria-label="Doc" variant="composer" onSubmit={onSubmit} />);
    typeInEditor("@a");
    await act(async () => {});
    expect(screen.queryByRole("listbox")).toBeNull();
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Doc" }), {
      key: "Enter",
      isComposing: true,
    });
    expect(onSubmit).not.toHaveBeenCalled();
  });
  it("keeps real focus in the editor for typing and arrow/Enter selection inside a Sheet", async () => {
    const onChange = vi.fn();
    render(
      <Sheet isOpen onOpenChange={() => {}} aria-label="Record">
        <Editor aria-label="Doc" onChange={onChange} />
      </Sheet>
    );
    typeInEditor("/hea");
    await screen.findByRole("option", { name: "Heading 1" });
    expect(screen.getByRole("dialog", { name: "Record" })).not.toContainElement(
      document.querySelector('[data-slot="editor-suggestion-anchor"]')
    );
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Doc" })).toHaveFocus()
    );
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(screen.getByRole("option", { name: "Heading 2" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    fireEvent.keyDown(document.activeElement!, { key: "Enter" });
    typeInEditor("Title");
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ markdown: "## Title" })
    );
  });
  it("keeps focus on automatic selection formatting and points active descendants at options", async () => {
    render(<Editor aria-label="Doc" defaultMarkdown="hello world" />);
    const textbox = screen.getByRole("textbox", { name: "Doc" });
    selectText(textbox, "world");
    await screen.findByRole("toolbar", { name: "Format" });
    await waitFor(() => expect(textbox).toHaveFocus());
    act(() => {
      const view = viewOf(textbox);
      view.dispatch(
        view.state.tr.setSelection(TextSelection.create(view.state.doc, 12))
      );
    });
    typeInEditor(" /hea");
    await screen.findByRole("option", { name: "Heading 1" });
    await waitFor(() =>
      expect(
        document.getElementById(
          textbox.getAttribute("aria-activedescendant") ?? ""
        )
      ).toHaveAttribute("role", "option")
    );
    expect(
      document.getElementById(textbox.getAttribute("aria-controls") ?? "")
    ).toHaveAttribute("role", "listbox");
  });
});
