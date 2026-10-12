// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { Editor as TiptapEditor } from "@tiptap/core";
import { Editor } from "./editor";
import { EditorReadOnly } from "./read-only";
import { EditorProvider } from "./reference-provider";
import { fromMarkdown } from "./codec/from-markdown";
import { toMarkdown } from "./codec/to-markdown";
import type { RichDoc } from "./codec/schema";

const path = "attachments/org/asset/shot.png";
const signed = "https://storage.test/shot.png?token=temporary";
const value = () => fromMarkdown(`![Shot](${path})`);
afterEach(() => { cleanup(); vi.useRealTimers(); });
beforeAll(() => {
  URL.createObjectURL ??= () => "blob:preview";
  URL.revokeObjectURL ??= () => {};
});

describe("Editor media resolution", () => {
  it("shows a neutral placeholder until a private image resolves without changing JSON or Markdown", async () => {
    let finish!: (src: string | null) => void;
    const resolve = vi.fn(() => new Promise<string | null>((r) => { finish = r; }));
    const doc = value();
    render(<EditorReadOnly value={doc} resolveMediaSrc={resolve} />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading image");
    expect(screen.queryByRole("img")).toBeNull();
    expect(resolve).toHaveBeenCalledWith(path, { kind: "image", signal: expect.any(AbortSignal) });
    await act(async () => finish(signed));
    expect(screen.getByRole("img", { name: "Shot" })).toHaveAttribute("src", signed);
    expect(JSON.stringify(doc)).not.toContain("token=");
    expect(toMarkdown(doc)).toBe(`![Shot](${path})`);
  });

  it("shares the provider's cache across readers and retries a failed display only once", async () => {
    const resolve = vi.fn().mockResolvedValueOnce(signed).mockResolvedValueOnce(`${signed}-renewed`);
    render(<EditorProvider sources={[]} resolveMediaSrc={resolve}><EditorReadOnly value={value()} /><EditorReadOnly value={value()} /></EditorProvider>);
    await waitFor(() => expect(screen.getAllByRole("img")).toHaveLength(2));
    expect(resolve).toHaveBeenCalledOnce();
    fireEvent.error(screen.getAllByRole("img")[0]!);
    await waitFor(() => expect(screen.getAllByRole("img")[0]).toHaveAttribute("src", `${signed}-renewed`));
    expect(resolve).toHaveBeenCalledTimes(2);
    fireEvent.error(screen.getAllByRole("img")[0]!);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getAllByRole("status")[0]).toHaveTextContent("Image unavailable");
    expect(resolve).toHaveBeenCalledTimes(2);
  });

  it.each([null, "javascript:alert(1)", "data:image/png;base64,secret"])("hides unavailable or unsafe resolved URLs (%s)", async (result) => {
    render(<EditorReadOnly value={value()} resolveMediaSrc={() => result} />);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Image unavailable"));
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("aborts an in-flight resolver when the final reader unmounts", () => {
    let signal!: AbortSignal;
    const view = render(<EditorReadOnly value={value()} resolveMediaSrc={(_src, ctx) => { signal = ctx.signal; return new Promise(() => {}); }} />);
    expect(signal.aborted).toBe(false);
    view.unmount();
    expect(signal.aborted).toBe(true);
  });

  it("resolves editable nodes without emitting a document change", async () => {
    const changes = vi.fn();
    const resolve = vi.fn().mockResolvedValue(signed);
    render(<Editor aria-label="Doc" value={value()} resolveMediaSrc={resolve} onChange={changes} />);
    await waitFor(() => expect(screen.getByRole("img", { name: "Shot" })).toHaveAttribute("src", signed));
    expect(resolve).toHaveBeenCalledOnce();
    expect(changes).not.toHaveBeenCalled();
    const editor = (screen.getByRole("textbox", { name: "Doc" }) as HTMLElement & { editor: TiptapEditor }).editor;
    expect(toMarkdown(editor.getJSON() as RichDoc)).toBe(`![Shot](${path})`);
  });

  it("keeps the document and editor selection when its display resolver changes", async () => {
    const first = vi.fn().mockResolvedValue(signed);
    const second = vi.fn().mockResolvedValue(`${signed}-second`);
    const view = render(<Editor aria-label="Doc" value={value()} resolveMediaSrc={first} />);
    await screen.findByRole("img");
    const editor = (screen.getByRole("textbox", { name: "Doc" }) as HTMLElement & { editor: TiptapEditor }).editor;
    act(() => editor.commands.setNodeSelection(1));
    const selection = editor.state.selection.toJSON();
    view.rerender(<Editor aria-label="Doc" value={value()} resolveMediaSrc={second} />);
    await waitFor(() => expect(screen.getByRole("img")).toHaveAttribute("src", `${signed}-second`));
    expect((screen.getByRole("textbox", { name: "Doc" }) as HTMLElement & { editor: TiptapEditor }).editor).toBe(editor);
    expect(editor.state.selection.toJSON()).toEqual(selection);
  });

  it("turns a rejected resolver into an unavailable placeholder", async () => {
    render(<EditorReadOnly value={value()} resolveMediaSrc={async () => { throw new Error("denied"); }} />);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Image unavailable"));
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("lets a read-only surface override its provider's resolver", async () => {
    const inherited = vi.fn().mockResolvedValue(signed);
    const override = vi.fn().mockResolvedValue(`${signed}-override`);
    render(<EditorProvider resolveMediaSrc={inherited}><EditorReadOnly value={value()} resolveMediaSrc={override} /></EditorProvider>);
    await waitFor(() => expect(screen.getByRole("img")).toHaveAttribute("src", `${signed}-override`));
    expect(inherited).not.toHaveBeenCalled();
  });

  it("refuses an uploader that returns a signed canonical source", async () => {
    const changes = vi.fn();
    render(<Editor aria-label="Doc" onChange={changes} onUploadImage={async () => ({ src: signed })} />);
    fireEvent.change(screen.getByLabelText("Upload image", { exact: true }), { target: { files: [new File(["image"], "shot.png", { type: "image/png" })] } });
    await screen.findByRole("alert");
    expect(JSON.stringify(changes.mock.calls)).not.toContain("token=");
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("refreshes an expired signature for visible media", async () => {
    vi.useFakeTimers();
    const token = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 120 }));
    const resolve = vi.fn().mockResolvedValueOnce(`https://storage.test/shot.png?token=e30.${token}.sig`).mockResolvedValueOnce(signed);
    render(<EditorReadOnly value={value()} resolveMediaSrc={resolve} />);
    await act(async () => {});
    await act(async () => { await vi.advanceTimersByTimeAsync(120_000); });
    expect(resolve).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("img")).toHaveAttribute("src", signed);
  });

  it("resolves uploaded file videos with video intent and a neutral denied placeholder", async () => {
    const doc: RichDoc = { type: "doc", content: [{ type: "video", attrs: { src: "attachments/org/asset/clip.mp4", title: "Clip", provider: "file" } }] };
    const resolve = vi.fn().mockResolvedValue(null);
    const { container } = render(<EditorReadOnly value={doc} resolveMediaSrc={resolve} />);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Video unavailable"));
    expect(resolve).toHaveBeenCalledWith("attachments/org/asset/clip.mp4", { kind: "video", signal: expect.any(AbortSignal) });
    expect(container.querySelector("video")).toBeNull();
  });

  it("keeps hosted videos behind the display resolver's access decision", async () => {
    const doc: RichDoc = { type: "doc", content: [{ type: "video", attrs: { src: "https://youtu.be/dQw4w9WgXcQ", title: "Private review", provider: "youtube" } }] };
    const { container } = render(<EditorReadOnly value={doc} resolveMediaSrc={() => null} />);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Video unavailable"));
    expect(container.querySelector("iframe")).toBeNull();
  });

  it.each(["image", "video"] as const)("uses upload displaySrc for %s while persisting only the durable source", async (kind) => {
    let finish!: (src: string | null) => void;
    const resolve = vi.fn(() => new Promise<string | null>((r) => { finish = r; }));
    const changes = vi.fn();
    const durable = `attachments/org/asset/file.${kind === "image" ? "png" : "mp4"}`;
    const upload = async () => ({ src: durable, displaySrc: signed, alt: "Uploaded" });
    const { container } = render(<Editor aria-label="Doc" resolveMediaSrc={resolve} onChange={changes} {...(kind === "image" ? { onUploadImage: upload } : { onUploadVideo: upload })} />);
    fireEvent.change(screen.getByLabelText(`Upload ${kind}`, { exact: true }), { target: { files: [new File(["media"], "file", { type: `${kind}/${kind === "image" ? "png" : "mp4"}` })] } });
    await waitFor(() => expect(container.querySelector(kind === "image" ? "[data-slot=editor-image] img" : "video")).toHaveAttribute("src", signed));
    const editor = (screen.getByRole("textbox", { name: "Doc" }) as HTMLElement & { editor: TiptapEditor }).editor;
    expect(JSON.stringify(editor.getJSON())).toContain(durable);
    expect(JSON.stringify(editor.getJSON())).not.toContain("token=");
    expect(JSON.stringify(changes.mock.calls)).not.toContain("token=");
    await act(async () => finish(`${signed}-resolved`));
    expect(container.querySelector(kind === "image" ? "img" : "video")).toHaveAttribute("src", `${signed}-resolved`);
    expect(JSON.stringify(editor.getJSON())).not.toContain("token=");
  });
});
