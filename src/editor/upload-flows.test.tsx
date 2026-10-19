// @vitest-environment jsdom
import { useState } from "react";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { Editor as TiptapEditor } from "@tiptap/core";
import { NodeSelection } from "@tiptap/pm/state";
import { closeHistory } from "@tiptap/pm/history";
import { Editor } from "./editor";
import { toast } from "../components/toast/toast";
import type { RichDoc } from "./codec/schema";
import type { EditorProps } from "./types";

beforeAll(() => {
  const rect = () =>
    ({
      top: 0,
      bottom: 20,
      left: 0,
      right: 100,
      width: 100,
      height: 20,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect);
  Range.prototype.getBoundingClientRect = rect;
  Range.prototype.getClientRects = () => [rect()] as unknown as DOMRectList;
  document.elementFromPoint ??= () => document.body;
  window.scrollBy = () => {};
  URL.createObjectURL ??= () => "blob:test";
  URL.revokeObjectURL ??= () => {};
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
const image = (name = "photo.png") =>
  new File(["image"], name, { type: "image/png" });
const instance = () =>
  (
    screen.getByRole("textbox", { name: "Doc" }) as HTMLElement & {
      editor: TiptapEditor;
    }
  ).editor;
const json = () => instance().getJSON() as RichDoc;
const paste = (files: File[]) =>
  fireEvent.paste(screen.getByRole("textbox", { name: "Doc" }), {
    clipboardData: { files, getData: () => "" },
  });
const drop = (files: File[]) =>
  fireEvent.drop(screen.getByRole("textbox", { name: "Doc" }), {
    dataTransfer: { files },
    clientX: 0,
    clientY: 0,
  });
function previews() {
  const create = vi
    .spyOn(URL, "createObjectURL")
    .mockReturnValue("blob:preview");
  const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  return { create, revoke };
}

describe("Editor image uploads", () => {
  it("keeps preview progress in a controlled editor without emitting transient-only changes", async () => {
    previews();
    const changes = vi.fn();
    let progress!: (value: number) => void;
    let finish!: (result: { src: string }) => void;
    function Controlled() {
      const [value, setValue] = useState<RichDoc>({
        type: "doc",
        content: [{ type: "paragraph", content: [] }],
      });
      return (
        <Editor
          aria-label="Doc"
          value={value}
          onChange={(next) => {
            changes(next);
            setValue(next.json);
          }}
          onUploadImage={(_file, context) => {
            progress = context.onProgress;
            return new Promise((resolve) => {
              finish = resolve;
            });
          }}
        />
      );
    }
    render(<Controlled />);
    paste([image()]);
    await screen.findByRole("progressbar");
    act(() => progress(60));
    await waitFor(() =>
      expect(screen.getByRole("progressbar")).toHaveAttribute(
        "aria-valuenow",
        "60"
      )
    );
    expect(changes).not.toHaveBeenCalled();
    await act(async () => finish({ src: "/ready.png" }));
    await waitFor(() =>
      expect(screen.getByRole("img", { name: "photo.png" })).toHaveAttribute(
        "src",
        "/ready.png"
      )
    );
    expect(changes).toHaveBeenCalledOnce();
  });
  it("refuses unsafe upload results and keeps them retryable", async () => {
    previews();
    const changes = vi.fn();
    render(
      <Editor
        aria-label="Doc"
        onChange={changes}
        onUploadImage={async () => ({ src: "data:image/png;base64,abc" })}
      />
    );
    paste([image()]);
    await screen.findByRole("alert");
    expect(JSON.stringify(changes.mock.calls)).not.toMatch(/data:|blob:/);
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });
  it.each(["blob:preview", "DATA:image/png;base64,abc", "javascript:alert(1)"])(
    "refuses pasted HTML images with %s sources",
    (src) => {
      const changes = vi.fn();
      render(<Editor aria-label="Doc" onChange={changes} />);
      fireEvent.paste(screen.getByRole("textbox", { name: "Doc" }), {
        clipboardData: {
          files: [],
          getData: (type: string) =>
            type === "text/html" ? `<img src="${src}" alt="Unsafe">` : "",
        },
      });
      expect(JSON.stringify(json())).not.toContain(src);
      expect(JSON.stringify(changes.mock.calls)).not.toContain(src);
    }
  );
  it("undoes a completed upload without restoring a revoked placeholder", async () => {
    previews();
    let finish!: (result: { src: string }) => void;
    render(
      <Editor
        aria-label="Doc"
        onUploadImage={() =>
          new Promise((resolve) => {
            finish = resolve;
          })
        }
      />
    );
    paste([image()]);
    await screen.findByRole("progressbar");
    act(() => instance().view.dispatch(closeHistory(instance().state.tr)));
    await act(async () => finish({ src: "/ready.png" }));
    await waitFor(() =>
      expect(screen.getByRole("img", { name: "photo.png" })).toHaveAttribute(
        "src",
        "/ready.png"
      )
    );
    act(() => instance().commands.undo());
    await waitFor(() => expect(screen.queryByRole("img")).toBeNull());
    expect(JSON.stringify(json())).not.toContain("Upload");
  });
  it("shows paste progress and a preview, then swaps to the final image without saving blob URLs", async () => {
    const { revoke } = previews();
    const onChange = vi.fn();
    let finish!: (result: { src: string; alt: string; width: number }) => void;
    let progress!: (value: number) => void;
    const upload: NonNullable<EditorProps["onUploadImage"]> = (_file, ctx) => {
      progress = ctx.onProgress;
      return new Promise((resolve) => {
        finish = resolve;
      });
    };
    render(
      <Editor aria-label="Doc" onChange={onChange} onUploadImage={upload} />
    );
    paste([image()]);
    expect(
      await screen.findByRole("progressbar", { name: "Uploading photo.png" })
    ).toHaveAttribute("aria-valuenow", "0");
    expect(screen.getByRole("img", { name: "photo.png" })).toHaveAttribute(
      "src",
      "blob:preview"
    );
    act(() => progress(45));
    await waitFor(() =>
      expect(screen.getByRole("progressbar")).toHaveAttribute(
        "aria-valuenow",
        "45"
      )
    );
    expect(JSON.stringify(onChange.mock.calls)).not.toContain("blob:");
    await act(async () =>
      finish({ src: "/media/photo.png", alt: "A photo", width: 320 })
    );
    expect(await screen.findByRole("img", { name: "A photo" })).toHaveAttribute(
      "src",
      "/media/photo.png"
    );
    expect(screen.queryByRole("progressbar")).toBeNull();
    expect(revoke).toHaveBeenCalledWith("blob:preview");
    expect(onChange.mock.lastCall?.[0].json.content[0].content[0]).toEqual(
      expect.objectContaining({
        type: "image",
        attrs: expect.objectContaining({ src: "/media/photo.png", width: 320 }),
      })
    );
  });
  it("keeps multiple dropped files in insertion order when uploads resolve out of order", async () => {
    previews();
    const finish: Record<string, (result: { src: string }) => void> = {};
    render(
      <Editor
        aria-label="Doc"
        onUploadImage={(file) =>
          new Promise((resolve) => {
            finish[file.name] = resolve;
          })
        }
      />
    );
    drop([image("first.png"), image("second.png")]);
    await waitFor(() =>
      expect(screen.getAllByRole("progressbar")).toHaveLength(2)
    );
    await act(async () => finish["second.png"]!({ src: "/second.png" }));
    await act(async () => finish["first.png"]!({ src: "/first.png" }));
    expect(
      json().content?.[0]?.content?.map((node) => node.attrs?.src)
    ).toEqual(["/first.png", "/second.png"]);
  });
  it("shows an inline upload error and retries the original file", async () => {
    previews();
    let attempts = 0;
    render(
      <Editor
        aria-label="Doc"
        onUploadImage={async () => {
          attempts++;
          if (attempts === 1) throw new Error("offline");
          return { src: "/retried.png" };
        }}
      />
    );
    paste([image()]);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Image upload failed"
    );
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    await waitFor(() =>
      expect(screen.getByRole("img", { name: "photo.png" })).toHaveAttribute(
        "src",
        "/retried.png"
      )
    );
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("removes a failed placeholder and releases its object URL", async () => {
    const { revoke } = previews();
    render(<Editor aria-label="Doc" onUploadImage={async () => null} />);
    paste([image()]);
    await screen.findByRole("alert");
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    await waitFor(() => expect(screen.queryByRole("img")).toBeNull());
    expect(revoke).toHaveBeenCalledWith("blob:preview");
    expect(json().content?.[0]?.content).toBeUndefined();
  });
  it("consumes pasted and dropped images without an uploader and explains why", () => {
    const warn = vi.spyOn(toast, "error");
    render(<Editor aria-label="Doc" />);
    expect(paste([image()])).toBe(false);
    expect(drop([image()])).toBe(false);
    expect(warn).toHaveBeenCalledWith("Image upload isn't enabled here");
    expect(JSON.stringify(json())).not.toMatch(/data:|blob:/);
  });
  it("rejects non-image files with feedback", () => {
    const warn = vi.spyOn(toast, "error");
    render(
      <Editor
        aria-label="Doc"
        onUploadImage={async () => ({ src: "/photo.png" })}
      />
    );
    drop([new File(["text"], "notes.txt", { type: "text/plain" })]);
    expect(warn).toHaveBeenCalledWith("Choose an image file");
    expect(screen.queryByRole("img")).toBeNull();
  });
  it("uploads all files selected by the /image picker", async () => {
    previews();
    render(
      <Editor
        aria-label="Doc"
        onUploadImage={async (file) => ({ src: `/media/${file.name}` })}
      />
    );
    const picker = screen.getByLabelText("Upload image");
    expect(picker).toHaveAttribute("multiple");
    fireEvent.change(picker, {
      target: { files: [image("a.png"), image("b.png")] },
    });
    await waitFor(() => expect(screen.getAllByRole("img")).toHaveLength(2));
    expect(
      json().content?.[0]?.content?.map((node) => node.attrs?.src)
    ).toEqual(["/media/a.png", "/media/b.png"]);
  });
  it("selects an image, persists keyboard resizing and removes it with Delete", async () => {
    render(
      <Editor
        aria-label="Doc"
        value={{
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [
                {
                  type: "image",
                  attrs: { src: "/photo.png", alt: "Photo", width: 320 },
                },
              ],
            },
          ],
        }}
      />
    );
    fireEvent.click(await screen.findByRole("img", { name: "Photo" }));
    expect(instance().state.selection).toBeInstanceOf(NodeSelection);
    fireEvent.keyDown(screen.getByRole("slider", { name: "Image width" }), {
      key: "ArrowRight",
    });
    expect(json().content?.[0]?.content?.[0]?.attrs?.width).toBe(336);
    expect(instance().state.selection).toBeInstanceOf(NodeSelection);
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Doc" }), {
      key: "Delete",
    });
    await waitFor(() => expect(screen.queryByRole("img")).toBeNull());
  });
  it("edits image alt text and caption through the image popover", async () => {
    render(<Editor aria-label="Doc" defaultMarkdown="![Photo](/photo.png)" />);
    fireEvent.click(await screen.findByRole("button", { name: "Edit image" }));
    fireEvent.change(await screen.findByRole("textbox", { name: "Alt text" }), {
      target: { value: "New alt" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "Caption" }), {
      target: { value: "Launch day" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save image" }));
    expect(
      await screen.findByRole("img", { name: "New alt" })
    ).toBeInTheDocument();
    expect(screen.getByText("Launch day")).toBeInTheDocument();
    expect(json().content?.[0]?.content?.[0]?.attrs).toEqual(
      expect.objectContaining({ alt: "New alt", caption: "Launch day" })
    );
  });
  it("releases pending previews on unmount and ignores late upload completion", async () => {
    const { revoke } = previews();
    let finish!: (result: { src: string }) => void;
    const { unmount } = render(
      <Editor
        aria-label="Doc"
        onUploadImage={() =>
          new Promise((resolve) => {
            finish = resolve;
          })
        }
      />
    );
    paste([image()]);
    await screen.findByRole("progressbar");
    unmount();
    await waitFor(() => expect(revoke).toHaveBeenCalledWith("blob:preview"));
    await act(async () => finish({ src: "/late.png" }));
    expect(screen.queryByRole("img")).toBeNull();
  });
});
