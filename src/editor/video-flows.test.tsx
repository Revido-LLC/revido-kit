// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import type { Editor as TiptapEditor } from "@tiptap/core";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { Editor } from "./editor";
import { EditorReadOnly } from "./read-only";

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
afterEach(cleanup);
const instance = () =>
  (
    screen.getByRole("textbox", { name: "Doc" }) as HTMLElement & {
      editor: TiptapEditor;
    }
  ).editor;
const pasteUrl = (url: string) =>
  fireEvent.paste(screen.getByRole("textbox", { name: "Doc" }), {
    clipboardData: {
      files: [],
      getData: (type: string) => (type === "text/plain" ? url : ""),
    },
  });

describe("Editor videos", () => {
  it.each([
    [
      "https://youtu.be/dQw4w9WgXcQ",
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    ],
    ["https://vimeo.com/123456", "https://player.vimeo.com/video/123456?dnt=1"],
    [
      "https://www.loom.com/share/1234567890abcdef1234567890abcdef",
      "https://www.loom.com/embed/1234567890abcdef1234567890abcdef",
    ],
  ])("embeds a %s pasted on an empty line", async (url, src) => {
    const { container } = render(<Editor aria-label="Doc" />);
    pasteUrl(url);
    await waitFor(() =>
      expect(container.querySelector("iframe")).toHaveAttribute("src", src)
    );
    const frame = container.querySelector("iframe")!;
    expect(frame).toHaveAttribute("title", url);
    expect(frame).toHaveAttribute("loading", "lazy");
    expect(frame).toHaveAttribute("sandbox");
    expect(frame).toHaveClass("aspect-video");
    expect(instance().getJSON().content?.[0]?.type).toBe("video");
  });
  it("keeps inline and unknown video URLs as links", async () => {
    const { container } = render(
      <Editor aria-label="Doc" defaultMarkdown="Watch " />
    );
    act(() => instance().commands.setTextSelection(7));
    pasteUrl("https://youtu.be/dQw4w9WgXcQ");
    expect(container.querySelector("iframe")).toBeNull();
    expect(container.querySelector("a")).toHaveAttribute(
      "href",
      "https://youtu.be/dQw4w9WgXcQ"
    );
    act(() => instance().commands.setContent("<p></p>"));
    pasteUrl("https://example.com/video/1");
    expect(container.querySelector("iframe")).toBeNull();
    expect(container.querySelector("a")).toHaveAttribute(
      "href",
      "https://example.com/video/1"
    );
  });
  it("keeps video URLs inline when a line already contains an image atom", async () => {
    const { container } = render(
      <Editor aria-label="Doc" defaultMarkdown="![Photo](/photo.png)" />
    );
    act(() => instance().commands.setTextSelection(2));
    pasteUrl("https://youtu.be/dQw4w9WgXcQ");
    expect(container.querySelector("iframe")).toBeNull();
    expect(container.querySelector("a")).toHaveAttribute(
      "href",
      "https://youtu.be/dQw4w9WgXcQ"
    );
  });
  it("offers /video with an inline URL field and rejects unsupported hosts", async () => {
    render(<Editor aria-label="Doc" />);
    act(() =>
      instance().view.dispatch(instance().state.tr.insertText("/video"))
    );
    fireEvent.click(await screen.findByRole("option", { name: "Video" }));
    const field = await screen.findByRole("textbox", { name: "Video URL" });
    fireEvent.change(field, {
      target: { value: "https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Embed video" }));
    expect(
      await screen.findByText("Use a YouTube, Vimeo, or Loom URL.")
    ).toBeInTheDocument();
    fireEvent.change(field, {
      target: { value: "https://youtu.be/dQw4w9WgXcQ" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Embed video" }));
    await waitFor(() =>
      expect(instance().getJSON().content?.[0]?.type).toBe("video")
    );
    expect(screen.queryByRole("textbox", { name: "Video URL" })).toBeNull();
  });
  it("uploads video files and uses native controls", async () => {
    const { container } = render(
      <Editor
        aria-label="Doc"
        onUploadVideo={async (_file, { onProgress }) => {
          onProgress(80);
          return { src: "/media/demo.mp4", alt: "Product demo" };
        }}
      />
    );
    fireEvent.change(screen.getByLabelText("Upload video"), {
      target: {
        files: [new File(["video"], "demo.mp4", { type: "video/mp4" })],
      },
    });
    await waitFor(() =>
      expect(container.querySelector("video")).toHaveAttribute(
        "src",
        "/media/demo.mp4"
      )
    );
    expect(container.querySelector("video")).toHaveAttribute("controls");
    expect(instance().getJSON().content?.[0]?.attrs).toEqual(
      expect.objectContaining({
        src: "/media/demo.mp4",
        provider: "file",
        title: "Product demo",
      })
    );
  });
  it("renders identical protected embeds and native video controls in read-only", () => {
    const { container } = render(
      <EditorReadOnly
        value={{
          type: "doc",
          content: [
            {
              type: "video",
              attrs: {
                src: "https://youtu.be/dQw4w9WgXcQ",
                title: "Demo",
                provider: "youtube",
              },
            },
            {
              type: "video",
              attrs: {
                src: "/demo.mp4",
                title: "Uploaded demo",
                provider: "file",
              },
            },
          ],
        }}
      />
    );
    expect(container.querySelector("iframe")).toHaveAttribute("title", "Demo");
    expect(container.querySelector("iframe")).toHaveAttribute(
      "src",
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"
    );
    expect(container.querySelector("video")).toHaveAttribute("controls");
    expect(screen.queryByRole("textbox")).toBeNull();
  });
  it("rejects pasted HTML pretending to be an embed from an unsupported host", () => {
    render(<Editor aria-label="Doc" />);
    fireEvent.paste(screen.getByRole("textbox", { name: "Doc" }), {
      clipboardData: {
        files: [],
        getData: (type: string) =>
          type === "text/html"
            ? '<div data-video="true" provider="youtube" src="https://evil.test/video"></div>'
            : "",
      },
    });
    expect(
      instance()
        .getJSON()
        .content?.some((node) => node.type === "video")
    ).toBe(false);
  });
});
