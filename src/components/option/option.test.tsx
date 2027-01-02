// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { Flag } from "lucide-react";
import { afterEach, describe, expect, it } from "vitest";
import { OptionItemContent, OptionLeadingContent } from "./option-item-content";
import { personOption, priorityOptions, statusOption, type OptionLeading } from "./option";

afterEach(cleanup);

describe("OptionLeadingContent", () => {
  it("resolves a registered leading name instead of rendering its name as text", () => {
    const { container } = render(<OptionLeadingContent leading={{ kind: "icon", icon: "file-text", tone: "primary" }} />);
    expect(container.querySelector("svg")).toHaveClass("lucide-file-text", "text-primary-text");
    expect(screen.queryByText("file-text")).toBeNull();
  });
  const kinds: OptionLeading[] = [
    { kind: "icon", icon: <Flag />, tone: "warning" },
    { kind: "status", category: "in-progress" },
    { kind: "avatar", name: "Ada Lovelace", shape: "company" },
    { kind: "color", color: "var(--success)" },
    { kind: "priority", level: "urgent" },
    { kind: "flag", country: "NL" },
  ];
  it.each(kinds)("gives $kind the same decorative 16px box", (leading) => {
    const { container } = render(<OptionLeadingContent leading={leading} />);
    const box = container.querySelector('[data-slot="option-leading"]');
    expect(box).toHaveClass("size-(--size-step-4)", "shrink-0");
    expect(box).toHaveAttribute("data-kind", leading.kind);
    expect(box).toHaveAttribute("aria-hidden", "true");
  });
  it("shows a decorative country flag at its own 3:2 ratio, not squeezed into the square icon rule", async () => {
    const { container } = render(<OptionLeadingContent leading={{ kind: "flag", country: "be" }} />);
    const box = container.querySelector('[data-slot="option-leading"]')!;
    expect(box.className).not.toContain("[&_svg]");
    expect(box.querySelector('[data-slot="country-flag"]')).toHaveAttribute("data-country", "BE");
    await waitFor(() => expect(box.querySelector("svg")).toHaveClass("size-full"));
  });
  it("uses the category glyph and workflow colour for a status", () => {
    const { container } = render(<OptionLeadingContent leading={{ kind: "status", category: "done", color: "var(--success)" }} />);
    const status = container.querySelector('[data-slot="status-icon"]');
    expect(status).toHaveAttribute("data-category", "done");
    expect(status).toHaveAttribute("width", "16");
    expect((status as SVGSVGElement).style.getPropertyValue("--status-color")).toBe("var(--success)");
  });
  it("renders tags as square swatches and preserves company avatar shape", () => {
    const { container } = render(<><OptionLeadingContent leading={kinds[3]} /><OptionLeadingContent leading={kinds[2]} /></>);
    expect(container.querySelector('[data-slot="option-color"]')).toHaveClass("rounded-sm");
    expect(container.querySelector('[data-slot="avatar"]')).toHaveAttribute("data-shape", "company");
  });
  it("uses Kit optical sizing for urgent priority", () => {
    const { container } = render(<OptionLeadingContent leading={{ kind: "priority", level: "urgent" }} />);
    const icon = container.querySelector('[data-slot="icon"]');
    expect(icon).toHaveAttribute("width", "16");
    expect(icon).toHaveAttribute("stroke-width", "1.5");
  });
  it("draws a distinct priority glyph for each level", () => {
    const { container } = render(<>{priorityOptions().map((option) => <OptionLeadingContent key={option.id} leading={option.leading} />)}</>);
    const icons = [...container.querySelectorAll('[data-slot="priority-icon"]')];
    expect(icons.map((icon) => icon.getAttribute("data-level"))).toEqual(["none", "low", "medium", "high", "urgent"]);
    expect(new Set(icons.map((icon) => icon.innerHTML)).size).toBe(5);
  });
});

