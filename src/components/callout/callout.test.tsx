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
    for (const surface of ["background-canvas", "info-subtle", "success-subtle", "warning-subtle", "destructive-subtle"]) {
      for (const text of ["foreground", "foreground-secondary", "foreground-tertiary"]) {
        expect(contrastRatio(solid(text, surface), solid(surface)), `${text} on ${surface}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
  it.each([
    ["neutral", "status", "info", "bg-background-canvas"],
    ["info", "status", "info", "bg-info-subtle"],
    ["success", "status", "circle-check", "bg-success-subtle"],
    ["warning", "status", "triangle-alert", "bg-warning-subtle"],
    ["danger", "alert", "octagon-alert", "bg-destructive-subtle"],
  ] as const)("uses the %s role, icon and theme-aware surface", (tone, role, icon, surface) => {
    render(<Callout tone={tone} title="Transition requirements">Review the missing fields.</Callout>);
    const message = screen.getByRole(role, { name: "Transition requirements" });
    expect(message).toHaveAttribute("data-tone", tone);
    expect(message).toHaveClass(surface, "rounded-card", "border");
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
    expect(title).toHaveClass("min-w-0", "grow", "break-words");
  });
  it("keeps DOM order equal to visual order: title, actions, collapse, dismiss", () => {
    render(<Callout tone="info" collapsible onDismiss={() => {}} title="Bug or new scope?" actions={<><Button variant="secondary">Not now</Button><Button>Review</Button></>} />);
    const header = document.querySelector('[data-slot="callout-header"]')!;
    const title = header.querySelector("[id]")!;
    const controls = header.querySelector('[data-slot="callout-controls"]')!;
    expect(controls.parentElement).toBe(header);
    expect(title.compareDocumentPosition(controls) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(controls as HTMLElement).getAllByRole("button").map((b) => b.getAttribute("aria-label") ?? b.textContent)).toEqual(["Not now", "Review", "Show details", "Dismiss message"]);
    expect(controls.firstElementChild).toHaveAttribute("data-slot", "callout-actions");
    expect(hasOrderClass(`${header.className} ${controls.className}`)).toBe(false);
  });
  it("sends the whole controls wrapper to its own row only when actions exist", () => {
    const { rerender } = render(<Callout tone="info" collapsible onDismiss={() => {}} title="Bug or new scope?" actions={<Button>Act</Button>} />);
    const controls = () => document.querySelector('[data-slot="callout-controls"]')!;
    expect(document.querySelector('[data-slot="callout-header"]')!.className).toMatch(/flex-wrap/);
    expect(controls()).toHaveClass("shrink-0", "@max-sm/callout:basis-full", "flex-wrap", "justify-end");
    rerender(<Callout tone="info" collapsible onDismiss={() => {}} title="Bug or new scope?" />);
    expect(controls().className).not.toMatch(/basis-full/);
    rerender(<Callout tone="info" onDismiss={() => {}} title="Bug or new scope?" />);
    expect(controls().className).not.toMatch(/basis-full/);
    rerender(<Callout tone="info" title="Bug or new scope?" />);
    expect(document.querySelector('[data-slot="callout-controls"]')).toBeNull();
  });
  it("aligns the icon and controls to the first title line and keeps a token minimum title width", () => {
    render(<Callout tone="info" onDismiss={() => {}} title="Bug or new scope?" />);
    const header = document.querySelector('[data-slot="callout-header"]')!;
    expect(header).toHaveClass("items-start");
    expect(header.querySelector(".lucide-info")!.parentElement).toHaveClass("h-(--size-step-7)", "items-center");
    expect(header.querySelector("[id]")).toHaveClass("py-1", "@sm/callout:min-w-(--size-step-40)");
    expect(screen.getByRole("button", { name: "Dismiss message" }).parentElement).toHaveClass("h-(--size-step-7)", "items-center");
    expect(header.className + header.innerHTML).not.toMatch(/\[\d+px\]/);
  });
  it("lets an unbroken inline description break instead of overflowing", () => {
    render(<Callout tone="info" density="compact" description={"x".repeat(80)} />);
    expect(screen.getByText("x".repeat(80))).toHaveClass("min-w-0", "grow", "break-words");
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
    expect(title).toHaveClass("grow", "basis-32", "min-w-0", "@sm/callout:min-w-(--size-step-40)");
    expect(title).not.toHaveClass("flex-1");
    cleanup();
    render(<Callout tone="info" description="Saved a minute ago" />);
    expect(screen.getByText("Saved a minute ago")).toHaveClass("grow", "basis-32", "min-w-0");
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

  it("defaults to the stack layout so existing callouts keep their geometry", () => {
    render(<Callout tone="info" title="Stack">Body</Callout>);
    const message = screen.getByRole("status");
    expect(message).toHaveAttribute("data-layout", "stack");
    expect(message).toHaveClass("p-4");
    expect(message.querySelector('[data-slot="callout-lead"]')).toBeNull();
  });

  it("keeps icon, title and summary together at the start and centres the row", () => {
    banner();
    const message = screen.getByRole("status", { name: "Viewing as Petra" });
    expect(message).toHaveAttribute("data-layout", "banner");
    const header = message.querySelector('[data-slot="callout-header"]')!;
    expect(header).toHaveClass("items-center", "justify-between");
    const lead = header.querySelector('[data-slot="callout-lead"]')!;
    expect(lead).toHaveClass("items-center", "grow", "min-h-control-height-sm");
    expect(lead.querySelector(".lucide-triangle-alert")).not.toBeNull();
    expect(within(lead as HTMLElement).getByText("Viewing as Petra")).not.toHaveClass("grow");
    expect(lead.querySelector('[data-slot="callout-summary"]')).toHaveTextContent("View only");
  });

  it("groups actions, then the details toggle, then dismiss at the end in DOM order", () => {
    banner({ onDismiss: () => {} });
    const controls = document.querySelector('[data-slot="callout-controls"]')!;
    expect(controls.parentElement).toHaveAttribute("data-slot", "callout-header");
    expect(controls).toHaveClass("items-center", "min-h-control-height-sm");
    expect(within(controls as HTMLElement).getAllByRole("button").map((b) => b.getAttribute("aria-label") ?? b.textContent)).toEqual(["Allow changes", "Back", "Show details", "Dismiss message"]);
    const lead = document.querySelector('[data-slot="callout-lead"]')!;
    expect(lead.compareDocumentPosition(controls) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("uses balanced padding and hides the empty details panel while collapsed", () => {
    banner();
    const message = screen.getByRole("status");
    expect(message).toHaveClass("px-3", "py-2", "flex", "flex-col");
    const panel = message.querySelector('[data-slot="callout-panel"]')!;
    expect(panel).toBeEmptyDOMElement();
    expect(panel).toHaveClass("empty:hidden");
    expect(screen.getByRole("button", { name: "Show details" })).toHaveAttribute("aria-controls", panel.id);
  });

  it("aligns the expanded details with the title when there is an icon", () => {
    banner({ defaultExpanded: true });
    const panel = document.querySelector('[data-slot="callout-panel"]')!;
    expect(panel).toHaveTextContent("Changes are blocked.");
    expect(panel).toHaveClass("ps-(--size-step-6)");
  });

  it("does not indent the details without an icon", () => {
    banner({ defaultExpanded: true, icon: null });
    expect(document.querySelector('[data-slot="callout-panel"]')).not.toHaveClass("ps-(--size-step-6)");
  });

  it("shows a title-free description inline in the lead", () => {
    render(<Callout layout="banner" tone="info" description="Maintenance tonight at 22:00." actions={<Button size="sm">Details</Button>} />);
    const lead = document.querySelector('[data-slot="callout-lead"]')!;
    expect(lead).toHaveTextContent("Maintenance tonight at 22:00.");
    expect(document.querySelector('[data-slot="callout-panel"]')).toBeNull();
  });

  it("uses the default density padding when not compact", () => {
    banner({ density: "default" });
    expect(screen.getByRole("status")).toHaveClass("px-4", "py-3");
  });
});

describe("Callout badge contrast", () => {
  it.each(["info", "success", "warning", "danger"] as const)("outlines neutral soft badges on the %s tint", (tone) => {
    render(<Callout tone={tone} title="Tinted" summary={<Badge size="sm">View only</Badge>} />);
    expect(document.querySelector('[data-slot="callout"]')!.className).toContain("[&_[data-slot=badge][data-tone=neutral][data-variant=soft]]:border-border");
  });
  it("leaves badges alone on the neutral surface", () => {
    render(<Callout tone="neutral" title="Plain" summary={<Badge size="sm">View only</Badge>} />);
    expect(document.querySelector('[data-slot="callout"]')!.className).not.toContain("data-slot=badge");
  });
});

describe("Callout padding without controls", () => {
  const header = () => document.querySelector('[data-slot="callout-header"]')!;
  const icon = () => header().querySelector(".lucide-info")!.parentElement!;

  it("gives a title-only callout the same space above and below the text as beside it", () => {
    render(<Callout tone="info" title="We plan this shipment with the carrier." />);
    const message = screen.getByRole("status");
    // The same p-4 on all four sides, and no control-height rows adding extra space vertically.
    expect(message).toHaveClass("p-4");
    expect(message.className).not.toMatch(/\bp[xy]-/);
    const title = screen.getByText("We plan this shipment with the carrier.");
    expect(title).not.toHaveClass("py-1");
    expect(icon()).toHaveClass("h-(--size-step-5)");
    expect(icon()).not.toHaveClass("h-(--size-step-7)");
    expect(document.querySelector('[data-slot="callout-panel"]')).toHaveClass("empty:hidden");
  });

  it("keeps the same padding with a description, and a small gap under the title", () => {
    render(<Callout tone="warning" title="Requirements missing">Complete the handoff.</Callout>);
    expect(screen.getByRole("status")).toHaveClass("p-4");
    expect(screen.getByText("Requirements missing")).not.toHaveClass("py-1");
    expect(document.querySelector('[data-slot="callout-panel"]')).toHaveClass("pt-1");
  });

  it("applies to a callout without a title too", () => {
    render(<Callout tone="info" description="Preview link saved." />);
    expect(screen.getByText("Preview link saved.")).not.toHaveClass("py-1");
    expect(icon()).toHaveClass("h-(--size-step-5)");
  });

  it.each([
    ["actions", { actions: <Button size="sm">Open</Button> }],
    ["a dismiss button", { onDismiss: () => {} }],
    ["a details toggle", { collapsible: true, children: "Details" }],
    ["a summary", { summary: <Badge size="sm">View only</Badge> }],
  ] as const)("keeps the control-height rows when there is %s, so text lines up with the controls", (_name, props) => {
    render(<Callout tone="info" title="Bug or new scope?" {...props} />);
    expect(screen.getByText("Bug or new scope?")).toHaveClass("py-1");
    expect(icon()).toHaveClass("h-(--size-step-7)");
  });

  it("leaves compact density as it was", () => {
    render(<Callout tone="info" density="compact" title="Saved." />);
    expect(screen.getByRole("status")).toHaveClass("px-3", "py-1.5");
    expect(screen.getByText("Saved.")).toHaveClass("py-1");
    expect(icon()).toHaveClass("h-(--size-step-7)");
  });

  it("leaves the banner layout as it was", () => {
    render(<Callout layout="banner" tone="info" title="Viewing as Petra" />);
    expect(screen.getByRole("status")).toHaveClass("px-4", "py-3");
  });
});
