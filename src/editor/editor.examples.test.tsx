// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { Editor as TiptapEditor } from "@tiptap/core";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { meta, examples } from "./editor.examples";
import type { RichDoc } from "./codec/schema";
import { loadExamples, renderAllDocs } from "../../scripts/build-docs";
import { candidatesFromExample } from "../../scripts/manifest/build-manifest";
beforeAll(() => {
  const rect = () => ({ x: 0, y: 0, top: 0, bottom: 16, left: 0, right: 120, width: 120, height: 16, toJSON: () => ({}) } as DOMRect);
  Range.prototype.getBoundingClientRect = rect;
  Range.prototype.getClientRects = () => [rect()] as unknown as DOMRectList;
  document.elementFromPoint ??= () => document.body;
  window.scrollBy = () => {};
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("editor composition examples", () => {
  it.each(["Editor", "EditorComposer", "EditorReadOnly"])("offers a literal %s candidate with a portable document", (component) => {
    const known = new Set(["Editor", "EditorComposer", "EditorReadOnly"]);
    const candidates = examples.flatMap((example) => candidatesFromExample("editor", example, component, {}, known));
    expect(candidates.some((candidate) => !candidate.unsupported && candidate.element.type === component && (candidate.element.props.defaultMarkdown || candidate.element.props.markdown || candidate.element.props.value))).toBe(true);
  });
});

function exampleNamed(name: string) {
  const example = examples.find((item) => item.name === name);
  if (!example) throw new Error(`Missing editor example: ${name}`);
  return example;
}

function insertImage(name: string, method: "paste" | "drop", filename = "diagram.png") {
  const textbox = screen.getByRole("textbox", { name });
  const editor = (textbox as HTMLElement & { editor: TiptapEditor }).editor;
  const file = new File(["image"], filename, { type: "image/png" });
  act(() => {
    if (method === "paste") {
      editor.view.someProp("handlePaste", (handler) =>
        handler(editor.view, { clipboardData: { files: [file] } } as unknown as ClipboardEvent, null!)
      );
    } else {
      fireEvent.drop(textbox, { dataTransfer: { files: [file] }, clientX: 0, clientY: 0 });
    }
  });
  return textbox;
}

function stubObjectUrls(preview: string) {
  const NativeUrl = URL;
  vi.stubGlobal("URL", class extends NativeUrl {
    static createObjectURL = vi.fn(() => preview);
    static revokeObjectURL = vi.fn();
  });
}
describe("Editor examples", () => {
  it("shows compact rest, focus, draft and dark states with Kit-owned send actions", () => {
    render(exampleNamed("Compact record comment").render());
    const resting = screen.getByRole("textbox", { name: "Resting comment" }).closest('[data-slot="editor-composer"]')!;
    expect(resting).toHaveAttribute("data-expanded", "false");
    expect(within(resting as HTMLElement).getByRole("button", { name: "Send comment" })).toHaveAttribute("aria-disabled", "true");
    const draft = screen.getByRole("textbox", { name: "Draft comment" }).closest('[data-slot="editor-composer"]')!;
    expect(draft).toHaveAttribute("data-expanded", "true");
    expect(draft).toHaveTextContent("Ready for review");
    expect(within(draft as HTMLElement).getByRole("button", { name: "Send comment" })).toHaveClass("bg-primary");
    expect(screen.getByRole("textbox", { name: "Dark comment" }).closest(".dark")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Focus comment" }));
    expect(screen.getByRole("textbox", { name: "Focus comment" })).toHaveFocus();
    expect(screen.getByRole("textbox", { name: "Focus comment" }).closest('[data-slot="editor-composer"]')).toHaveAttribute("data-expanded", "true");
  });
  it("documents durable private paths, session-only previews and display resolution", async () => {
    const example = exampleNamed("Private media");
    expect(example.code).toContain("resolveMediaSrc");
    expect(example.code).toContain("displaySrc");
    expect(example.code).toContain("src: media.path");
    render(example.render());
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Image unavailable"));
    expect(screen.queryByRole("img")).toBeNull();
  });
  it("documents all public editor surfaces and their optional import", () => {
    expect(meta.status).toBe("beta");
    expect(meta.subcomponents).toEqual(
      expect.arrayContaining(["EditorComposer", "EditorReadOnly", "EditorProvider"])
    );
    expect(meta.description).toContain("JSON");
    expect(meta.keyboard).toContain("⌥F10 — focus the format bar");
    expect(examples.length).toBeGreaterThanOrEqual(3);
    for (const example of examples)
      expect(example.code).toContain("@revido-llc/kit/editor");
  });
  it("renders examples without application data and opts into the email toolbar explicitly", () => {
    for (const example of examples) {
      render(example.render());
      if (example.name === "Email reply with fixed toolbar") expect(screen.getByRole("toolbar", { name: "Editor formatting" })).toBeInTheDocument();
      else expect(screen.queryByRole("toolbar")).toBeNull();
      cleanup();
    }
  });
  it("fills the preview width for every editor example and playground", () => {
    expect(meta).toHaveProperty("playgroundLayout", "fill");
    for (const example of examples)
      expect(example, example.name).toHaveProperty("layout", "fill");
  });
  it("demonstrates real document headings, tables and checked tasks", async () => {
    render(exampleNamed("Descriptions and documents").render());
    expect(
      screen.getByRole("heading", { name: "Delivery plan" })
    ).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();
    const task = await screen.findByRole("checkbox", { name: /Agree on scope/ });
    expect(task).toBeChecked();
    expect(task.closest("li")).toHaveAttribute(
      "data-type",
      "taskItem"
    );
  });
  it("lets each playground source be switched independently and updates @ search", async () => {
    render(meta.playground!({ variant: "inline", readOnly: false }, () => {}));
    const controls = screen.getByRole("group", { name: "Sources" });
    for (const label of ["People", "Docs", "Issues", "Projects"])
      expect(within(controls).getByRole("switch", { name: label })).toBeChecked();
    fireEvent.click(within(controls).getByRole("switch", { name: "Docs" }));
    expect(within(controls).getByRole("switch", { name: "Docs" })).not.toBeChecked();
    expect(within(controls).getByRole("switch", { name: "People" })).toBeChecked();
    const textbox = screen.getByRole("textbox", { name: "Editor playground" });
    const editor = (textbox as HTMLElement & { editor: TiptapEditor }).editor;
    act(() => {
      editor.commands.setContent({ type: "doc", content: [{ type: "paragraph" }] });
      editor.view.focus();
      editor.commands.insertContent("@");
    });
    await screen.findByRole("group", { name: "People" });
    expect(screen.getByRole("group", { name: "Issues" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Projects" })).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Docs" })).toBeNull();
  });
  it("shows all four reference identities and a provider configured once per project", () => {
    render(exampleNamed("References").render());
    expect(screen.getByRole("link", { name: /Ana Torres/ })).toHaveAttribute("href", "/people/ana");
    expect(screen.getByRole("link", { name: /Delivery spec/ })).toHaveAttribute("href", "/docs/spec");
    expect(screen.getByRole("link", { name: /Issue 17/ })).toHaveAttribute("href", "/issues/issue-17");
    expect(screen.getByRole("link", { name: /Website launch/ })).toHaveAttribute("href", "/projects/launch");
    const project = exampleNamed("Per-project setup");
    expect(project.code).toContain("<EditorProvider sources=");
    expect(project.code).toContain('trigger: "#"');
    expect(project.code).toContain('trigger: "[["');
    for (const example of examples) {
      expect(example.code).not.toContain("mentionProvider");
      expect(example.code).not.toContain("wikilinks");
    }
  });
  it("demonstrates an 800ms image upload with progress and a persisted image", async () => {
    vi.useFakeTimers();
    stubObjectUrls("blob:example-image");
    render(exampleNamed("Inline images").render());
    const textbox = insertImage("Image upload example", "paste");
    await act(async () => { await vi.advanceTimersByTimeAsync(400); });
    expect(screen.getByText(/50%/)).toBeInTheDocument();
    const editor = (textbox as HTMLElement & { editor: TiptapEditor }).editor;
    expect((editor.getJSON() as RichDoc).content.some((node) =>
      node.content?.some((child) => child.type === "image" && child.attrs?.alt === "diagram.png")
    )).toBe(false);
    await act(async () => { await vi.advanceTimersByTimeAsync(400); });
    expect(screen.getByRole("img", { name: "diagram.png" })).toHaveAttribute("src", expect.stringContaining("images.unsplash.com"));
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:example-image");
  });
  it("makes the failing uploader recover when the inline Retry action is used", async () => {
    // Real timers let the React node view commit its rejection and retry states.
    stubObjectUrls("blob:example-retry");
    render(exampleNamed("Image upload failure and retry").render());
    insertImage("Retry image upload example", "drop", "retry.png");
    expect(await screen.findByRole("alert", {}, { timeout: 2000 })).toHaveTextContent("Image upload failed");
    fireEvent.click(await screen.findByRole("button", { name: "Retry" }));
    await waitFor(() =>
      expect(screen.getByRole("img", { name: "retry.png" })).toHaveAttribute("src", expect.stringContaining("images.unsplash.com")),
      { timeout: 2000 }
    );
    expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
  });
  it("renders hosted and uploaded video examples from canonical content", () => {
    render(exampleNamed("Video embeds and upload").render());
    expect(screen.getByTitle("YouTube overview")).toHaveAttribute("src", expect.stringContaining("youtube-nocookie.com"));
    expect(screen.getByTitle("Loom walkthrough")).toHaveAttribute("src", expect.stringContaining("loom.com/embed/"));
    const uploaded = document.querySelector("video");
    expect(uploaded).toHaveAttribute("controls");
    expect(uploaded).toHaveAttribute("src", expect.stringContaining("flower.mp4"));
  });
  it("discovers the optional entry only for the hub and generates correct import instructions", async () => {
    expect(
      (await loadExamples()).some((e) => e.meta.component === "Editor")
    ).toBe(false);
    const docs = await renderAllDocs();
    expect(docs["docs/editor.md"]).toContain('from "@revido-llc/kit/editor"');
    expect(docs["examples.ts"]).toContain("../editor/editor.examples");
    const registry = JSON.parse(docs["registry.json"]!);
    expect(
      registry.components.find((c: { component: string }) => c.component === "Editor")
    ).toMatchObject({
      importPath: "@revido-llc/kit/editor",
      playgroundLayout: "fill",
      examples: examples.map((example) => ({ name: example.name, layout: "fill" })),
    });
    expect(docs["llms.txt"]?.split("\n").find((line) => line.startsWith("- [Editor]")))
      .toContain('from "@revido-llc/kit/editor"');
    const item = JSON.parse(docs["r/editor.json"]!);
    expect(item.meta.import).toBe('import { Editor } from "@revido-llc/kit/editor";');
    expect(item.files[0].content).toContain('from "@revido-llc/kit/editor"');
    expect(
      registry.components
        .find((c: { component: string }) => c.component === "Editor")
        .props.map((p: { name: string }) => p.name)
    ).toContain("sources");
  }, 120000);
});