describe("leading elements", () => {
  it("shows an element in its own size beside the semantic visuals, and both are decorative", () => {
    const { container } = render(<><OptionLeadingContent leading={<b>A</b>} /><OptionLeadingContent leading={{ kind: "avatar", name: "Ana Costa" }} /></>);
    const [element, avatar] = container.querySelectorAll('[data-slot="option-leading"]');
    expect(element).toHaveAttribute("data-kind", "element");
    expect(element).toHaveClass("w-auto", "shrink-0");
    expect(element).toHaveTextContent("A");
    expect(avatar).toHaveAttribute("data-kind", "avatar");
    // An avatar is wider than the 16px box of an icon and would lie over the text.
    expect(avatar).toHaveClass("size-(--size-step-4)", "has-[[data-slot=avatar]]:w-auto");
    for (const box of [element, avatar]) expect(box).toHaveAttribute("aria-hidden", "true");
  });
  it("shows nothing for an empty value", () => {
    const { container } = render(<><OptionLeadingContent leading={null} /><OptionLeadingContent leading={false} /><OptionLeadingContent leading="" /></>);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("OptionItemContent", () => {
  it("shows a compact neutral role chip only in list rows, leaving room for the name", () => {
    const { rerender } = render(<OptionItemContent label="Ada Lovelace" meta="QA" />);
    const role = screen.getByText("QA", { selector: '[data-slot="badge"]' });
    expect(role).toHaveAttribute("data-slot", "badge");
    expect(role).toHaveAttribute("data-tone", "neutral");
    expect(role).toHaveAttribute("data-variant", "soft");
    expect(role).toHaveClass("min-w-0", "shrink", "max-w-(--size-step-24)", "truncate");
    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
    rerender(<OptionItemContent label="Ada Lovelace" meta="QA" trailing={<span>List action</span>} presentation="value" />);
    expect(screen.queryByText("QA")).toBeNull();
    expect(screen.queryByText("List action")).toBeNull();
    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
  });
  it("places leading, two-line label, keycap and single check in that order", () => {
    const { container } = render(<OptionItemContent label="In progress" description="Work has started" leading={{ kind: "status", category: "in-progress" }} shortcut="S" selectionMode="single" isSelected />);
    const content = container.querySelector('[data-slot="option-item-content"]')!;
    expect(content).toHaveClass("text-start");
    expect(content).toHaveClass("items-start");
    expect([...content.children].map((child) => child.getAttribute("data-slot"))).toEqual(["option-leading", "option-text", "option-shortcut", "option-selection"]);
    expect(screen.getByText("In progress")).toHaveClass("truncate");
    expect(screen.getByText("Work has started")).toHaveClass("text-foreground-tertiary");
    expect(screen.getByText("S").tagName).toBe("KBD");
    expect(content.lastElementChild).toHaveAttribute("data-mode", "single");
  });
  it("places a multi-select checkbox before the option's leading", () => {
    const { container } = render(<OptionItemContent label="High" leading={{ kind: "priority", level: "high" }} selectionMode="multiple" isSelected />);
    const content = container.querySelector('[data-slot="option-item-content"]')!;
    expect(content.firstElementChild).toHaveAttribute("data-slot", "option-selection");
    expect(content.firstElementChild).toHaveAttribute("data-mode", "multiple");
    expect(content.firstElementChild).toHaveClass("rounded-sm", "border");
    expect(content.querySelectorAll('[data-slot="option-selection"]')).toHaveLength(1);
  });
  it("shows a disabled reason alongside the description", () => {
    render(<OptionItemContent label="Done" description="Complete the work" disabledReason="Only the owner can finish" />);
    expect(screen.getByText("Complete the work")).toBeInTheDocument();
    expect(screen.getByText("Only the owner can finish")).toBeInTheDocument();
  });
  it("keeps the same leading in a closed value without list-only chrome", () => {
    const { container } = render(<OptionItemContent label="Done" leading={{ kind: "status", category: "done" }} description="Finished" shortcut="D" presentation="value" selectionMode="single" isSelected />);
    expect(container.querySelector('[data-slot="status-icon"]')).toHaveAttribute("data-category", "done");
    expect(container.querySelector('[data-slot="option-description"]')).toBeNull();
    expect(container.querySelector('[data-slot="option-shortcut"]')).toBeNull();
    expect(container.querySelector('[data-slot="option-selection"]')).toBeNull();
  });
});

describe("option presets", () => {
  it("carries a status hue and progress through both value and list visuals", () => {
    const option = statusOption("qa", "QA Review", "in-review", "var(--info)", 0.25);
    expect(option.leading).toEqual({ kind: "status", category: "in-review", color: "var(--info)", progress: 0.25 });
    const { container } = render(<OptionLeadingContent leading={option.leading} />);
    expect(container.querySelector("svg")!.style.getPropertyValue("--status-progress")).toBe("0.25");
    expect(container.querySelector("svg")!.style.getPropertyValue("--status-color")).toBe("var(--info)");
  });

  it("includes people email and role for filtering while keeping the role out of the closed value", () => {
    expect(personOption({ id: "ada", name: "Ada Lovelace", email: "ada@revido.co", role: "QA" })).toEqual({
      id: "ada", label: "Ada Lovelace", leading: { kind: "avatar", name: "Ada Lovelace" }, keywords: ["ada@revido.co", "QA"], meta: "QA",
    });
  });
  it("builds status and person options without ad-hoc leading props", () => {
    expect(statusOption("started", "Not started", "todo")).toEqual({ id: "started", label: "Not started", leading: { kind: "status", category: "todo" } });
    expect(personOption({ id: "ada", name: "Ada Lovelace", src: "/ada.png" })).toEqual({ id: "ada", label: "Ada Lovelace", leading: { kind: "avatar", name: "Ada Lovelace", src: "/ada.png" } });
  });
});


describe("priorityOptions localization", () => {
  it("accepts translated option labels without changing option ids", () => {
    const result = priorityOptions({ "No priority": "Geen prioriteit", "Low": "Laag", "Medium": "Gemiddeld", "High": "Hoog", "Urgent": "Dringend" });
    expect(result.map((option) => [option.id, option.label])).toEqual([["none", "Geen prioriteit"], ["low", "Laag"], ["medium", "Gemiddeld"], ["high", "Hoog"], ["urgent", "Dringend"]]);
  });
});
