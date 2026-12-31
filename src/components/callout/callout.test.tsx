// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { Bell } from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Callout } from "./callout";
import { Checklist, ChecklistProgress, type ChecklistItem } from "./checklist";
import { getChecklistSummary } from "./checklist-summary";
import { contrastRatio, resolver } from "../../tokens/contrast";
import { revidoTheme } from "../../tokens/theme";

afterEach(() => { cleanup(); localStorage.clear(); vi.restoreAllMocks(); });


/** An order utility, bare or behind variants (`order-last`, `@max-sm/callout:order-last`); never `border-*`. */
const hasOrderClass = (className: string) => /(^|[\s:])order-/.test(className);

describe("Callout", () => {
  it.each(["light", "dark"] as const)("keeps title, body and checklist descriptions at AA in %s mode", (mode) => {
    const { solid } = resolver(revidoTheme, mode);
    for (const surface of ["background-raised", "background-canvas", "info-subtle", "success-subtle", "warning-subtle", "destructive-subtle"]) {
      for (const text of ["foreground", "foreground-secondary", "foreground-tertiary"]) {
        expect(contrastRatio(solid(text, surface), solid(surface)), `${text} on ${surface}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
  it.each([
    ["neutral", "status", "info", "bg-background-sunken"],
    ["info", "status", "info", "bg-info-subtle"],
    ["success", "status", "circle-check", "bg-success-subtle"],
    ["warning", "status", "triangle-alert", "bg-warning-subtle"],
    ["danger", "alert", "octagon-alert", "bg-destructive-subtle"],
  ] as const)("is a Card with the %s role and the tone in its icon tile", (tone, role, icon, tint) => {
    render(<Callout tone={tone} title="Transition requirements">Review the missing fields.</Callout>);
    const message = screen.getByRole(role, { name: "Transition requirements" });
    expect(message).toHaveAttribute("data-tone", tone);
    expect(message).toHaveClass("bg-background-raised", "rounded-card", "border", "shadow-card");
    expect(message.querySelector('[data-slot="icon-tile"]')).toHaveClass(tint);
    expect(message.querySelector(`.lucide-${icon}`)).not.toBeNull();
    expect(message).toHaveTextContent("Review the missing fields.");
    expect(message.className).not.toMatch(/dark:|#[0-9a-f]|\[\d+px\]/);
  });

  it("supports title-free compact descriptions and a custom icon", () => {
    render(<Callout density="compact" icon={Bell} description="Your session expires soon." />);
    const message = screen.getByRole("status");
    expect(message).toHaveAttribute("data-density", "compact");
    expect(message).toHaveTextContent("Your session expires soon.");
    expect(message.querySelector(".lucide-bell")).not.toBeNull();
  });

  it.each([
    ["children", <Callout key="c" tone="info" density="compact">PO decisions move the item to QA Review.</Callout>],
    ["description and children", <Callout key="d" tone="info" description="First line." >Second line.</Callout>],
  ])("puts a title-free %s body beside the icon, not below it", (_label, element) => {
    render(element);
    const header = screen.getByRole("status").querySelector('[data-slot="callout-header"]')!;
    expect(header.querySelector(".lucide-info")).not.toBeNull();
    expect(header).toHaveTextContent(header.textContent!.includes("First") ? "First line.Second line." : "PO decisions move the item to QA Review.");
    expect(screen.getByRole("status").querySelector('[data-slot="callout-header"] ~ div')?.textContent ?? "").toBe("");
  });

  it("wraps long titles instead of truncating", () => {
    render(<Callout tone="info" density="compact" title={"Classify this report. ".repeat(8)} actions={<Button>Act</Button>} />);
    const title = document.querySelector('[data-slot="callout-header"] [id]')!;
    expect(title.className).not.toMatch(/\btruncate\b/);
    expect(title.hasAttribute("title")).toBe(false);
    expect(title).toHaveClass("min-w-0", "grow", "wrap-anywhere");
  });
  it("orders title, actions, collapse, dismiss, with the title first for everyone", () => {
    render(<Callout tone="info" collapsible onDismiss={() => {}} title="Bug or new scope?" actions={<><Button variant="outline">Not now</Button><Button>Review</Button></>} />);
    const header = document.querySelector('[data-slot="callout-header"]')!;
    const slots = [...header.children].map((child) => child.getAttribute("data-slot"));
    expect(slots.slice(1)).toEqual(["callout-message", "callout-actions", "callout-controls"]);
    expect(within(header as HTMLElement).getAllByRole("button").map((b) => b.getAttribute("aria-label") ?? b.textContent)).toEqual(["Not now", "Review", "Show details", "Dismiss message"]);
    // Only the actions move, and only where they have a line of their own.
    expect([...header.children].filter((child) => hasOrderClass(child.className)).map((child) => child.getAttribute("data-slot"))).toEqual(["callout-actions"]);
    expect(header.querySelector('[data-slot="callout-actions"]')).toHaveClass("@max-xl/callout:order-last");
  });
  it("gives the actions a full line of their own beside a close or details button in a narrow callout", () => {
    const { rerender } = render(<Callout tone="info" onDismiss={() => {}} title="Bug or new scope?" actions={<Button>Act</Button>} />);
    const actions = () => document.querySelector('[data-slot="callout-actions"]');
    expect(document.querySelector('[data-slot="callout-header"]')).toHaveClass("flex-wrap", "@xl/callout:flex-nowrap");
    expect(actions()).toHaveClass("@max-xl/callout:basis-full", "@max-md/callout:[&>*]:grow", "justify-end");
    // Without those buttons one short action may stay beside the message.
    rerender(<Callout tone="info" title="Bug or new scope?" actions={<Button>Act</Button>} />);
    expect(actions()).not.toHaveClass("@max-xl/callout:basis-full");
    expect(document.querySelector('[data-slot="callout-controls"]')).toBeNull();
    rerender(<Callout tone="info" onDismiss={() => {}} title="Bug or new scope?" />);
    expect(actions()).toBeNull();
  });
  it.each([["default", "min-h-(--size-step-8)", "md"], ["compact", "min-h-(--size-step-7)", "sm"]] as const)("puts icon, actions and buttons on one centre line in %s density", (density, line, tile) => {
    render(<Callout tone="info" density={density} onDismiss={() => {}} title="Bug or new scope?" actions={<Button size="sm">Act</Button>} />);
    const header = document.querySelector('[data-slot="callout-header"]')!;
    expect(header).toHaveClass("items-start");
    const icon = header.querySelector('[data-slot="icon-tile"]')!;
    expect(icon).toHaveAttribute("data-size", tile);
    for (const cell of [icon.parentElement, header.querySelector('[data-slot="callout-actions"]'), header.querySelector('[data-slot="callout-controls"]')]) expect(cell).toHaveClass("items-center", line);
    expect(header.className + header.innerHTML).not.toMatch(/\[\d+px\]/);
  });
  it("lets an unbroken inline description break instead of overflowing", () => {
    render(<Callout tone="info" density="compact" description={"x".repeat(80)} />);
    expect(screen.getByText("x".repeat(80)).closest('[data-slot="callout-body"]')).toHaveClass("min-w-0", "break-words");
  });

  it("renders wrapping actions and an optional dismiss button with keyboard support", () => {
    const onDismiss = vi.fn();
    const onAction = vi.fn();
    render(<Callout title="Updates available" onDismiss={onDismiss} actions={<Button onPress={onAction}>Refresh</Button>} />);
    const dismiss = screen.getByRole("button", { name: "Dismiss message" });
    dismiss.focus();
    fireEvent.keyDown(dismiss, { key: "Enter" });
    fireEvent.keyUp(dismiss, { key: "Enter" });
    expect(onDismiss).toHaveBeenCalledOnce();
    const refresh = screen.getByRole("button", { name: "Refresh" });
    expect(refresh.parentElement).toHaveClass("flex-wrap", "justify-end");
    fireEvent.click(refresh);
    expect(onAction).toHaveBeenCalledOnce();
  });

  it("does not expose dismiss when no callback exists and can hide the icon", () => {
    render(<Callout icon={null}>Quiet context.</Callout>);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("status").querySelector("svg")).toBeNull();
  });
});

describe("Checklist", () => {
  it("announces all four states and counts only required items", () => {
    render(<Checklist summary={({ done, total }) => <span>{done}/{total}</span>} items={[
      { id: "loom", label: "Video walkthrough", state: "done" },
      { id: "preview", label: "Preview link", state: "missing", description: "Share a working preview." },
      { id: "qa", label: "QA", state: "blocked" },
      { id: "notes", label: "Release notes", state: "optional" },
    ]} />);
    expect(screen.getByText("1/3")).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "Requirements" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(4);
    for (const state of ["Done", "Missing", "Blocked", "Optional"]) {
      expect(within(list).getByRole("img", { name: state })).toHaveClass("size-(--size-step-4)");
    }
    expect(screen.getByText("Share a working preview.")).toBeInTheDocument();
  });

  it("uses real buttons and links for actions with unambiguous names", () => {
    const onAction = vi.fn();
    render(<Checklist items={[
      { id: "preview", label: "Preview link", state: "missing", actionLabel: "Add", onAction },
      { id: "evidence", label: "Evidence", state: "done", actionLabel: "Open", href: "/evidence" },
      { id: "qa", label: "QA", state: "blocked" },
    ]} />);
    const action = screen.getByRole("button", { name: "Add Preview link" });
    action.focus();
    fireEvent.keyDown(action, { key: " " });
    fireEvent.keyUp(action, { key: " " });
    expect(onAction).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "Open Evidence" })).toHaveAttribute("href", "/evidence");
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(screen.queryByText(/of .* ready/)).toBeNull();
  });

  it("renders no misleading progress for an empty list", () => {
    const { container } = render(<Checklist summary={({ done, total }) => <span>{done}/{total}</span>} items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});


describe("Callout disclosure", () => {
  it("starts compact, keeps progress in the header and toggles with Enter and Space", () => {
    render(<Callout collapsible title="Ready for QA Review — 2 to go" summary={<ChecklistProgress done={3} total={5} />}><p>Detail</p></Callout>);
    const trigger = screen.getByRole("button", { name: "Show details" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Detail")).toBeNull();
    expect(screen.getByText("3/5").closest('[data-slot="callout-header"]')).not.toBeNull();
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "Enter" }); fireEvent.keyUp(trigger, { key: "Enter" });
    expect(screen.getByRole("button", { name: "Hide details" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Detail")).toBeVisible();
    fireEvent.keyDown(trigger, { key: " " }); fireEvent.keyUp(trigger, { key: " " });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(document.getElementById(trigger.getAttribute("aria-controls")!)).not.toBeNull();
  });
  it("remembers disclosure only for the supplied viewer and requirement set", () => {
    const view = render(<Callout collapsible persistenceKey="viewer-a:qa" title="Requirements">Detail</Callout>);
    fireEvent.click(screen.getByRole("button", { name: "Show details" }));
    view.unmount();
    const next = render(<Callout collapsible persistenceKey="viewer-a:qa" title="Requirements">Detail</Callout>);
    expect(screen.getByRole("button", { name: "Hide details" })).toHaveAttribute("aria-expanded", "true");
    next.rerender(<Callout collapsible persistenceKey="viewer-b:qa" title="Requirements">Detail</Callout>);
    expect(screen.getByRole("button", { name: "Show details" })).toHaveAttribute("aria-expanded", "false");
  });
  it("works when storage is denied", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("Denied"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Denied"); });
    render(<Callout collapsible persistenceKey="private" title="Requirements">Detail</Callout>);
    fireEvent.click(screen.getByRole("button", { name: "Show details" }));
    expect(screen.getByText("Detail")).toBeVisible();
  });
});

describe("Checklist compact and grouped", () => {
  const make = (): ChecklistItem[] => [
    { id: "done", label: "Video walkthrough", state: "done" as const },
    ...Array.from({ length: 5 }, (_, i) => ({ id: String(i), label: `Item ${i}`, state: "missing" as const, onAction: vi.fn() })),
  ];
  it("compact chips go directly to actions, with three visible and an overflow disclosure", () => {
    const items = make(); const expand = vi.fn();
    render(<Checklist variant="compact" items={items} onShowAll={expand} />);
    expect(screen.queryByText("Video walkthrough")).toBeNull();
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    fireEvent.click(screen.getByRole("button", { name: "Add Item 0" }));
    expect(items[1]!.onAction).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Show 2 more requirements" }));
    expect(expand).toHaveBeenCalledOnce();
  });
  it("groups missing first and keeps done behind its own keyboard disclosure", () => {
    render(<Checklist grouped items={make()} />);
    expect(screen.getByRole("list", { name: "To do" })).toBeVisible();
    expect(screen.queryByText("Video walkthrough")).toBeNull();
    const done = screen.getByRole("button", { name: "1 done" });
    expect(done).toHaveAttribute("aria-expanded", "false");
    done.focus(); fireEvent.keyDown(done, { key: "Enter" }); fireEvent.keyUp(done, { key: "Enter" });
    expect(screen.getByText("Video walkthrough")).toBeVisible();
  });
  it("keeps optional conditions out of header progress", () => {
    expect(getChecklistSummary([...make(), { id: "optional", label: "Notes", state: "optional" }])).toEqual({ done: 1, total: 6 });
    render(<ChecklistProgress done={4} total={9} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "4");
    expect(screen.getByRole("progressbar").children).toHaveLength(9);
    expect(screen.getByRole("progressbar").querySelectorAll('[data-filled="true"]')).toHaveLength(4);
  });
});

describe("Callout polish", () => {
  it("wraps a summary below the title before squeezing the title in a narrow callout", () => {
    // basis-32 is the width the title claims before siblings wrap; min-w-0 still lets it shrink when alone.
    render(<Callout tone="warning" collapsible title="Ready for QA Review — 2 to go" summary={<span>2/4</span>} />);
    const title = document.querySelector('[data-slot="callout-header"] [id]')!;
    expect(title).toHaveClass("grow", "basis-32", "min-w-0");
    expect(title).not.toHaveClass("flex-1");
    expect(document.querySelector('[data-slot="callout-summary"]')).toHaveClass("@max-md/callout:basis-full");
  });
  it("detects order utilities without matching border utilities", () => {
    expect(hasOrderClass("border-t border-border-subtle")).toBe(false);
    expect(hasOrderClass("flex order-last")).toBe(true);
    expect(hasOrderClass("@max-sm/callout:order-last")).toBe(true);
  });
  it("lets the first-line cells size the header instead of a header minimum height", () => {
    render(<Callout tone="info" title="Bug or new scope?" />);
    expect(document.querySelector('[data-slot="callout-header"]')).not.toHaveClass("min-h-(--size-step-7)");
  });
  it("renders no summary box for a summary that renders nothing", () => {
    const { rerender } = render(<Callout tone="info" title="Ready" summary={() => <></>} />);
    expect(document.querySelector('[data-slot="callout-summary"]')).toBeNull();
    rerender(<Callout tone="info" title="Ready" summary={<>{null}{false}</>} />);
    expect(document.querySelector('[data-slot="callout-summary"]')).toBeNull();
    rerender(<Callout tone="info" title="Ready" summary={() => ""} />);
    expect(document.querySelector('[data-slot="callout-summary"]')).toBeNull();
  });
  it("collapses the summary box when a summary component renders nothing", () => {
    function Nothing() { return null; }
    render(<Callout tone="info" title="Ready" summary={<Nothing />} />);
    const summary = document.querySelector('[data-slot="callout-summary"]')!;
    expect(summary).toBeEmptyDOMElement();
    expect(summary).toHaveClass("empty:hidden");
  });
});

describe("Callout labels", () => {
  it("keeps the English defaults", () => {
    render(<Callout title="Heads up" collapsible onDismiss={() => {}}>Body</Callout>);
    fireEvent.click(screen.getByRole("button", { name: "Show details" }));
    expect(screen.getByRole("button", { name: "Hide details" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Dismiss message" })).toBeVisible();
  });
  it("renders the overridden labels", () => {
    render(<Callout title="Let op" collapsible onDismiss={() => {}} expandLabel="Toon details" collapseLabel="Verberg details" dismissLabel="Bericht sluiten">Inhoud</Callout>);
    expect(screen.getByRole("button", { name: "Bericht sluiten" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "Dismiss message" })).toBeNull();
    const disclosure = screen.getByRole("button", { name: "Toon details" });
    expect(disclosure).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(disclosure);
    expect(screen.getByRole("button", { name: "Verberg details" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.queryByRole("button", { name: "Hide details" })).toBeNull();
  });
});

describe("Callout layout=\"banner\"", () => {
  const banner = (props: Partial<Parameters<typeof Callout>[0]> = {}) => render(
    <Callout layout="banner" tone="warning" density="compact" collapsible title="Viewing as Petra" summary={<Badge size="sm">View only</Badge>} description="Changes are blocked." actions={<><Button variant="outline" size="sm">Allow changes</Button><Button size="sm">Back</Button></>} {...props} />,
  );

  it("defaults to the stack layout, where the title takes the free width", () => {
    render(<Callout tone="info" title="Stack">Body</Callout>);
    expect(screen.getByRole("status")).toHaveAttribute("data-layout", "stack");
    expect(screen.getByText("Stack")).toHaveClass("grow");
  });

  it("keeps title and summary together at the start, in the same card as every callout", () => {
    banner();
    const message = screen.getByRole("status", { name: "Viewing as Petra" });
    expect(message).toHaveAttribute("data-layout", "banner");
    expect(message).toHaveClass("bg-background-raised", "p-3");
    const title = screen.getByText("Viewing as Petra");
    expect(title).not.toHaveClass("grow");
    expect(title.nextElementSibling).toHaveAttribute("data-slot", "callout-summary");
    expect(title.nextElementSibling).toHaveTextContent("View only");
  });

  it("hides the empty details panel while collapsed", () => {
    banner();
    const panel = document.querySelector('[data-slot="callout-panel"]')!;
    expect(panel).toBeEmptyDOMElement();
    expect(panel).toHaveClass("empty:hidden");
    expect(screen.getByRole("button", { name: "Show details" })).toHaveAttribute("aria-controls", panel.id);
  });

  it.each([["compact", "@xl/callout:ps-(--size-step-8)"], ["default", "@xl/callout:ps-(--size-step-11)"]] as const)("lines the open details up with the title in %s density", (density, indent) => {
    banner({ defaultExpanded: true, density });
    const panel = document.querySelector('[data-slot="callout-panel"]')!;
    expect(panel).toHaveTextContent("Changes are blocked.");
    expect(panel).toHaveClass(indent);
  });

  it("does not indent the details without an icon", () => {
    banner({ defaultExpanded: true, icon: null });
    expect(document.querySelector('[data-slot="callout-panel"]')!.className).not.toContain("ps-");
  });
});

describe("Callout padding", () => {
  it.each([
    ["default stack", {}, "p-4"],
    ["compact stack", { density: "compact" }, "p-3"],
    ["banner", { layout: "banner" }, "p-3"],
  ] as const)("is the same on all four sides: %s", (_name, props, padding) => {
    render(<Callout tone="info" title="We plan this shipment with the carrier." {...props} />);
    const message = screen.getByRole("status");
    expect(message).toHaveClass(padding);
    expect(message.className).not.toMatch(/(^|\s)p[xytbse]-/);
  });

  it("centres one line of text on the icon, and lets a title with text below it start at the top", () => {
    const oneLine = "py-[calc((var(--size-step-8)-1lh)/2)]";
    const { rerender } = render(<Callout tone="info" title="Preview link saved." />);
    expect(screen.getByText("Preview link saved.")).toHaveClass(oneLine);
    rerender(<Callout tone="info" description="Preview link saved." />);
    expect(document.querySelector('[data-slot="callout-body"]')).toHaveClass(oneLine);
    rerender(<Callout tone="info" title="Preview link saved.">Share it with the client.</Callout>);
    expect(screen.getByText("Preview link saved.")).not.toHaveClass(oneLine);
    expect(document.querySelector('[data-slot="callout-message"]')).toHaveClass("gap-0.5");
  });
});
