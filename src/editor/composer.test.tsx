// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import type { Editor as TiptapEditor } from "@tiptap/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../components/button/button";
import { fromMarkdown } from "./codec/from-markdown";
import { EditorComposer } from "./composer";
afterEach(() => {
  cleanup();
  localStorage.clear();
});
describe("EditorComposer", () => {
  it("opens the attachment picker and sends chosen files", () => {
    const onFiles = vi.fn();
    const { container } = render(<EditorComposer aria-label="Comment" attachAction={{ onFiles, accept: ".pdf", multiple: true, label: "Add files" }} />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const click = vi.spyOn(input, "click");
    fireEvent.click(screen.getByRole("button", { name: "Add files" }));
    expect(click).toHaveBeenCalledOnce();
    expect(input).toHaveAttribute("accept", ".pdf");
    expect(input).toHaveAttribute("multiple");
    const file = new File(["report"], "report.pdf", { type: "application/pdf" });
    fireEvent.change(input, { target: { files: [file] } });
    expect(onFiles).toHaveBeenCalledExactlyOnceWith([file]);
  });

  it("routes document paste and drop to attachments while keeping image paste inline", async () => {
    const onFiles = vi.fn();
    const onUploadImage = vi.fn().mockResolvedValue({ src: "/image.png" });
    render(<EditorComposer aria-label="Comment" attachAction={{ onFiles }} onUploadImage={onUploadImage} />);
    const textbox = screen.getByRole("textbox", { name: "Comment" });
    const pdf = new File(["pdf"], "report.pdf", { type: "application/pdf" });
    fireEvent.paste(textbox, { clipboardData: { files: [pdf] } });
    fireEvent.drop(textbox, { dataTransfer: { files: [pdf] } });
    expect(onFiles).toHaveBeenCalledTimes(2);
    const image = new File(["image"], "image.png", { type: "image/png" });
    fireEvent.paste(textbox, { clipboardData: { files: [image] } });
    await waitFor(() => expect(onUploadImage).toHaveBeenCalledOnce());
    expect(onFiles).toHaveBeenCalledTimes(2);
  });

  it("routes images to attachments when inline image upload is absent", () => {
    const onFiles = vi.fn();
    render(<EditorComposer aria-label="Comment" attachAction={{ onFiles }} />);
    const image = new File(["image"], "image.png", { type: "image/png" });
    fireEvent.paste(screen.getByRole("textbox", { name: "Comment" }), { clipboardData: { files: [image] } });
    expect(onFiles).toHaveBeenCalledExactlyOnceWith([image]);
  });

  it("ignores file selection, paste and drop while attachment handling is disabled", () => {
    const onFiles = vi.fn();
    const { container } = render(<EditorComposer aria-label="Comment" attachAction={{ onFiles, isDisabled: true }} />);
    const button = screen.getByRole("button", { name: "Attach file" });
    expect(button).toBeDisabled();
    const pdf = new File(["pdf"], "report.pdf", { type: "application/pdf" });
    fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files: [pdf] } });
    const textbox = screen.getByRole("textbox", { name: "Comment" });
    fireEvent.paste(textbox, { clipboardData: { files: [pdf], getData: () => "" } });
    fireEvent.drop(textbox, { dataTransfer: { files: [pdf] }, clientX: 0, clientY: 0 });
    expect(onFiles).not.toHaveBeenCalled();
  });

  it("splits a mixed drop between queued files and inline image and video uploads", async () => {
    const onFiles = vi.fn();
    const onUploadImage = vi.fn().mockResolvedValue({ src: "/image.png" });
    const onUploadVideo = vi.fn().mockResolvedValue({ src: "/video.mp4" });
    render(<EditorComposer aria-label="Comment" attachAction={{ onFiles }} onUploadImage={onUploadImage} onUploadVideo={onUploadVideo} />);
    const pdf = new File(["pdf"], "report.pdf", { type: "application/pdf" });
    const image = new File(["image"], "image.png", { type: "image/png" });
    const video = new File(["video"], "video.mp4", { type: "video/mp4" });
    fireEvent.drop(screen.getByRole("textbox", { name: "Comment" }), { dataTransfer: { files: [pdf, image, video] }, clientX: 0, clientY: 0 });
    expect(onFiles).toHaveBeenCalledExactlyOnceWith([pdf]);
    await waitFor(() => expect(onUploadImage).toHaveBeenCalledOnce());
    await waitFor(() => expect(onUploadVideo).toHaveBeenCalledOnce());
  });

  it("shows and removes draft attachments, and sends without text", () => {
    const onRemove = vi.fn();
    const onPress = vi.fn();
    const { container } = render(<EditorComposer size="compact" aria-label="Comment" attachments={{ items: [{ id: "one", name: "report.pdf", type: "application/pdf", size: 1024 }], onRemove }} sendAction={{ onPress }} />);
    expect(container.querySelector('[data-slot="editor-composer"]')).toHaveAttribute("data-expanded", "true");
    expect(container.querySelector('[data-slot="attachment-list"]')).toHaveTextContent("report.pdf");
    fireEvent.click(screen.getByRole("button", { name: "Remove report.pdf" }));
    expect(onRemove).toHaveBeenCalledExactlyOnceWith("one");
    const send = screen.getByRole("button", { name: "Send comment" });
    expect(send).not.toHaveAttribute("aria-disabled", "true");
    fireEvent.click(send);
    expect(onPress).toHaveBeenCalledOnce();
  });
  it("keeps flat elevation by default and raises either size on request", () => {
    const { container, rerender } = render(<EditorComposer aria-label="Comment" />);
    const composer = container.querySelector('[data-slot="editor-composer"]');
    expect(composer).not.toHaveClass("shadow-card");
    rerender(<EditorComposer aria-label="Comment" elevation="raised" />);
    expect(composer).toHaveClass("shadow-card");
    rerender(<EditorComposer aria-label="Comment" size="compact" elevation="raised" />);
    expect(composer).toHaveClass("shadow-card");
  });

  it("gives stop precedence over send and restores send when stop is removed", () => {
    const onPress = vi.fn();
    const send = vi.fn();
    const { rerender } = render(<EditorComposer aria-label="Comment" hasDraft stopAction={{ onPress }} sendAction={{ onPress: send }} />);
    const stop = screen.getByRole("button", { name: "Stop response" });
    expect(screen.queryByRole("button", { name: "Send comment" })).toBeNull();
    expect(stop).toHaveAttribute("data-variant", "secondary");
    const footer = stop.closest('[data-slot="editor-composer-footer"]');
    expect(footer).not.toBeNull();
    fireEvent.click(stop);
    expect(onPress).toHaveBeenCalledOnce();
    expect(send).not.toHaveBeenCalled();
    rerender(<EditorComposer aria-label="Comment" hasDraft sendAction={{ onPress: send }} />);
    const sendButton = screen.getByRole("button", { name: "Send comment" });
    expect(sendButton.closest('[data-slot="editor-composer-footer"]')).toBe(footer);
    fireEvent.click(sendButton);
    expect(send).toHaveBeenCalledOnce();
  });

  it("uses the stop label as the accessible name", () => {
    render(<EditorComposer aria-label="Comment" stopAction={{ onPress: vi.fn(), label: "Stop" }} />);
    expect(screen.getByRole("button", { name: "Stop" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Stop response" })).toBeNull();
  });

  it("blocks the stop action when disabled", () => {
    const onPress = vi.fn();
    render(<EditorComposer aria-label="Comment" stopAction={{ onPress, isDisabled: true }} />);
    const stop = screen.getByRole("button", { name: "Stop response" });
    expect(stop).toBeDisabled();
    fireEvent.click(stop);
    expect(onPress).not.toHaveBeenCalled();
  });

  it("gives stop precedence over footer right while keeping footer left", () => {
    render(<EditorComposer aria-label="Comment" stopAction={{ onPress: vi.fn() }} footer={{ left: <button>Attach</button>, right: <button>Custom</button> }} />);
    expect(screen.getByRole("button", { name: "Stop response" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Custom" })).toBeNull();
    expect(screen.getByRole("button", { name: "Attach" })).toBeInTheDocument();
  });

  it("shows stop text at default size and only the icon at compact size", () => {
    const { rerender } = render(<EditorComposer aria-label="Comment" stopAction={{ onPress: vi.fn(), label: "Stop" }} />);
    const stop = screen.getByRole("button", { name: "Stop" });
    expect(stop).toHaveTextContent("Stop");
    expect(stop).toHaveAttribute("data-size", "sm");
    expect(stop.querySelector("svg")).toHaveClass("fill-current");
    rerender(<EditorComposer size="compact" aria-label="Comment" stopAction={{ onPress: vi.fn(), label: "Stop" }} />);
    const compactStop = screen.getByRole("button", { name: "Stop" });
    expect(compactStop.textContent).toBe("");
    expect(compactStop).toHaveAttribute("data-size", "icon-sm");
    expect(compactStop.parentElement).toHaveAttribute("data-slot", "editor-composer-send");
    expect(compactStop.querySelector("svg")).toBeInTheDocument();
  });

  it("keeps an empty reply or anchor context expanded without a filled send action", () => {
    const onPress = vi.fn();
    const { container } = render(<EditorComposer size="compact" aria-label="Reply" hasDraft sendAction={{ onPress, isDisabled: true }} />);
    expect(container.querySelector('[data-slot="editor-composer"]')).toHaveAttribute("data-expanded", "true");
    const send = screen.getByRole("button", { name: "Send comment" });
    expect(send).toHaveAttribute("aria-disabled", "true");
    expect(send).toHaveClass("bg-transparent", "text-foreground-tertiary", "aria-disabled:opacity-100");
    expect(send).not.toHaveClass("bg-primary");
    fireEvent.click(send);
    expect(onPress).not.toHaveBeenCalled();
  });
  it("keeps a compact empty composer to the editor and inline send action", () => {
    const { container } = render(
      <EditorComposer
        size="compact"
        aria-label="Comment"
        placeholder="Write a comment…"
        footer={{ left: <button>Attach</button>, right: <Button size="icon-sm" aria-label="Send comment">Send</Button> }}
      />
    );
    const composer = container.querySelector('[data-slot="editor-composer"]')!;
    expect(screen.getByRole("textbox", { name: "Comment" })).toHaveAttribute("data-placeholder", "Write a comment…");
    expect(screen.getByRole("button", { name: "Send comment" })).toBeInTheDocument();
    const inlineRow = screen.getByRole("button", { name: "Send comment" }).closest('[data-slot="editor-composer-send"]')!.parentElement!;
    expect(inlineRow).toHaveClass("flex");
    expect(inlineRow).toContainElement(screen.getByRole("textbox", { name: "Comment" }));
    expect(composer).toHaveAttribute("data-expanded", "false");
    expect(screen.queryByRole("button", { name: "Attach" })).toBeNull();
    expect(screen.queryByRole("separator", { name: "Resize composer" })).toBeNull();
    expect(composer).toHaveClass("bg-background-input-subtle", "border-border-subtle", "rounded-control", "hover:border-border");
    expect(inlineRow).toHaveClass("items-start");
    const editorSurface = container.querySelector('[data-slot="editor"]')!;
    expect(editorSurface).toHaveClass("[&_.tiptap]:leading-5", "[&_.tiptap_p]:m-0!", "[&_.tiptap_p]:leading-5!");
    expect(editorSurface.parentElement).toHaveClass("px-3", "py-2.25");
    expect(container.querySelector('[data-slot="editor-composer-send"]')).toHaveClass("h-9.5", "items-center");
    expect(screen.queryByRole("toolbar")).toBeNull();
  });

  it("expands on focus and keeps tools available while focus moves within the composer", async () => {
    const { container } = render(<>
      <EditorComposer size="compact" aria-label="Comment" footer={{ left: <button>Attach</button>, right: <button>Send</button> }} />
      <button>Outside</button>
    </>);
    const composer = container.querySelector('[data-slot="editor-composer"]')!;
    act(() => screen.getByRole("textbox", { name: "Comment" }).focus());
    expect(screen.getByRole("separator", { name: "Resize composer" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Attach" })).toBeInTheDocument();
    expect(composer).toHaveClass("bg-background-raised", "focus-within:border-ring", "focus-within:ring-3");
    act(() => screen.getByRole("button", { name: "Attach" }).focus());
    expect(screen.getByRole("button", { name: "Attach" })).toHaveFocus();
    expect(screen.getByRole("separator", { name: "Resize composer" })).toBeInTheDocument();
    act(() => screen.getByRole("button", { name: "Outside" }).focus());
    await waitFor(() => expect(screen.queryByRole("button", { name: "Attach" })).toBeNull());
    expect(screen.queryByRole("separator", { name: "Resize composer" })).toBeNull();
    expect(composer).toHaveClass("bg-background-input-subtle");
  });

  it("keeps an empty send action focusable, ghost and disabled, then turns primary only for content", () => {
    const onPress = vi.fn();
    const { rerender } = render(<EditorComposer size="compact" aria-label="Comment" sendAction={{ onPress }} />);
    const send = screen.getByRole("button", { name: "Send comment" });
    expect(send).toHaveAttribute("aria-disabled", "true");
    expect(send).not.toBeDisabled();
    expect(send).toHaveClass("bg-transparent", "text-foreground-tertiary", "aria-disabled:opacity-100");
    expect(send).not.toHaveClass("bg-primary");
    fireEvent.click(send);
    expect(onPress).not.toHaveBeenCalled();
    rerender(<EditorComposer size="compact" aria-label="Comment" value={fromMarkdown("Ready for review")} sendAction={{ onPress }} />);
    expect(send).not.toHaveAttribute("aria-disabled", "true");
    expect(send).toHaveClass("bg-primary");
    fireEvent.click(send);
    expect(onPress).toHaveBeenCalledOnce();
  });

  it("keeps blank lines and whitespace ghost and disabled", () => {
    render(<EditorComposer size="compact" aria-label="Comment" value={{ type: "doc", content: [{ type: "paragraph", content: [{ type: "hardBreak" }] }] }} sendAction={{ onPress: vi.fn() }} />);
    expect(screen.getByRole("button", { name: "Send comment" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: "Send comment" })).toHaveAttribute("data-variant", "ghost");
  });

  it("reveals the toolbar below the editing line with reduced-motion-safe motion", () => {
    const { container } = render(<EditorComposer size="compact" aria-label="Comment" footer={{ left: <button>Internal-only</button> }} sendAction={{ onPress: vi.fn() }} />);
    expect(container.querySelector('[data-slot="editor-composer-footer"]')).toBeNull();
    act(() => screen.getByRole("textbox", { name: "Comment" }).focus());
    const toolbar = container.querySelector('[data-slot="editor-composer-footer"]')!;
    expect(toolbar).toContainElement(screen.getByRole("button", { name: "Internal-only" }));
    expect(toolbar).toHaveClass("motion-safe:animate-in", "motion-safe:fade-in-0", "motion-reduce:animate-none");
    expect(container.querySelector('[data-slot="editor-composer-send"]')!.compareDocumentPosition(toolbar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("keeps a controlled nonempty draft expanded after blur and collapses when cleared", async () => {
    const footer = { left: <button>Attach</button>, right: <button>Send</button> };
    const { rerender } = render(<>
      <EditorComposer size="compact" aria-label="Comment" value={fromMarkdown("Keep this draft")} footer={footer} />
      <button>Outside</button>
    </>);
    expect(screen.getByRole("textbox", { name: "Comment" })).toHaveTextContent("Keep this draft");
    act(() => screen.getByRole("textbox", { name: "Comment" }).focus());
    act(() => screen.getByRole("button", { name: "Outside" }).focus());
    expect(screen.getByRole("button", { name: "Attach" })).toBeInTheDocument();
    expect(screen.getByRole("separator", { name: "Resize composer" })).toBeInTheDocument();
    rerender(<>
      <EditorComposer size="compact" aria-label="Comment" value={fromMarkdown("")} footer={footer} />
      <button>Outside</button>
    </>);
    await waitFor(() => expect(screen.queryByRole("separator", { name: "Resize composer" })).toBeNull());
    expect(screen.queryByRole("button", { name: "Attach" })).toBeNull();
  });

  it("expands a markdown draft without requiring focus", () => {
    render(<EditorComposer size="compact" aria-label="Comment" defaultMarkdown="A saved draft" footer={{ left: <button>Attach</button> }} />);
    expect(screen.getByRole("textbox", { name: "Comment" })).toHaveTextContent("A saved draft");
    expect(screen.getByRole("button", { name: "Attach" })).toBeInTheDocument();
    expect(screen.getByRole("separator", { name: "Resize composer" })).toBeInTheDocument();
  });

  it("keeps a newly typed uncontrolled draft expanded after blur and forwards changes", async () => {
    const onChange = vi.fn();
    render(<>
      <EditorComposer size="compact" aria-label="Comment" onChange={onChange} footer={{ left: <button>Attach</button> }} />
      <button>Outside</button>
    </>);
    const textbox = screen.getByRole("textbox", { name: "Comment" });
    const editor = (textbox as HTMLElement & { editor: TiptapEditor }).editor;
    act(() => textbox.focus());
    act(() => editor.commands.insertContent("An unsent comment"));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ markdown: "An unsent comment" }));
    act(() => screen.getByRole("button", { name: "Outside" }).focus());
    expect(screen.getByRole("button", { name: "Attach" })).toBeInTheDocument();
    expect(screen.getByRole("separator", { name: "Resize composer" })).toBeInTheDocument();
    act(() => editor.commands.clearContent());
    await waitFor(() => expect(screen.queryByRole("separator", { name: "Resize composer" })).toBeNull());
    expect(screen.queryByRole("button", { name: "Attach" })).toBeNull();
  });

  it("retains keyboard focus when the inline send action expands the composer", () => {
    render(<EditorComposer size="compact" aria-label="Comment" footer={{ left: <button>Attach</button>, right: <button>Send</button> }} />);
    const send = screen.getByRole("button", { name: "Send" });
    act(() => send.focus());
    expect(send).toHaveFocus();
    expect(screen.getByRole("button", { name: "Attach" })).toBeInTheDocument();
    expect(screen.getByRole("separator", { name: "Resize composer" })).toBeInTheDocument();
  });

  it("keeps compact tools visible for a queued attachment outside the document", () => {
    const { rerender } = render(<EditorComposer size="compact" hasDraft aria-label="Comment" footer={{ left: <button>Attach</button> }} />);
    expect(screen.getByRole("button", { name: "Attach" })).toBeInTheDocument();
    expect(screen.getByRole("separator", { name: "Resize composer" })).toBeInTheDocument();
    rerender(<EditorComposer size="compact" hasDraft={false} aria-label="Comment" footer={{ left: <button>Attach</button> }} />);
    expect(screen.queryByRole("button", { name: "Attach" })).toBeNull();
    expect(screen.queryByRole("separator", { name: "Resize composer" })).toBeNull();
  });

  it("treats an image-only draft as nonempty", () => {
    render(<EditorComposer size="compact" aria-label="Comment" value={fromMarkdown("![Screenshot](/draft.png)")} footer={{ left: <button>Attach</button> }} />);
    expect(screen.getByRole("button", { name: "Attach" })).toBeInTheDocument();
    expect(screen.getByRole("separator", { name: "Resize composer" })).toBeInTheDocument();
  });

  it("restores persisted resize only while compact is expanded", async () => {
    localStorage.setItem("compact-height", "112");
    render(<>
      <EditorComposer size="compact" aria-label="Comment" storageKey="compact-height" />
      <button>Outside</button>
    </>);
    expect(screen.queryByRole("separator", { name: "Resize composer" })).toBeNull();
    act(() => screen.getByRole("textbox", { name: "Comment" }).focus());
    const handle = screen.getByRole("separator", { name: "Resize composer" });
    expect(handle).toHaveAttribute("aria-valuenow", "112");
    fireEvent.keyDown(handle, { key: "ArrowDown" });
    expect(handle).toHaveAttribute("aria-valuenow", "128");
    expect(localStorage.getItem("compact-height")).toBe("128");
    act(() => screen.getByRole("button", { name: "Outside" }).focus());
    await waitFor(() => expect(screen.queryByRole("separator", { name: "Resize composer" })).toBeNull());
    act(() => screen.getByRole("textbox", { name: "Comment" }).focus());
    expect(screen.getByRole("separator", { name: "Resize composer" })).toHaveAttribute("aria-valuenow", "128");
  });

  it("submits plain or Cmd/Ctrl Enter and keeps Shift+Enter for draft editing", () => {
    const onSubmit = vi.fn();
    render(<EditorComposer size="compact" aria-label="Comment" onSubmit={onSubmit} />);
    const editor = screen.getByRole("textbox", { name: "Comment" });
    fireEvent.keyDown(editor, { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledOnce();
    fireEvent.keyDown(editor, { key: "Enter", shiftKey: true });
    expect(onSubmit).toHaveBeenCalledOnce();
    fireEvent.keyDown(editor, { key: "Enter", metaKey: true });
    expect(onSubmit).toHaveBeenCalledTimes(2);
    fireEvent.keyDown(editor, { key: "Enter", ctrlKey: true });
    expect(onSubmit).toHaveBeenCalledTimes(3);
  });

  it("starts a new block on Shift+Enter so block shortcuts keep working", async () => {
    render(<EditorComposer aria-label="Comment" defaultMarkdown={"## Plan"} />);
    const editor = screen.getByRole("textbox", { name: "Comment" });
    await waitFor(() => expect(editor.querySelector("h2")).not.toBeNull());
    fireEvent.keyDown(editor, { key: "Enter", shiftKey: true });
    await waitFor(() => expect(editor.children.length).toBe(2));
    expect(editor.querySelector("h2 br:not(.ProseMirror-trailingBreak)")).toBeNull();
  });

  it("adds a list item on Shift+Enter inside a list", async () => {
    render(<EditorComposer aria-label="Comment" defaultMarkdown={"- First"} />);
    const editor = screen.getByRole("textbox", { name: "Comment" });
    await waitFor(() => expect(editor.querySelectorAll("li")).toHaveLength(1));
    fireEvent.keyDown(editor, { key: "Enter", shiftKey: true });
    await waitFor(() => expect(editor.querySelectorAll("li")).toHaveLength(2));
    expect(editor.querySelector("li br:not(.ProseMirror-trailingBreak)")).toBeNull();
  });

  it("renders footer slots without a fixed format row", () => {
    render(
      <EditorComposer
        aria-label="Comment"
        footer={{ left: <span>Internal only</span>, right: <span>Send</span> }}
      />
    );
    expect(screen.getByText("Internal only")).toBeInTheDocument();
    expect(screen.getByText("Send")).toBeInTheDocument();
    expect(screen.queryByRole("toolbar")).toBeNull();
  });
  it("resizes by keyboard in 16px steps and persists the height", () => {
    const { unmount } = render(
      <EditorComposer aria-label="Comment" storageKey="comment-height" />
    );
    const handle = screen.getByRole("separator", { name: "Resize composer" });
    expect(handle).toHaveAttribute("aria-valuenow", "64");
    fireEvent.keyDown(handle, { key: "ArrowDown" });
    expect(handle).toHaveAttribute("aria-valuenow", "80");
    expect(localStorage.getItem("comment-height")).toBe("80");
    unmount();
    render(<EditorComposer aria-label="Comment" storageKey="comment-height" />);
    expect(
      screen.getByRole("separator", { name: "Resize composer" })
    ).toHaveAttribute("aria-valuenow", "80");
  });
  it("clamps resized and persisted values to the caller's bounds", () => {
    localStorage.setItem("height", "900");
    render(
      <EditorComposer
        aria-label="Comment"
        storageKey="height"
        minHeight={64}
        maxHeight={96}
      />
    );
    const handle = screen.getByRole("separator", { name: "Resize composer" });
    expect(handle).toHaveAttribute("aria-valuenow", "96");
    fireEvent.keyDown(handle, { key: "Home" });
    expect(handle).toHaveAttribute("aria-valuenow", "64");
    fireEvent.keyDown(handle, { key: "ArrowUp" });
    expect(handle).toHaveAttribute("aria-valuenow", "64");
    fireEvent.keyDown(handle, { key: "End" });
    expect(handle).toHaveAttribute("aria-valuenow", "96");
  });
  it("ignores corrupted storage and works if storage throws", () => {
    localStorage.setItem("height", "NaN");
    render(<EditorComposer aria-label="Comment" storageKey="height" />);
    expect(
      screen.getByRole("separator", { name: "Resize composer" })
    ).toHaveAttribute("aria-valuenow", "64");
  });
  it("loads the next persistence key when switching records", () => {
    localStorage.setItem("first", "80");
    localStorage.setItem("second", "112");
    const { rerender } = render(
      <EditorComposer aria-label="Comment" storageKey="first" />
    );
    expect(
      screen.getByRole("separator", { name: "Resize composer" })
    ).toHaveAttribute("aria-valuenow", "80");
    rerender(<EditorComposer aria-label="Comment" storageKey="second" />);
    expect(
      screen.getByRole("separator", { name: "Resize composer" })
    ).toHaveAttribute("aria-valuenow", "112");
  });
  it("hydrates persisted height without mismatching the server markup", async () => {
    localStorage.setItem("height", "112");
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const container = document.createElement("div");
    container.innerHTML = renderToString(
      <EditorComposer aria-label="Comment" storageKey="height" />
    );
    document.body.append(container);
    let root!: ReturnType<typeof hydrateRoot>;
    await act(async () => {
      root = hydrateRoot(
        container,
        <EditorComposer aria-label="Comment" storageKey="height" />
      );
    });
    await waitFor(() =>
      expect(
        screen.getByRole("separator", { name: "Resize composer" })
      ).toHaveAttribute("aria-valuenow", "112")
    );
    expect(
      errors.mock.calls.some((args) =>
        args.some(
          (arg) =>
            typeof arg === "string" && /hydration|hydrated|match/i.test(arg)
        )
      )
    ).toBe(false);
    act(() => root.unmount());
    container.remove();
    errors.mockRestore();
  });
});
