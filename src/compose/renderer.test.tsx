// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { manifest as publishedManifest } from "../manifest";
import type { AgentCommand } from "../agent/types";
import type { KitManifest, ManifestComponent } from "../manifest/types";
import { validateCommand } from "../agent/validate-command";
import { AgentBridge, kit, useAgentTarget } from "../agent/bridge";
import { KitRenderer } from "./renderer";
import { componentMap } from "./component-map";
import { editorComponentMap } from "./editor-component-map";
import { specFromCandidate, validateSpec } from "./validate-spec";
import type { PageSpec, SpecAction, SpecElement } from "./types";

afterEach(cleanup);

function entry(name: string, overrides: Partial<ManifestComponent> = {}): ManifestComponent {
  return { name, slug: name.toLowerCase(), status: "beta", category: "layout", import: "test/app", description: "Test component", whenToUse: ["Tests"], whenNotToUse: ["Production"], props: { type: "object", properties: { children: { "x-kit": "node" }, title: { type: "string" }, count: { type: "number" } }, additionalProperties: false }, slots: ["children"], events: [], actions: [], candidates: [], readiness: "composable", unsupported: [], ...overrides };
}
const testManifest: KitManifest = { kitVersion: "0.1.0", schemaVersion: 1, components: [entry("Frame"), entry("Text", { slots: [], props: { type: "object", properties: { title: { type: "string" } }, required: ["title"], additionalProperties: false } }), entry("Action", { events: [{ name: "onPress" }], actions: [{ name: "tabs.select", args: { type: "object", properties: { key: { type: "string" } }, required: ["key"], additionalProperties: false }, kind: "view", risk: "low", reversible: true, describe: "Select the tab" }] })] };
const testComponents = {
  Frame: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  Text: ({ title }: { title: string }) => <span>{title}</span>,
  Action: ({ title, onPress }: { title?: string; onPress?: () => void }) => <span role="button" tabIndex={0} onClick={onPress}>{title}</span>,
};
function page(elements: Record<string, SpecElement>, root = "root", source = testManifest): PageSpec {
  return { kitVersion: source.kitVersion, schemaVersion: 1, root, elements };
}
const textNode = (title: unknown): SpecElement => ({ type: "Text", props: { title } });

