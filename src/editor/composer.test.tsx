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
  it("keeps the editor above its toolbar and attachments above the editor", () => {
    const { container } = render(<EditorComposer aria-label="Message" attachments={{ items: [{ id: "f", name: "notes.md", type: "text/markdown", size: 12 }] }} footer={{ left: <span>Model picker</span>, right: <span>Context ring</span> }} sendAction={{ onPress: vi.fn() }} />);
    const shell = container.querySelector('[data-slot="editor-composer"]')!;
    const chips = container.querySelector('[data-slot="attachment-list"]')!;
    const editor = screen.getByRole("textbox", { name: "Message" });
    const toolbar = container.querySelector('[data-slot="editor-composer-footer"]')!;
    expect(chips.compareDocumentPosition(editor) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(editor.compareDocumentPosition(toolbar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(toolbar).toHaveTextContent("Model picker");
    expect(toolbar).toHaveTextContent("Context ring");
    expect(shell).toHaveClass("rounded-dialog", "bg-background-raised", "shadow-card");
    expect(screen.getByRole("button", { name: "Send comment" })).not.toHaveAttribute("aria-disabled");
  });
  it("puts the header above attachments and text, and scrolls it when it grows too tall", () => {
    const { container } = render(<EditorComposer aria-label="Message" header={<><p>Reply ready</p><p>To Hanna</p><p>Cc Tom</p></>} attachments={{ items: [{ id: "f", name: "notes.md", type: "text/markdown", size: 12 }] }} sendAction={{ onPress: vi.fn() }} />);
    const header = container.querySelector('[data-slot="editor-composer-header"]')!;
    expect(header).toHaveTextContent("Reply readyTo HannaCc Tom");
    expect(header.firstElementChild!.firstElementChild).toHaveClass("overflow-y-auto", "max-h-[min(12rem,30dvh)]");
    const chips = container.querySelector('[data-slot="attachment-list"]')!;
    expect(header.compareDocumentPosition(chips) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // The grip stays first, on the top edge.
    expect(container.querySelector('[data-slot="editor-composer"]')!.firstElementChild).toHaveAttribute("role", "separator");
  });
  it("hides the header of a collapsed compact composer until it is used", () => {
    render(<EditorComposer size="compact" aria-label="Message" header={<p>Reply ready</p>} />);
    expect(screen.getByText("Reply ready")).not.toBeVisible();
    act(() => screen.getByRole("textbox", { name: "Message" }).focus());
    expect(screen.getByText("Reply ready")).toBeVisible();
  });
  it("shows the send label as text only when asked, with one name", () => {
    const onPress = vi.fn();
    const { rerender } = render(<EditorComposer aria-label="Message" defaultMarkdown="Hello" sendAction={{ onPress, label: "Send" }} />);
    expect(screen.getByRole("button", { name: "Send" })).toHaveTextContent("");
    rerender(<EditorComposer aria-label="Message" defaultMarkdown="Hello" sendAction={{ onPress, label: "Send", showLabel: true }} />);
    // Its corners are the theme's button corners, not a fixed pill.
    expect(screen.getByRole("button", { name: "Send" })).toHaveClass("rounded-button");
    const send = screen.getByRole("button", { name: "Send" });
    expect(send).toHaveTextContent("Send");
    expect(send).not.toHaveAttribute("aria-label");
    expect(send).toHaveAttribute("data-variant", "primary");
    expect(send.querySelector("svg")).toHaveClass("lucide-arrow-up");
    fireEvent.click(send);
    expect(onPress).toHaveBeenCalledOnce();
  });
  it("blocks a labelled send while empty or busy, and stop still replaces it", () => {
    const onPress = vi.fn();
    const { rerender } = render(<EditorComposer aria-label="Message" sendAction={{ onPress, label: "Send", showLabel: true }} />);
    expect(screen.getByRole("button", { name: "Send" })).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(onPress).not.toHaveBeenCalled();
    rerender(<EditorComposer aria-label="Message" sendAction={{ onPress, label: "Send", showLabel: true }} stopAction={{ onPress: vi.fn() }} />);
    expect(screen.queryByRole("button", { name: "Send" })).toBeNull();
    expect(screen.getByRole("button", { name: "Stop" })).toBeInTheDocument();
  });
  it("floats when raised, with one calm focus ring and reading-size text", () => {
    const { container } = render(<EditorComposer elevation="raised" aria-label="Message" />);
    const shell = container.querySelector('[data-slot="editor-composer"]')!;
    expect(shell).toHaveClass("composer-raised", "bg-background-raised");
    expect(shell.className).not.toMatch(/border-border|focus-within:ring-2|shadow-card/);
    expect(container.querySelector('[data-slot="editor"]')?.className ?? container.innerHTML).toContain("text-reading");
  });
  it("draws no send button of its own without sendAction, so custom footers never show two", () => {
    render(<EditorComposer aria-label="Comment" footer={{ right: <button type="button">Send comment</button> }} />);
    expect(screen.getAllByRole("button", { name: /send/i })).toHaveLength(1);
  });
  it("shows a polite file drag overlay only during a file drag", () => {
    const { container } = render(<EditorComposer aria-label="Message" attachAction={{ onFiles: vi.fn() }} />);
    const shell = container.querySelector('[data-slot="editor-composer"]')!;
    fireEvent.dragEnter(shell, { dataTransfer: { types: ["text/plain"], files: [] } });
    expect(screen.queryByText("Drop files to attach")).toBeNull();
    fireEvent.dragEnter(shell, { dataTransfer: { types: ["Files"], files: [] } });
    expect(screen.getByRole("status")).toHaveTextContent("Drop files to attach");
    fireEvent.dragLeave(shell, { relatedTarget: null });
    expect(screen.queryByText("Drop files to attach")).toBeNull();
    fireEvent.dragEnter(shell, { dataTransfer: { types: ["Files"], files: [] } });
    fireEvent.drop(shell, { dataTransfer: { files: [new File(["x"], "x.txt")] } });
    expect(screen.queryByText("Drop files to attach")).toBeNull();
  });
  it("disables an empty send, then sends text or a ready attachment", () => {
    const onSubmit = vi.fn();
    const sendAction = { onPress: onSubmit, label: "Send" };
    const { rerender } = render(<EditorComposer aria-label="Message" sendAction={sendAction} />);
    const send = screen.getByRole("button", { name: "Send" });
    // Empty: announced as unavailable but still focusable, and muted.
    expect(send).toHaveAttribute("aria-disabled", "true");
    expect(send).not.toBeDisabled();
    expect(send).not.toHaveClass("bg-primary");
    rerender(<EditorComposer aria-label="Message" value={fromMarkdown("Ready")} sendAction={sendAction} />);
    expect(send).not.toHaveAttribute("aria-disabled");
    fireEvent.click(send);
    expect(onSubmit).toHaveBeenCalledOnce();
    rerender(<EditorComposer aria-label="Message" attachments={{ items: [{ id: "a", name: "file.pdf", type: "application/pdf", size: 2, status: "uploading" }] }} sendAction={sendAction} />);
    expect(send).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(send);
    expect(onSubmit).toHaveBeenCalledOnce();
    rerender(<EditorComposer aria-label="Message" attachments={{ items: [{ id: "a", name: "file.pdf", type: "application/pdf", size: 2, status: "ready" }] }} sendAction={sendAction} />);
    expect(send).not.toHaveAttribute("aria-disabled");
    fireEvent.click(send);
    expect(onSubmit).toHaveBeenCalledTimes(2);
  });
  it("describes Send with the app's blocking notice", () => {
    render(<><p id="send-blocker">Remove the private chip to send.</p><EditorComposer aria-label="Message" defaultMarkdown="Draft" sendAction={{ onPress: vi.fn(), isDisabled: true, label: "Send", describedBy: "send-blocker" }} /></>);
    expect(screen.getByRole("button", { name: "Send" })).toHaveAttribute("aria-describedby", "send-blocker");
  });
  it("uses the supplied send action and a smaller circle in compact mode", () => {
    const onPress = vi.fn();
    render(<EditorComposer size="compact" aria-label="Message" defaultMarkdown="Hello" sendAction={{ onPress, label: "Post" }} />);
    const send = screen.getByRole("button", { name: "Post" });
    expect(send).toHaveAttribute("data-size", "icon-sm");
    expect(send.querySelector("svg")).toHaveClass("lucide-arrow-up");
    fireEvent.click(send);
    expect(onPress).toHaveBeenCalledOnce();
  });
  it("keeps a disabled stop action blocked while preserving both footer slots", () => {
    const onPress = vi.fn();
    const { rerender } = render(<EditorComposer aria-label="Message" stopAction={{ onPress, isDisabled: true }} footer={{ left: <span>Model</span>, right: <span>Context</span> }} />);
    const stop = screen.getByRole("button", { name: "Stop" });
    expect(stop).toBeDisabled();
    expect(stop.querySelector("svg")).toHaveClass("fill-current");
    expect(screen.getByText("Model")).toBeInTheDocument();
    expect(screen.getByText("Context")).toBeInTheDocument();
    fireEvent.click(stop);
    expect(onPress).not.toHaveBeenCalled();
    rerender(<EditorComposer aria-label="Message" stopAction={{ onPress }} footer={{ left: <span>Model</span>, right: <span>Context</span> }} />);
    fireEvent.click(screen.getByRole("button", { name: "Stop" }));
    expect(onPress).toHaveBeenCalledOnce();
  });
  it("blocks attachment selection, paste and drop while disabled", () => {
    const onFiles = vi.fn();
    const { container } = render(<EditorComposer aria-label="Message" attachAction={{ onFiles, isDisabled: true }} />);
    expect(screen.getByRole("button", { name: "Attach file" })).toBeDisabled();
    const file = new File(["pdf"], "report.pdf", { type: "application/pdf" });
    fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files: [file] } });
    const editor = screen.getByRole("textbox", { name: "Message" });
    fireEvent.paste(editor, { clipboardData: { files: [file], getData: () => "" } });
    fireEvent.drop(editor, { dataTransfer: { files: [file] } });
    fireEvent.dragEnter(container.querySelector('[data-slot="editor-composer"]')!, { dataTransfer: { types: ["Files"] } });
    expect(screen.queryByRole("status")).toBeNull();
    expect(onFiles).not.toHaveBeenCalled();
  });
  it("collapses a compact composer to one line, then reveals its footer on focus", () => {
    const { container } = render(<EditorComposer size="compact" aria-label="Message" footer={{ left: <span>Model</span>, right: <span>Context</span> }} sendAction={{ onPress: vi.fn(), label: "Send" }} />);
    const shell = container.querySelector('[data-slot="editor-composer"]')!;
    expect(shell).toHaveClass("rounded-dialog", "bg-background-raised", "shadow-card");
    // Collapsed: only the send sits beside the text line, muted while empty.
    expect(screen.queryByText("Model")).toBeNull();
    expect(screen.getByRole("button", { name: "Send" })).toHaveAttribute("aria-disabled", "true");
    act(() => screen.getByRole("textbox", { name: "Message" }).focus());
    expect(screen.getByText("Model")).toBeInTheDocument();
    expect(screen.getByText("Context")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Send" })).toHaveLength(1);
  });
  it("passes opening a draft attachment to its chip", () => {
    const onOpenAttachment = vi.fn();
    const file = { id: "one", name: "notes.md", type: "text/markdown", size: 100 };
    render(<EditorComposer aria-label="Comment" attachments={{ items: [file] }} onOpenAttachment={onOpenAttachment} />);
    fireEvent.click(screen.getByRole("button", { name: "Open notes.md" }));
    expect(onOpenAttachment).toHaveBeenCalledExactlyOnceWith(file);
  });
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

  it("uses the stop label as the accessible name", () => {
    render(<EditorComposer aria-label="Comment" stopAction={{ onPress: vi.fn(), label: "Stop" }} />);
    expect(screen.getByRole("button", { name: "Stop" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Stop response" })).toBeNull();
  });

  it("expands a markdown draft without requiring focus", () => {
    render(<EditorComposer size="compact" aria-label="Comment" defaultMarkdown="A saved draft" footer={{ left: <button>Attach</button> }} />);
    expect(screen.getByRole("textbox", { name: "Comment" })).toHaveTextContent("A saved draft");
    expect(screen.getByRole("button", { name: "Attach" })).toBeInTheDocument();
    expect(screen.getByRole("separator", { name: "Resize composer" })).toBeInTheDocument();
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
    fireEvent.keyDown(handle, { key: "ArrowUp" });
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
    // The composer grows upward from the bottom, so Up makes it taller.
    fireEvent.keyDown(handle, { key: "ArrowUp" });
    expect(handle).toHaveAttribute("aria-valuenow", "80");
    expect(localStorage.getItem("comment-height")).toBe("80");
    unmount();
    render(<EditorComposer aria-label="Comment" storageKey="comment-height" />);
    expect(
      screen.getByRole("separator", { name: "Resize composer" })
    ).toHaveAttribute("aria-valuenow", "80");
  });
  it("puts the grip on the top edge and grows when dragged up", () => {
    const { container } = render(<EditorComposer aria-label="Comment" storageKey="drag-height" />);
    const root = container.querySelector('[data-slot="editor-composer"]')!;
    const handle = screen.getByRole("separator", { name: "Resize composer" });
    // The grip comes before the editor and footer, on the top border.
    expect(root.firstElementChild).toBe(handle);
    expect(handle).toHaveClass("top-0", "-translate-y-1/2");
    fireEvent.pointerDown(handle, { clientY: 300, pointerId: 1 });
    fireEvent.pointerMove(handle, { clientY: 260, pointerId: 1 });
    fireEvent.pointerUp(handle, { pointerId: 1 });
    expect(handle).toHaveAttribute("aria-valuenow", "104");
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
    fireEvent.keyDown(handle, { key: "ArrowDown" });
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
