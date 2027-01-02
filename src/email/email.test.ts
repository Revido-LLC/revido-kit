import { describe, expect, it } from "vitest";
import { emailPalette } from "../generated/email";
import {
  emailActions, emailDetails, emailFallbackLink, emailHtml, emailImage, emailItems, emailLink, emailList, emailNotice, emailParagraphs, emailSection,
  emailStats, emailText, renderEmail, renderEmailText, safeEmailUrl,
} from "./index";

const HOSTILE = `<img src=x onerror="alert(1)">'`;
const base = { subject: "Subject", title: "Title", body: [] };

describe("escaping", () => {
  it("escapes every value someone can type, in every block and in the frame", () => {
    const html = renderEmail({
      subject: HOSTILE, preheader: HOSTILE, label: HOSTILE, context: HOSTILE, reference: HOSTILE, title: HOSTILE, byline: HOSTILE, badge: { label: HOSTILE }, brand: HOSTILE, lang: HOSTILE, footer: HOSTILE,
      body: [
        emailText(HOSTILE), emailParagraphs(HOSTILE), emailDetails([{ label: HOSTILE, value: HOSTILE }]), emailSection(HOSTILE, HOSTILE), emailNotice({ title: HOSTILE, body: HOSTILE }),
        emailList([HOSTILE]), emailItems([{ title: HOSTILE, meta: [HOSTILE], href: "https://a.test", linkLabel: HOSTILE }]), emailStats([{ value: HOSTILE, label: HOSTILE }]),
        emailImage({ src: "https://a.test/x.png", alt: HOSTILE, caption: HOSTILE }), emailActions({ label: HOSTILE, href: `https://a.test/"><script>` }), emailLink(HOSTILE, "https://a.test"), HOSTILE,
      ],
    });
    expect(html).not.toContain("<img src=x");
    expect(html).not.toContain("<script");
    expect(html).not.toContain(`onerror="`);
  });
  it("keeps markup made with emailHtml and escapes only what is put into it", () => {
    expect(emailHtml`<strong>${"A & B"}</strong>`.value).toBe("<strong>A &amp; B</strong>");
    expect(emailHtml`${emailHtml`<em>x</em>`}${null}${false}${undefined}`.value).toBe("<em>x</em>");
  });
  it("does not accept an object that only looks like markup from JSON", () => {
    expect(emailText({ value: "<b>x</b>" } as never).value).not.toContain("<b>");
    const posted: unknown = JSON.parse(JSON.stringify({ kind: "revido-kit-email-html", "Symbol(revido-kit-email-html)": true, "revido-kit-email-html": true, value: "<script>x</script>" }));
    expect(emailText(posted as never).value).not.toContain("<script");
  });
  const hostile = [
    '{"toString":null,"valueOf":null}', '{"toString":"x","value":"<script>"}', '{"__proto__":{"value":"<script>"},"value":"<script>"}', '{"length":1,"0":"<script>"}',
    '[["<script>",[{"value":"<script>"}]],true,1e400]', "true", "0", `${"[".repeat(50_000)}"<script>"${"]".repeat(50_000)}`,
  ];
  it.each(hostile.map((json) => [json.slice(0, 40), json] as const))("renders hostile JSON as text and does not throw: %s", (_name, json) => {
    const posted = JSON.parse(json) as never;
    const html = renderEmail({
      ...base, title: posted, context: posted, contextHref: posted, byline: posted, footer: posted, trackingPixelUrl: posted,
      body: [posted, emailText(posted), emailDetails([{ label: posted, value: posted }]), emailItems([{ title: posted, meta: [posted], href: posted }]), emailLink(posted, posted), emailImage({ src: posted, alt: posted }), emailActions({ label: posted, href: posted })],
    });
    expect(html).not.toContain("<script");
    expect(html).not.toContain("<img");
    expect(safeEmailUrl(posted)).toBeNull();
    expect(() => renderEmailText({ ...base, title: posted, context: posted, body: [posted] })).not.toThrow();
  });
});

describe("addresses", () => {
  it.each(["javascript:alert(1)", "data:text/html,x", "//evil.test", "/dash", "https://user:pw@evil.test", "https://", "", null, undefined])("refuses %s", (url) => {
    expect(safeEmailUrl(url)).toBeNull();
    expect(emailActions({ label: "Open", href: url }).value).toBe("");
    expect(emailFallbackLink(url, "Link").value).toBe("");
    expect(emailLink("Open", url).value).toBe("Open");
    expect(emailImage({ src: url ?? "", alt: "x" }).value).toBe("");
  });
  it("keeps a query string, escaped once", () => {
    expect(emailLink("Open", "https://a.test/?a=1&b=2").value).toContain('href="https://a.test/?a=1&amp;b=2"');
  });
  it("accepts an attached image", () => {
    expect(emailImage({ src: "cid:screenshot-1", alt: "Screenshot" }).value).toContain('src="cid:screenshot-1"');
    expect(emailImage({ src: 'cid:x" onload="y', alt: "x" }).value).toBe("");
  });
});