describe("KitRenderer", () => {
  it("lets an application localize the entire status fallback and diagnostics", () => {
    render(<KitRenderer spec={null} renderPlaceholder={(type, diagnostics) => <p role="status" aria-label="Weergavefout">Kan {type} niet tonen ({diagnostics.length})</p>} />);
    expect(screen.getByRole("status", { name: "Weergavefout" })).toHaveTextContent("Kan page niet tonen (1)");
    expect(screen.queryByText(/Can't render/)).toBeNull();
  });

  it("renders cursor navigation from the published component registry without an inferred count", () => {
    render(<KitRenderer manifest={publishedManifest} spec={{ kitVersion: publishedManifest.kitVersion, schemaVersion: 1, root: "cursor", elements: { cursor: { type: "CursorPagination", props: { hasPrevious: false, hasNext: true, summary: "20 gaps in this window" } } } }} />);
    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous results" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next results" })).not.toBeDisabled();
    expect(screen.getByText("20 gaps in this window")).toBeInTheDocument();
  });
  it("still shows a saved page with a part that validateSpec refuses for what it misses", () => {
    const spec = page({ root: { type: "TextField", props: { placeholder: "Search" } } }, "root", publishedManifest);
    expect(validateSpec(publishedManifest, spec)).toMatchObject({ ok: false, errors: [{ code: "incomplete" }] });
    render(<KitRenderer manifest={publishedManifest} spec={spec} />);
    expect(screen.getByPlaceholderText("Search")).toBeInTheDocument();
  });

  it("renders draft status from the published component registry", () => {
    render(<KitRenderer manifest={publishedManifest} spec={{ kitVersion: publishedManifest.kitVersion, schemaVersion: 1, root: "draft", elements: { draft: { type: "DraftStatus", props: { status: "offline" } } } }} />);
    expect(screen.getByRole("status")).toHaveTextContent("Offline · retrying");
  });
  it("registers every published runtime component, with explicit model/editor exclusions", () => {
    // Option is a type, and Status needs the set of an app's own `defineStatuses`, which a JSON page cannot carry.
    const expectedCore = new Set(publishedManifest.components.filter((entry) => entry.import === "@revido/kit" && !["Option", "Status"].includes(entry.name)).map((entry) => entry.name));
    const expectedEditors = new Set(publishedManifest.components.filter((entry) => entry.import === "@revido/kit/editor").map((entry) => entry.name));
    expect(Object.keys(componentMap).sort()).toEqual([...expectedCore].sort());
    expect(Object.keys(editorComponentMap).sort()).toEqual([...expectedEditors].sort());
  });

  it("renders the published InlineAddRow candidate as a usable registered component", () => {
    const component = publishedManifest.components.find((entry) => entry.name === "InlineAddRow")!;
    const candidate = component.candidates.find((entry) => !entry.unsupported)!;
    const onAction = vi.fn();
    render(<KitRenderer spec={specFromCandidate(publishedManifest, candidate)} onAction={onAction} />);
    const trigger = screen.getByRole("button", { name: String(candidate.element.props.label) });
    expect(trigger.closest('[data-slot="inline-add-row"]')).toBeVisible();
    fireEvent.click(trigger);
    expect(screen.queryByText(/Can't render/)).not.toBeInTheDocument();
    expect(onAction).not.toHaveBeenCalled();
  });

  it("renders the published core components with literal content and named icons", () => {
    render(<KitRenderer spec={page({ root: { type: "Card", props: {}, children: ["button", "icon"] }, button: { type: "Button", props: { children: "Save" } }, icon: { type: "Icon", props: { name: "inbox", label: "Inbox" } } }, "root", publishedManifest)} />);
    expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("data-slot", "button");
    expect(screen.getByRole("img", { name: "Inbox" })).toHaveAttribute("data-slot", "icon");
  });

  it("renders GroupedBarChart values from a manifest-validated JSON spec", () => {
    render(<KitRenderer manifest={publishedManifest} spec={{ kitVersion: publishedManifest.kitVersion, schemaVersion: 1, root: "chart", elements: { chart: { type: "GroupedBarChart", props: { "aria-label": "Revenue and profit", data: [{ label: "Oct", values: { revenue: 1200, profit: 300 } }], series: [{ id: "revenue", label: "Revenue" }, { id: "profit", label: "Profit" }] } } } }} />);
    expect(screen.getByRole("cell", { name: "1,200" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "300" })).toBeInTheDocument();
  });

  it("renders named slots as registered element references", () => {
    render(<KitRenderer spec={page({ root: { type: "ViewToolbar", props: { "aria-label": "Tools" }, slots: { actions: "action" } }, action: { type: "Button", props: { children: "Create" } } }, "root", publishedManifest)} />);
    expect(screen.getByRole("button", { name: "Create" })).toBeVisible();
  });

  it("loads a fixed optional editor entry when an editor node is rendered", async () => {
    render(<KitRenderer spec={page({ root: { type: "EditorReadOnly", props: { markdown: "Ready for **review**." } } }, "root", publishedManifest)} components={{ ...componentMap, ...editorComponentMap }} />);
    expect(await screen.findByText("review")).toBeVisible();
    expect(screen.getByText("review").tagName).toBe("STRONG");
  });

  it("requires the optional editor registry instead of resolving editor peers from core composition", () => {
    render(<KitRenderer spec={page({ root: { type: "EditorReadOnly", props: { markdown: "Ready" } } }, "root", publishedManifest)} />);
    expect(screen.getByText(/optional editor registration/i)).toBeVisible();
    expect(Object.hasOwn(componentMap, "Editor")).toBe(false);
    expect(Object.hasOwn(componentMap, "EditorReadOnly")).toBe(false);
  });

  it("resolves nested bindings and re-renders when data and state change", () => {
    const spec = page({ root: { type: "Frame", props: {}, children: ["data", "state"] }, data: textNode({ $data: "record.title" }), state: textNode({ $state: "title" }) });
    const { rerender } = render(<KitRenderer spec={spec} manifest={testManifest} components={testComponents} data={{ record: { title: "Draft" } }} state={{ title: "Open" }} />);
    expect(screen.getByText("Draft")).toBeVisible();
    expect(screen.getByText("Open")).toBeVisible();
    rerender(<KitRenderer spec={spec} manifest={testManifest} components={testComponents} data={{ record: { title: "Published" } }} state={{ title: "Closed" }} />);
    expect(screen.getByText("Published")).toBeVisible();
    expect(screen.queryByText("Draft")).not.toBeInTheDocument();
  });

  it("shows missing bindings while retaining valid siblings", () => {
    render(<KitRenderer spec={page({ root: { type: "Frame", props: {}, children: ["good", "bad"] }, good: textNode("Ready"), bad: textNode({ $data: "missing.title" }) })} manifest={testManifest} components={testComponents} data={{}} />);
    expect(screen.getByText("Ready")).toBeVisible();
    expect(screen.getByText("Can't render Text")).toBeVisible();
    expect(screen.getByText(/Missing binding missing.title/)).toBeVisible();
  });

  it("validates the resolved prop against the schema", () => {
    render(<KitRenderer spec={page({ root: textNode({ $data: "title" }) })} manifest={testManifest} components={testComponents} data={{ title: 42 }} />);
    expect(screen.getByText("Can't render Text")).toBeVisible();
    expect(screen.getByText(/string/i)).toBeVisible();
  });

  it("treats binding-looking data as literal values and validates its resolved shape", () => {
    render(<KitRenderer spec={page({ root: textNode({ $data: "payload" }) })} manifest={testManifest} components={testComponents} data={{ payload: { $state: "untrusted" } }} />);
    expect(screen.getByText("Can't render Text")).toBeVisible();
    expect(screen.getByText(/string/i)).toBeVisible();
  });

  it("renders malformed and unknown branches progressively", () => {
    const spec = page({ root: { type: "Frame", props: {}, children: ["good", "bad", "unknown", "missing"] }, good: textNode("Ready"), bad: textNode(42), unknown: { type: "NewFromFuture", props: {} } });
    const { rerender } = render(<KitRenderer spec={spec} manifest={testManifest} components={testComponents} />);
    expect(screen.getByText("Ready")).toBeVisible();
    expect(screen.getByText("Can't render Text")).toBeVisible();
    expect(screen.getByText("Can't render NewFromFuture")).toBeVisible();
    expect(screen.getByText(/Can't render missing/)).toBeVisible();
    spec.elements.bad = textNode("Arrived");
    spec.elements.unknown = textNode("Now registered");
    spec.elements.missing = textNode("Complete");
    rerender(<KitRenderer spec={spec} manifest={testManifest} components={testComponents} />);
    expect(screen.getByText("Arrived")).toBeVisible();
    expect(screen.queryByText(/Can't render/)).not.toBeInTheDocument();
  });

  it("renders valid siblings when a node has a missing props envelope", () => {
    const spec = { ...page({ root: { type: "Frame", props: {}, children: ["good", "bad"] }, good: textNode("Ready") }), elements: { root: { type: "Frame", props: {}, children: ["good", "bad"] }, good: textNode("Ready"), bad: { type: "Text" } } };
    render(<KitRenderer spec={spec} manifest={testManifest} components={testComponents} />);
    expect(screen.getByText("Ready")).toBeVisible();
    expect(screen.getByText("Can't render Text")).toBeVisible();
  });

  it("requires manifest registration even when the app supplies a component", () => {
    const component = vi.fn(() => <span>Executed</span>);
    render(<KitRenderer spec={page({ root: { type: "Unregistered", props: {} } })} manifest={testManifest} components={{ Unregistered: component }} />);
    expect(screen.getByText("Can't render Unregistered")).toBeVisible();
    expect(component).not.toHaveBeenCalled();
  });

  it("requires an explicit own component entry and rejects prototype names", () => {
    render(<KitRenderer spec={page({ root: { type: "Frame", props: {}, children: ["text", "unsafe"] }, text: textNode("Absent map"), unsafe: { type: "constructor", props: {} } })} manifest={testManifest} components={{ Frame: testComponents.Frame }} />);
    expect(screen.getByText("Can't render Text")).toBeVisible();
    expect(screen.getByText("Can't render constructor")).toBeVisible();
    expect(screen.queryByText("Absent map")).not.toBeInTheDocument();
  });

  it("shows an upgrade message for a newer Kit version", () => {
    render(<KitRenderer spec={{ ...page({ root: textNode("Future") }), kitVersion: "999.0.0" }} manifest={testManifest} components={testComponents} />);
    expect(screen.getByText("Can't render Text")).toBeVisible();
    expect(screen.getByText(/999.0.0/)).toBeVisible();
    expect(screen.queryByText("Future")).not.toBeInTheDocument();
  });

  it("strips DOM escape props and every on* key before passing props to a component", () => {
    const component = vi.fn(({ title }: { title?: string }) => <span>{title}</span>);
    const props = { title: "Safe", dangerouslySetInnerHTML: { __html: "<b>Injected</b>" }, ref: "ref", key: "key", suppressHydrationWarning: true, suppressContentEditableWarning: true, is: "script", nonce: "secret", onClick: "run", ONcustom: "run" };
    render(<KitRenderer spec={page({ root: { type: "Text", props } })} manifest={testManifest} components={{ Text: component }} />);
    expect(screen.getByText("Safe")).toBeVisible();
    expect(component.mock.calls[0]?.[0]).toEqual({ title: "Safe" });
    expect(screen.queryByText("Injected")).not.toBeInTheDocument();
  });

  it.each(["nonce", "ref", "key", "is", "dangerouslySetInnerHTML", "suppressHydrationWarning", "suppressContentEditableWarning", "onPress", "ONcustom"])("does not install the blocked named slot %s from an app manifest", (slot) => {
    const Trap = vi.fn(({ title }: { title?: string }) => <span>{title}</span>);
    const source: KitManifest = { ...testManifest, components: [...testManifest.components, entry("SlotTrap", { slots: [slot], props: { type: "object", properties: { title: { type: "string" }, [slot]: { "x-kit": "node" } }, additionalProperties: false } })] };
    render(<KitRenderer spec={page({ root: { type: "SlotTrap", props: { title: "Safe" }, slots: { [slot]: "child" } }, child: textNode("Unsafe slot") })} manifest={source} components={{ SlotTrap: Trap, Text: testComponents.Text }} />);
    expect(Trap.mock.calls[0]?.[0] ?? {}).not.toHaveProperty(slot);
  });

  it("does not invoke spec accessors and rejects bound nested prototype objects", () => {
    const getter = vi.fn(() => "Executed");
    const props = Object.defineProperty({}, "title", { enumerable: true, get: getter });
    const { rerender } = render(<KitRenderer spec={page({ root: { type: "Text", props } })} manifest={testManifest} components={testComponents} />);
    expect(screen.getByText("Can't render Text")).toBeVisible();
    expect(getter).not.toHaveBeenCalled();
    rerender(<KitRenderer spec={page({ root: textNode({ $data: "payload" }) })} manifest={testManifest} components={testComponents} data={{ payload: JSON.parse('{"constructor":{"polluted":true}}') }} />);
    expect(screen.getByText("Can't render Text")).toBeVisible();
    expect({}).not.toHaveProperty("polluted");
  });

  it("dispatches a complete step-2 command with resolved action bindings", () => {
    const onAction = vi.fn();
    const actor: AgentCommand["actor"] = { kind: "agent", id: "rev", name: "Rev" };
    const action = { action: "tabs.select", args: { key: { $state: "next" } }, target: { view: { $data: "view" } } as unknown as AgentCommand["target"], actor, baseVersion: 3 };
    render(<KitRenderer spec={page({ root: { type: "Action", props: { title: "Select" }, on: { onPress: action } } })} manifest={testManifest} components={testComponents} data={{ view: "tabs" }} state={{ next: "details" }} onAction={onAction} />);
    fireEvent.click(screen.getByRole("button", { name: "Select" }));
    const command = onAction.mock.calls[0]?.[0];
    expect(command).toMatchObject({ action: "tabs.select", args: { key: "details" }, target: { view: "tabs" }, actor, baseVersion: 3, kitVersion: testManifest.kitVersion, schemaVersion: 1 });
    expect(validateCommand(testManifest, command).ok).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Select" }));
    expect(onAction.mock.calls[1]?.[0].id).not.toBe(command.id);
    expect(onAction.mock.calls[1]?.[0].idempotencyKey).not.toBe(command.idempotencyKey);
  });

  it("dispatches to injected actions with a user actor and prefers onAction when provided", () => {
    const handler = vi.fn();
    const onAction = vi.fn();
    const spec = page({ root: { type: "Action", props: { title: "Select" }, on: { onPress: { action: "tabs.select", args: { key: "details" }, target: { view: "tabs" } } } } });
    const { rerender } = render(<KitRenderer spec={spec} manifest={testManifest} components={testComponents} actions={{ "tabs.select": handler }} />);
    fireEvent.click(screen.getByRole("button", { name: "Select" }));
    expect(handler.mock.calls[0]?.[0].actor).toEqual({ kind: "user", id: "kit-renderer", name: "Kit renderer" });
    rerender(<KitRenderer spec={spec} manifest={testManifest} components={testComponents} actions={{ "tabs.select": handler }} onAction={onAction} />);
    fireEvent.click(screen.getByRole("button", { name: "Select" }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("passes dispatched commands through the application's AgentBridge trust policy", async () => {
    const handler = vi.fn();
    const onResult = vi.fn();
    function Target() {
      useAgentTarget("Action", "tabs", { target: { view: "tabs" }, actions: { "tabs.select": handler } });
      return null;
    }
    const spec = page({ root: { type: "Action", props: { title: "Select" }, on: { onPress: { action: "tabs.select", args: { key: "next" }, target: { view: "tabs" } } } } });
    render(<AgentBridge manifest={testManifest} policy={{ actions: { "tabs.select": "deny" } }} onResult={onResult}><Target /><KitRenderer spec={spec} manifest={testManifest} components={testComponents} onAction={kit.agent.run} /></AgentBridge>);
    fireEvent.click(screen.getByRole("button", { name: "Select" }));
    await waitFor(() => expect(onResult).toHaveBeenCalled());
    expect(onResult.mock.calls[0]?.[1]).toMatchObject({ status: "rejected", reason: "policy_denied" });
    expect(handler).not.toHaveBeenCalled();
  });

  it("allows a declared button event to dispatch another registered component's action", () => {
    const onAction = vi.fn();
    const source: KitManifest = { ...testManifest, components: [...testManifest.components, entry("Trigger", { events: [{ name: "onPress" }], actions: [] })] };
    render(<KitRenderer spec={page({ root: { type: "Trigger", props: { title: "Go" }, on: { onPress: { action: "tabs.select", args: { key: "next" }, target: { view: "tabs" } } } } })} manifest={source} components={{ ...testComponents, Trigger: testComponents.Action }} onAction={onAction} />);
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(validateCommand(source, onAction.mock.calls[0]?.[0]).ok).toBe(true);
  });

  it("does not dispatch invalid resolved actions or undeclared events", () => {
    const handler = vi.fn();
    const { rerender } = render(<KitRenderer spec={page({ root: { type: "Action", props: { title: "Select" }, on: { onPress: { action: "tabs.select", args: { key: { $data: "bad" } }, target: { view: "tabs" } } } } })} manifest={testManifest} components={testComponents} data={{ bad: 42 }} onAction={handler} />);
    expect(screen.getByText("Can't render Action")).toBeVisible();
    expect(handler).not.toHaveBeenCalled();
    rerender(<KitRenderer spec={page({ root: { type: "Action", props: { title: "Select" }, on: { onClick: { action: "tabs.select", args: { key: "next" }, target: { view: "tabs" } } } } })} manifest={testManifest} components={testComponents} onAction={handler} />);
    expect(screen.getByText("Can't render Action")).toBeVisible();
    expect(handler).not.toHaveBeenCalled();
  });

  it("keeps an undeclared event error on its source when a sibling id matches the dotted error path", () => {
    const onAction = vi.fn();
    const spec = page({
      root: { type: "Card", props: {}, children: ["a", "a.on.onClick"] },
      a: { type: "Button", props: { children: "Forbidden source" }, on: { onClick: { action: "tabs.select", args: { key: "next" }, target: { view: "tabs" } } } },
      "a.on.onClick": { type: "Badge", props: { children: "Valid dotted sibling" } },
    }, "root", publishedManifest);
    render(<KitRenderer spec={spec} onAction={onAction} />);
    const forbiddenButton = screen.queryByRole("button", { name: "Forbidden source" });
    if (forbiddenButton) fireEvent.click(forbiddenButton);
    expect(onAction).not.toHaveBeenCalled();
    expect(screen.getByText("Can't render Button")).toBeVisible();
    expect(screen.getByText(/Unknown Button event onClick/)).toBeVisible();
    expect(screen.getByText("Valid dotted sibling")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Forbidden source" })).not.toBeInTheDocument();
  });

  it("requires literal action names and graph references before resolving data", () => {
    const onAction = vi.fn();
    const action = { action: { $data: "action" }, args: { key: "next" }, target: { view: "tabs" } };
    const { rerender } = render(<KitRenderer spec={page({ root: { type: "Action", props: { title: "Select" }, on: { onPress: action as unknown as SpecAction } } })} manifest={testManifest} components={testComponents} data={{ action: "tabs.select" }} onAction={onAction} />);
    expect(screen.getByText("Can't render Action")).toBeVisible();
    expect(onAction).not.toHaveBeenCalled();
    rerender(<KitRenderer spec={{ ...page({ root: { type: "Frame", props: {} }, child: textNode("Bound graph") }), elements: { root: { type: "Frame", props: {}, children: { $data: "references" } }, child: textNode("Bound graph") } }} manifest={testManifest} components={testComponents} data={{ references: ["child"] }} />);
    expect(screen.getByText("Can't render Frame")).toBeVisible();
    expect(screen.queryByText("Bound graph")).not.toBeInTheDocument();
  });

  it("cannot install escape props through event registration in a permissive manifest", () => {
    const Trap = vi.fn(({ title }: { title?: string }) => <span>{title}</span>);
    const source: KitManifest = { ...testManifest, components: [...testManifest.components, entry("Trap", { events: [{ name: "ref" }] })] };
    render(<KitRenderer spec={page({ root: { type: "Trap", props: { title: "Unsafe" }, on: { ref: { action: "tabs.select", args: { key: "next" }, target: { view: "tabs" } } } } })} manifest={source} components={{ Trap }} />);
    expect(screen.getByText("Can't render Trap")).toBeVisible();
    expect(Trap).not.toHaveBeenCalled();
  });

  it("keeps an unbound number candidate safe to interact with", () => {
    const onAction = vi.fn();
    const onError = vi.fn((event: ErrorEvent) => event.preventDefault());
    window.addEventListener("error", onError);
    try {
      render(<KitRenderer spec={page({ root: { type: "PropertyNumber", props: { label: "Estimate", value: 2 } } }, "root", publishedManifest)} onAction={onAction} />);
      const input = screen.getByRole("textbox", { name: "Estimate" });
      fireEvent.change(input, { target: { value: "3" } });
      fireEvent.blur(input);
      expect(onError).not.toHaveBeenCalled();
      expect(onAction).not.toHaveBeenCalled();
      expect(input).toHaveValue("2");
    } finally { window.removeEventListener("error", onError); }
  });

  it("keeps an unbound select candidate safe and preserves the declared value", () => {
    const onAction = vi.fn();
    const onError = vi.fn((event: ErrorEvent) => event.preventDefault());
    window.addEventListener("error", onError);
    try {
      render(<KitRenderer spec={page({ root: { type: "PropertySelect", props: { label: "Status", value: "draft", options: [{ id: "draft", label: "Draft" }, { id: "done", label: "Done" }] } } }, "root", publishedManifest)} onAction={onAction} />);
      const trigger = screen.getByRole("button", { name: "Status: Draft" });
      fireEvent.keyDown(trigger, { key: "Enter" });
      fireEvent.keyUp(trigger, { key: "Enter" });
      fireEvent.click(screen.getByRole("option", { name: "Done" }));
      expect(onError).not.toHaveBeenCalled();
      expect(onAction).not.toHaveBeenCalled();
      expect(screen.getByRole("button", { name: "Status: Draft" })).toBeVisible();
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    } finally { window.removeEventListener("error", onError); }
  });

  it("contains cyclic graphs and keeps unaffected branches visible", () => {
    render(<KitRenderer spec={page({ root: { type: "Frame", props: {}, children: ["good", "cycle"] }, good: textNode("Ready"), cycle: { type: "Frame", props: {}, children: ["cycle"] } })} manifest={testManifest} components={testComponents} />);
    expect(screen.getByText("Ready")).toBeVisible();
    expect(screen.getByText("Can't render Frame")).toBeVisible();
  });

  it("renders React Aria tab collections through the flat child graph", () => {
    render(<KitRenderer spec={page({ root: { type: "Tabs", props: { defaultSelectedKey: "overview" }, children: ["list", "overview", "details"] }, list: { type: "TabList", props: { "aria-label": "Sections" }, children: ["overview-tab", "details-tab"] }, "overview-tab": { type: "Tab", props: { id: "overview", children: "Overview" } }, "details-tab": { type: "Tab", props: { id: "details", children: "Details" } }, overview: { type: "TabPanel", props: { id: "overview", children: "Overview content" } }, details: { type: "TabPanel", props: { id: "details", children: "Details content" } } }, "root", publishedManifest)} />);
    expect(screen.getByRole("tab", { name: "Overview", selected: true })).toBeVisible();
    fireEvent.click(screen.getByRole("tab", { name: "Details" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Details content");
  });

  it("rejects nonliteral component types and unknown envelope fields", () => {
    const { rerender } = render(<KitRenderer spec={{ ...page({ root: { type: { $data: "type" } as unknown as string, props: { title: "Injected selection" } } }) }} manifest={testManifest} components={testComponents} data={{ type: "Text" }} />);
    expect(screen.getByText(/Can't render/)).toBeVisible();
    expect(screen.queryByText("Injected selection")).not.toBeInTheDocument();
    rerender(<KitRenderer spec={{ ...page({ root: textNode("Unused") }), executable: "extra" }} manifest={testManifest} components={testComponents} />);
    expect(screen.getByText(/Unknown spec field executable/)).toBeVisible();
  });

  it("retains siblings when props have valid nonconfigurable descriptors", () => {
    const node = Object.defineProperty({ type: "Text" }, "props", { enumerable: true, value: { title: "Fixed descriptor" } });
    render(<KitRenderer spec={{ ...page({ root: { type: "Frame", props: {}, children: ["good", "fixed"] }, good: textNode("Ready") }), elements: { root: { type: "Frame", props: {}, children: ["good", "fixed"] }, good: textNode("Ready"), fixed: node } }} manifest={testManifest} components={testComponents} />);
    expect(screen.getByText("Ready")).toBeVisible();
    expect(screen.getByText("Fixed descriptor")).toBeVisible();
  });

  it.each([undefined, null, [], "bad", {}, { elements: {}, root: "not-yet" }])("shows a visible placeholder for an incomplete envelope %s", (spec) => {
    render(<KitRenderer spec={spec} manifest={testManifest} components={testComponents} />);
    expect(screen.getByText(/Can't render/)).toBeVisible();
  });

  it("uses semantic tokens and a status role for invalid-node feedback", () => {
    render(<KitRenderer spec={page({ root: textNode(42) })} manifest={testManifest} components={testComponents} />);
    const feedback = screen.getByRole("status");
    expect(feedback).toHaveAttribute("data-slot", "kit-renderer-placeholder");
    expect(feedback.className).toContain("rounded-card");
    expect(feedback.className).toContain("border-border");
    expect(feedback.className).toContain("text-foreground-secondary");
  });
});
