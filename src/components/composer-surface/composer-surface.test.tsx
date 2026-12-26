// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { EditorComposer } from "../../editor/composer";
import { Button } from "../button/button";
import { ComposerSurface } from "./composer-surface";

afterEach(cleanup);

describe("ComposerSurface", () => {
  it("shows header, text and actions in reading order, without a textbox", () => {
    const { container } = render(<ComposerSurface aria-label="Prepared reply" role="group" header={<p>Reply ready</p>} footer={{ left: <Button>Discard</Button>, right: <><Button>Edit</Button><Button>Send</Button></> }}>Your bike is ready.</ComposerSurface>);
    expect(screen.getByRole("group", { name: "Prepared reply" })).toHaveTextContent("Reply readyYour bike is ready.DiscardEditSend");
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(container.querySelector('[data-slot="composer-surface-text"]')).toHaveStyle({ minHeight: "64px", maxHeight: "min(480px, 40dvh)" });
  });

  it("lays out a string as the editor does: paragraphs and line breaks", () => {
    const { container } = render(<ComposerSurface>{"Hi Hanna,\n\nYour bike is ready.\nSee you soon."}</ComposerSurface>);
    expect(container.querySelectorAll("p")).toHaveLength(2);
    expect(container.querySelectorAll("p")[1]!.querySelectorAll("br")).toHaveLength(1);
  });

  it("leaves room for the conversation: its text takes a share of the window, or the height it is given", () => {
    const height = (maxHeight?: number | string) => {
      const { container, unmount } = render(<ComposerSurface maxHeight={maxHeight}>Text</ComposerSurface>);
      const { maxHeight: value } = container.querySelector<HTMLElement>('[data-slot="composer-surface-text"]')!.style;
      unmount();
      return value;
    };
    expect(height()).toBe("min(480px, 40dvh)");
    expect(height("36dvh")).toBe("36dvh");
    expect(height(300)).toBe("300px");
  });

  it("draws no empty header or footer", () => {
    const { container } = render(<ComposerSurface>Text</ComposerSurface>);
    expect(container.querySelector('[data-slot="composer-surface-header"], [data-slot="composer-surface-footer"]')).toBeNull();
  });

  it.each(["flat", "raised"] as const)("is the same %s sheet as EditorComposer", (elevation) => {
    const sheet = render(<ComposerSurface elevation={elevation} header="Status">Text</ComposerSurface>).container.firstElementChild!;
    const editor = render(<EditorComposer elevation={elevation} aria-label="Reply" header="Status" />).container.querySelector('[data-slot="editor-composer"]')!;
    expect(sheet.className).toBe(editor.className);
    expect(sheet.querySelector('[data-slot="composer-surface-header"]')!.className).toBe(editor.querySelector('[data-slot="editor-composer-header"]')!.className);
  });
});
