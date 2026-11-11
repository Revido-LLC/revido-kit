// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import type { Editor as TiptapEditor } from "@tiptap/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Editor } from "./editor";
import { EditorReadOnly } from "./read-only";
import { fromHtml, toHtml, toWhatsAppMarkup } from "./codec";
import { validateRichDoc, type RichDoc } from "./codec/schema";
import fixtures from "./codec/fixtures/heedbox-8-text-color.json";

afterEach(cleanup);

/**
 * Documents saved by HeedBox with the vendored Kit 0.4.0-heedbox.8 (`textStyle` with `color`/`backgroundColor`) must
 * validate and render unchanged. The fixtures were produced by that tarball's own codec (`fromHtml`, `toHtml`,
 * `toWhatsAppMarkup`) plus documents in the exact JSON shape its editor emitted (unset colours as null).
 */
type Case = { source: "fromHtml" | "editor"; input?: string; doc: RichDoc; html: string; whatsapp: string };
const cases = (fixtures as { cases: Case[] }).cases;
const spans = (html: string) => [...new DOMParser().parseFromString(html, "text/html").body.querySelectorAll<HTMLElement>("span[style]")]
  .map((span) => ({ text: span.textContent, color: span.style.color, backgroundColor: span.style.backgroundColor }));

describe("Kit 0.4.0-heedbox.8 text colour documents", () => {
  it("has fixtures from both the .8 codec and the .8 editor", () => {
    expect(cases.filter((c) => c.source === "fromHtml").length).toBeGreaterThan(5);
    expect(cases.filter((c) => c.source === "editor").length).toBeGreaterThan(2);
  });

  it.each(cases.map((c, index) => [index, c] as const))("case %i validates and serializes exactly as .8 did", (_, c) => {
    expect(validateRichDoc(c.doc)).toEqual({ ok: true, doc: c.doc });
    expect(toHtml(c.doc, { profile: "email" })).toBe(c.html);
    expect(toWhatsAppMarkup(c.doc)).toBe(c.whatsapp);
    if (c.input) expect(fromHtml(c.input)).toEqual(c.doc);
  });

  it.each(cases.map((c, index) => [index, c] as const))("case %i renders the same colours read-only and in the email editor", (_, c) => {
    const { container, unmount } = render(<EditorReadOnly value={c.doc} />);
    expect(spans(container.innerHTML)).toEqual(spans(c.html));
    unmount();
    const onChange = vi.fn();
    render(<Editor aria-label="Reply" profile="email" value={c.doc} onChange={onChange} />);
    const textbox = screen.getByRole("textbox", { name: "Reply" }) as HTMLElement & { editor: TiptapEditor };
    expect(spans(textbox.innerHTML)).toEqual(spans(c.html));
    const json = textbox.editor.getJSON() as RichDoc;
    expect(validateRichDoc(json).ok).toBe(true);
    // The editor orders marks by priority (the colour span outermost, as .8's did), so compare what renders.
    expect(spans(toHtml(json, { profile: "email" }))).toEqual(spans(c.html));
    expect(new DOMParser().parseFromString(toHtml(json, { profile: "email" }), "text/html").body.textContent).toBe(new DOMParser().parseFromString(c.html, "text/html").body.textContent);
  });

  // Wrap&Go's composer renders the Kit editor without a profile and relies on colour surviving edits, as with .8.
  it.each(cases.map((c, index) => [index, c] as const))("case %i keeps its colours through an edit in a composer without a profile", (_, c) => {
    const onChange = vi.fn();
    render(<Editor aria-label="Reply" variant="composer" value={c.doc} onChange={onChange} />);
    const textbox = screen.getByRole("textbox", { name: "Reply" }) as HTMLElement & { editor: TiptapEditor };
    expect(spans(textbox.innerHTML)).toEqual(spans(c.html));
    act(() => {
      const { editor } = textbox;
      editor.commands.focus("start");
      editor.view.dispatch(editor.state.tr.insertText("!"));
    });
    const json = onChange.mock.lastCall?.[0].json as RichDoc;
    expect(validateRichDoc(json).ok).toBe(true);
    const before = spans(c.html), after = spans(toHtml(json, { profile: "email" }));
    expect(after.map(({ color, backgroundColor }) => ({ color, backgroundColor }))).toEqual(before.map(({ color, backgroundColor }) => ({ color, backgroundColor })));
    expect(after.map((span) => span.text).join("").replace("!", "")).toBe(before.map((span) => span.text).join(""));
  });
});
