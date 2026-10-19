// @vitest-environment jsdom
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { afterEach, describe, expect, it } from "vitest";

import { createTemplateHeadingsExtension } from "./template-headings";

const headings = [
  { heading: "Problem", prompt: "What problem are we solving?" },
  { heading: "Context", prompt: null },
];

let editor: Editor | null = null;

// Tiptap emits `create` on the next tick; the spacing is applied there.
async function mount(content = "<h2>Problem</h2><h2>Context</h2>") {
  editor = new Editor({
    element: document.createElement("div"),
    extensions: [StarterKit, createTemplateHeadingsExtension(headings)],
    content,
  });
  await new Promise((resolve) => setTimeout(resolve, 0));
  return editor;
}

function blocks(e: Editor) {
  const out: string[] = [];
  e.state.doc.forEach((node) => out.push(`${node.type.name}:${node.textContent}`));
  return out;
}

afterEach(() => {
  editor?.destroy();
  editor = null;
});

describe("createTemplateHeadingsExtension", () => {
  it("gives every template heading an empty line to type on", async () => {
    expect(blocks(await mount())).toEqual([
      "heading:Problem",
      "paragraph:",
      "heading:Context",
      "paragraph:",
    ]);
  });

  it("keeps an existing line under a heading instead of adding another", async () => {
    expect(blocks(await mount("<h2>Problem</h2><p>Slow login</p><h2>Context</h2>"))).toEqual([
      "heading:Problem",
      "paragraph:Slow login",
      "heading:Context",
      "paragraph:",
    ]);
  });

  it("shows the section guidance in the empty line, and only there", async () => {
    const e = await mount();
    const lines = e.view.dom.querySelectorAll("p[data-placeholder]");
    expect(lines).toHaveLength(1);
    expect(lines[0]?.getAttribute("data-placeholder")).toBe("What problem are we solving?");
  });

  it("refuses to delete or rename a template heading", async () => {
    const e = await mount();
    e.commands.selectAll();
    e.commands.deleteSelection();
    expect(blocks(e)[0]).toBe("heading:Problem");

    // "Problem" spans positions 1..8 inside the first heading.
    e.commands.insertContentAt({ from: 1, to: 8 }, "Issue");
    expect(blocks(e)[0]).toBe("heading:Problem");

    e.commands.setTextSelection(2);
    e.commands.setParagraph();
    expect(blocks(e)[0]).toBe("heading:Problem");
  });

  it("lets the user type under a heading", async () => {
    const e = await mount();
    // Inside the empty paragraph after "Problem" (heading node size 9).
    e.commands.insertContentAt(10, "Checkout times out");
    expect(blocks(e)).toContain("paragraph:Checkout times out");
  });

  it("lets a programmatic load replace the content", async () => {
    const e = await mount();
    e.commands.setContent("<p>Reset</p>", { emitUpdate: false });
    expect(blocks(e)).toEqual(["paragraph:Reset"]);
  });
});