describe("blocks", () => {
  it("keeps the paragraphs and line breaks of a message", () => {
    const { value } = emailParagraphs("One\nTwo\n\nThree");
    expect(value.match(/<p /g)).toHaveLength(2);
    expect(value).toContain("One<br>Two");
  });
  it("cuts a long message at a word", () => {
    const { value } = emailParagraphs("word ".repeat(100), { maxLength: 42 });
    expect(value).toContain("word…");
    expect(value).not.toContain("wo…");
    expect(emailParagraphs("short", { maxLength: 42 }).value).not.toContain("…");
    expect(emailParagraphs("👍".repeat(30), { maxLength: 42 }).value).not.toContain("…");
  });
  it("leaves out empty rows, sections and lists", () => {
    expect(emailDetails([{ label: "Page", value: null }]).value).toBe("");
    expect(emailSection("Reason", emailText("")).value).toBe("");
    expect([emailList([]), emailItems([]), emailStats([])].map((block) => block.value)).toEqual(["", "", ""]);
  });
});

describe("renderEmail", () => {
  it("shows only the parts it is given", () => {
    const html = renderEmail(base);
    expect(html).toMatch(/^<!DOCTYPE html>\n<html lang="en">/);
    expect(html).not.toContain('class="rk-footer');
    expect(html).not.toMatch(/undefined|null|false|\[object/);
  });
  it("shows a record ID as text to copy, with or without a context", () => {
    expect(renderEmail({ ...base, reference: "BOE-F33" })).toContain(">BOE-F33</span>");
    expect(renderEmail({ ...base, context: "Boekuwzending" })).not.toContain("monospace");
  });
  it("uses only opaque palette colours, which every mail client supports", () => {
    const html = renderEmail({ ...base, badge: { label: "High", tone: "warning" }, footer: "Why", body: [emailNotice({ body: "x", tone: "danger" }), emailActions({ label: "Go", href: "https://a.test" }, { label: "Later", href: "https://a.test" })] });
    const palette = new Set<string>([...Object.values(emailPalette.light), ...Object.values(emailPalette.dark)]);
    const used = [...new Set([...html.matchAll(/#[0-9a-f]{3,8}\b(?!;&)/gi)].map(([hex]) => hex))].filter((hex) => hex !== "#847");
    expect(used.filter((hex) => !palette.has(hex))).toEqual([]);
    for (const hex of palette) expect(hex).toMatch(/^#[0-9a-f]{6}$/);
  });
  it("has a dark colour for each tone", () => {
    for (const tone of ["neutral", "info", "success", "warning", "danger"]) {
      expect(renderEmail(base)).toContain(`.rk-tone-${tone}{`);
      expect(renderEmail(base)).toContain(`.rk-fill-${tone}{`);
    }
  });
  it("keeps text readable on each tint in both modes", () => {
    for (const mode of [emailPalette.light, emailPalette.dark]) {
      for (const [text, fill] of [["info", "info-subtle"], ["success", "success-subtle"], ["warning", "warning-subtle"], ["destructive", "destructive-subtle"], ["foreground-secondary", "background-sunken"], ["foreground-tertiary", "background"], ["primary-text", "background-raised"]] as const) {
        expect(contrast(mode[text], mode[fill]), `${text} on ${fill}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

describe("renderEmailText", () => {
  it("keeps typed text that looks like markup or an entity", () => {
    const typed = "if a < b && c > d, use <script> or &lt;";
    expect(renderEmailText({ ...base, body: [emailText(typed), emailImage({ src: "https://a.test/x.png", alt: "Shot", href: "https://a.test" })] })).toBe(`Title\n\n${typed}`);
  });
  it("keeps a title, its facts and its link on lines that follow each other", () => {
    const body = [emailNotice({ title: "Late", body: "It is late." }), emailItems([{ title: "First", meta: ["Task", "Sam"], href: "https://a.test/1", linkLabel: "Open task" }, { title: "Second" }]), emailStats([{ value: 12, label: "Open" }])];
    expect(renderEmailText({ ...base, body })).toBe("Title\n\nLate\nIt is late.\n\nFirst\nTask · Sam\nOpen task: https://a.test/1\n\nSecond\n\n12\nOpen");
  });
  it("puts each action on a line of its own", () => {
    const body = [emailActions({ label: "Join the call", href: "https://a.test/call" }, { label: "Move or cancel", href: "https://a.test/b#1" }), "Bye"];
    expect(renderEmailText({ ...base, body })).toBe("Title\n\nJoin the call: https://a.test/call\nMove or cancel: https://a.test/b#1\n\nBye");
    expect(renderEmailText({ ...base, body: [emailSection("Next", body[0]!, "Bye")] })).toContain("Move or cancel: https://a.test/b#1\n");
  });
  it("spaces with rows and padding, never with a margin", () => {
    const html = renderEmail({ ...base, body: [emailNotice({ title: "Late", body: "x" }), emailItems([{ title: "First", meta: ["Task"], href: "https://a.test" }]), emailStats([{ value: 1, label: "Open" }]), emailSection("More", "text")] });
    expect([...html.matchAll(/margin[a-z-]*:\s*([^;"]+)/g)].map((match) => match[1]!.trim()).filter((value) => value !== "0")).toEqual([]);
  });
  it("reads in order, with addresses written out and no markup", () => {
    const text = renderEmailText({
      ...base, context: "Boekuwzending", reference: "BOE-F33", title: "DPD & GLS", byline: "Request from Margreet", badge: { label: "High priority" }, footer: "Why you get this",
      body: [emailParagraphs("One\n\nTwo"), emailDetails([{ label: "Browser", value: "Chrome" }]), emailActions({ label: "Open", href: "https://a.test/?a=1&b=2" })],
    });
    expect(text).toBe("Boekuwzending · BOE-F33\nDPD & GLS\nRequest from Margreet · High priority\n\nOne\n\nTwo\n\nBrowser Chrome\n\nOpen: https://a.test/?a=1&b=2\n\nWhy you get this");
  });
});

function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}
