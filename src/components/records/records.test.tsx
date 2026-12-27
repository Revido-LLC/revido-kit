// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RecordCard, RecordList, RecordPeek, RecordPreview, RecordProvider, RecordRow, recordTypeLabel, useRecordHistory } from "./index";
import { RecordChip } from "./record-chip";
import type { RecordAction } from "../record-drawer";
import type { RecordRef, RecordSummary, RecordTypes } from "./types";
import { KitProvider } from "../../providers/kit-provider";
afterEach(cleanup);
const summary: RecordSummary = { type: "deal", id: "d1", href: "/deals/d1", title: "Acme Mobile App", identifier: "ACME-D1", leading: { kind: "status", category: "done" }, status: { label: "Won", category: "done" }, context: "Acme Corp", metric: { label: "Value", value: "€12,000" }, fields: [{ key: "owner", label: "Owner", value: "Sales User" }] };
const refs: RecordRef[] = Array.from({ length: 12 }, (_, i) => ({ type: "deal", id: `d${i}` }));
const results = refs.map((ref) => ({ status: "ok" as const, summary: { ...summary, ...ref, title: `Deal ${ref.id}` } }));

describe("Record surfaces", () => {
  it("renders real links, panel semantics and an unduplicated screen-reader description", () => {
    const open = vi.fn();
    render(<RecordRow summary={{ ...summary, href: "/deals/d1" }} onOpen={open} />);
    const link = screen.getByRole("link", { name: "Acme Mobile App, ACME-D1, Won" });
    expect(link).toHaveAttribute("href", "/deals/d1");
    expect(link).toHaveAttribute("aria-haspopup", "dialog");
    expect(link).toHaveAttribute("aria-description", "Deal. Acme Corp. €12,000.");
    expect(link).not.toHaveAttribute("aria-describedby");
    expect(screen.getByText("Deal").parentElement).toHaveAttribute("aria-hidden", "true");
    fireEvent.click(link);
    expect(open).toHaveBeenCalledOnce();
    const modified = new MouseEvent("click", { bubbles: true, cancelable: true, metaKey: true });
    link.dispatchEvent(modified);
    expect(modified.defaultPrevented).toBe(false);
    const enter = new KeyboardEvent("keydown", { key: "Enter", ctrlKey: true, bubbles: true, cancelable: true });
    link.dispatchEvent(enter);
    expect(enter.defaultPrevented).toBe(false);
  });
  it("uses a button without href and keeps Contact as a visible type", () => {
    render(<RecordRow summary={{ ...summary, href: undefined, type: "person", typeLabel: "Contact", leading: { kind: "avatar", name: "Client Admin" }, status: undefined, metric: undefined }} />);
    expect(screen.queryByRole("link")).toBeNull();
    const button = screen.getByRole("button", { name: "Acme Mobile App, ACME-D1" });
    expect(button).toHaveAttribute("aria-haspopup", "dialog");
    expect(screen.getByText("Contact")).toBeInTheDocument();
  });
  it("keeps the compact card a single control and preview free of controls", () => {
    const { container } = render(<><RecordCard summary={summary} /><RecordCard summary={{ ...summary, href: undefined }} /><RecordPreview summary={summary} /></>);
    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(container.querySelector('[data-slot="record-preview"] button')).toBeNull();
    expect(container.querySelector('[data-slot="record-preview-status"] svg')).toHaveAttribute("data-category", "done");
    expect(screen.getAllByText("Owner").length).toBeGreaterThan(0);
  });
  it("shows every contract type word, including Contact, across rows and previews", () => {
    const words = { person: "Person", client: "Client", deal: "Deal", proposal: "Proposal", project: "Project", feature: "Feature", module: "Module", task: "Task", bug: "Bug", meeting: "Meeting", doc: "Doc" } as const;
    for (const [type, word] of Object.entries(words)) {
      const view = render(<><RecordRow summary={{ ...summary, type: type as RecordSummary["type"] }} /><RecordPreview summary={{ ...summary, type: type as RecordSummary["type"] }} /></>);
      expect(screen.getAllByText(word).length).toBeGreaterThan(0);
      view.unmount();
    }
  });
  it("uses the same type glyph in rows, chips, and previews, with initials for people", () => {
    const glyphs = { client: "building-2", deal: "handshake", proposal: "file-text", project: "folder-kanban", feature: "sparkles", module: "folder-open", task: "check", bug: "octagon-alert", meeting: "video", doc: "file-text" } as const;
    for (const type of ["person", ...Object.keys(glyphs)] as RecordSummary["type"][]) {
      const record = { ...summary, type };
      const { container, unmount } = render(<><RecordRow summary={record} /><RecordChip type={type} label={record.title} /><RecordPreview summary={record} /></>);
      for (const slot of ["record-row", "record-chip", "record-preview"]) {
        const surface = container.querySelector(`[data-slot="${slot}"]`)!;
        if (type === "person") expect(surface.querySelector('[aria-hidden="true"]')).toHaveTextContent("AM");
        else expect(surface.querySelector(`svg.lucide-${glyphs[type as keyof typeof glyphs]}`)).toBeInTheDocument();
      }
      unmount();
    }
  });
  it("uses the supplied person avatar in both rows and chips", () => {
    const record: RecordSummary = { ...summary, type: "person", leading: { kind: "avatar", name: "Ana Costa", src: "/ana.png" } };
    const { container } = render(<><RecordRow summary={record} /><RecordChip type="person" label={record.title} avatarUrl="/ana.png" /></>);
    expect(container.querySelector('[data-slot="record-row"] img')).toHaveAttribute("src", "/ana.png");
    expect(container.querySelector('[data-slot="record-chip"] img')).toHaveAttribute("src", "/ana.png");
  });
  it("renders loading, unavailable and failed records separately", () => {
    const { rerender, container } = render(<RecordList refs={refs.slice(0, 2)} />);
    expect(container.querySelector('[data-slot="record-list"]')).toHaveAttribute("aria-busy", "true");
    rerender(<RecordList refs={refs.slice(0, 2)} results={[{ status: "ok", summary }, { status: "unavailable" }]} />);
    expect(screen.getByText("1 record isn't available to you")).toBeInTheDocument();
    rerender(<RecordList refs={refs.slice(0, 2)} results={[{ status: "ok", summary }, { status: "error" }]} />);
    expect(screen.getByText("Couldn't load 1 record")).toBeInTheDocument();
    expect(screen.queryByText("1 record isn't available to you")).toBeNull();
  });
  it("expands without requesting data and focuses the first new row", async () => {
    render(<RecordList refs={refs} results={results} />);
    expect(screen.getAllByRole("link")).toHaveLength(10);
    fireEvent.click(screen.getByRole("button", { name: "Show 2 more" }));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("link", { name: /Deal d10/ })));
    expect(screen.getAllByRole("link")).toHaveLength(12);
  });
  it("moves between rows with arrows and keeps focus when a row becomes unavailable", async () => {
    const first = { ...summary, id: "d0", title: "First" };
    const second = { ...summary, id: "d1", title: "Second" };
    const { rerender } = render(<RecordList refs={refs.slice(0, 2)} results={[{ status: "ok", summary: first }, { status: "ok", summary: second }]} />);
    const firstLink = screen.getByRole("link", { name: /First/ });
    firstLink.focus();
    fireEvent.keyDown(firstLink, { key: "ArrowDown" });
    expect(document.activeElement).toBe(screen.getByRole("link", { name: /Second/ }));
    rerender(<RecordList refs={refs.slice(0, 2)} results={[{ status: "ok", summary: first }, { status: "unavailable" }]} />);
    await waitFor(() => expect(document.activeElement).toBe(screen.getByText("This record isn't available to you")));
  });
  it("moves between rows that open no page, which are buttons", async () => {
    const own = (id: string): RecordSummary => ({ ...summary, id, type: "invoice", title: `Invoice ${id}`, href: undefined });
    const own12 = refs.map(({ id }) => own(id));
    render(<RecordList refs={own12} results={own12.map((record) => ({ status: "ok", summary: record }))} />);
    const first = screen.getByRole("button", { name: /Invoice d0/ });
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowDown" });
    expect(screen.getByRole("button", { name: /Invoice d1,/ })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Show 2 more" }));
    await waitFor(() => expect(screen.getByRole("button", { name: /Invoice d10/ })).toHaveFocus());
  });
  it("localizes list announcements and uses theme tokens in light and dark", () => {
    for (const theme of ["light", "dark"]) {
      const view = render(<div data-theme={theme}><KitProvider motion={false} messages={{ "1 record isn't available to you": "One unavailable record", "{count} records": "{count} entries" }}><RecordList refs={refs.slice(0, 2)} results={[{ status: "ok", summary }, { status: "unavailable" }]} /></KitProvider></div>);
      expect(screen.getByText("One unavailable record")).toHaveClass("text-foreground-secondary");
      expect(screen.getByRole("list", { name: "1 record" })).toBeInTheDocument();
      view.unmount();
    }
  });
  it("opens a peek, follows a related row, goes Back and returns focus on Escape", async () => {
    const next = { ...summary, id: "d2", title: "Next deal" };
    const loadDetail = vi.fn(async (ref: RecordRef) => ({ status: "ok" as const, detail: { sections: [{ key: "related", title: "Related", records: ref.id === "d1" ? [next] : [] }] } }));
    render(<RecordProvider loadSummaries={async () => []} loadDetail={loadDetail}><RecordRow summary={summary} /></RecordProvider>);
    const opener = screen.getByRole("link", { name: /Acme Mobile App/ });
    fireEvent.click(opener);
    await waitFor(() => expect(screen.getByRole("heading", { name: "Acme Mobile App, Deal" })).toHaveFocus());
    fireEvent.click(await screen.findByRole("link", { name: /Next deal/ }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Next deal, Deal" })).toHaveFocus());
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Acme Mobile App, Deal" })).toHaveFocus());
    fireEvent.keyDown(screen.getByRole("heading", { name: "Acme Mobile App, Deal" }), { key: "Escape" });
    await waitFor(() => expect(opener).toHaveFocus());
  });
  it("hands a related workspace issue to the host and returns on the same Back path", async () => {
    const issue = { ...summary, type: "feature" as const, id: "f1", title: "Editable feature" };
    let goBack: (() => void) | undefined;
    const handover = vi.fn((_record: RecordSummary, back: () => void) => { goBack = back; return true; });
    const loadDetail = async (ref: RecordRef) => ({ status: "ok" as const, detail: { sections: [{ key: "linked", title: "Linked", records: ref.id === "d1" ? [issue] : [] }] } });
    render(<RecordProvider loadSummaries={async () => []} loadDetail={loadDetail} returnToWorkspace={{ title: "Original feature", onBack: vi.fn() }} onOpenWorkspaceIssue={handover}><RecordRow summary={summary} /></RecordProvider>);
    fireEvent.click(screen.getByRole("link", { name: /Acme Mobile App/ }));
    fireEvent.click(await screen.findByRole("link", { name: /Editable feature/ }));
    expect(handover).toHaveBeenCalledWith(issue, expect.any(Function));
    await waitFor(() => expect(screen.queryByRole("heading", { name: /Acme Mobile App, Deal/ })).toBeNull());
    act(() => goBack?.());
    await waitFor(() => expect(screen.getByRole("heading", { name: /Acme Mobile App, Deal/ })).toHaveFocus());
  });
  it("shows panel failures with Retry and hides properties when unavailable", async () => {
    let resolveRetry: ((value: { status: "unavailable" }) => void) | undefined;
    const retryResult = new Promise<{ status: "unavailable" }>((resolve) => { resolveRetry = resolve; });
    const loadDetail = vi.fn().mockResolvedValueOnce({ status: "error" }).mockReturnValueOnce(retryResult);
    render(<RecordProvider loadSummaries={async () => []} loadDetail={loadDetail}><RecordRow summary={summary} /></RecordProvider>);
    fireEvent.click(screen.getByRole("link", { name: /Acme Mobile App/ }));
    expect(document.querySelector('[data-slot="record-detail-loading"]')).toHaveAttribute("aria-busy", "true");
    expect(await screen.findByText("Couldn't load this record")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(screen.getByRole("button", { name: "Retrying…" })).toBeDisabled();
    await act(async () => resolveRetry?.({ status: "unavailable" }));
    expect(await screen.findByText("This record isn't available to you")).toBeInTheDocument();
    expect(document.querySelector('[data-slot="record-property-bar"]')).toBeNull();
  });
  it("offers host actions and adds a Rev mention only once per open record", async () => {
    const ask = vi.fn();
    const openPage = vi.fn();
    render(<RecordProvider loadSummaries={async () => []} loadDetail={async () => ({ status: "ok", detail: { sections: [] } })} onAskRev={ask} onOpenPage={openPage}><RecordRow summary={summary} /></RecordProvider>);
    fireEvent.click(screen.getByRole("link", { name: /Acme Mobile App/ }));
    const askButton = await screen.findByRole("button", { name: "Ask Rev about this" });
    fireEvent.click(askButton);
    fireEvent.click(askButton);
    expect(ask).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Open page" }));
    expect(openPage).toHaveBeenCalledWith(summary);
  });
  it("retries failed refs only through the provider", async () => {
    const loadSummaries = vi.fn(async () => [{ status: "ok" as const, summary }]);
    render(<RecordProvider loadSummaries={loadSummaries} loadDetail={async () => ({ status: "ok", detail: { sections: [] } })}><RecordList refs={refs.slice(0, 2)} results={[{ status: "ok", summary }, { status: "error" }]} /></RecordProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    await waitFor(() => expect(loadSummaries).toHaveBeenCalledWith([refs[1]]));
  });
  it("keeps only ten Back entries", () => {
    function Fixture() { const history = useRecordHistory(); return <><button onClick={() => Array.from({ length: 11 }, (_, i) => history.open({ ...summary, id: `d${i}`, title: `Deal ${i}` }))}>Fill</button><output>{history.entries.map((record) => record.id).join(",")}</output><button onClick={history.back}>Back</button></>; }
    render(<Fixture />); fireEvent.click(screen.getByText("Fill")); expect(screen.getByText(/^d1,d2/)).toBeInTheDocument(); fireEvent.click(screen.getByText("Back")); expect(screen.getByText(/d9$/)).toBeInTheDocument();
  });
});

describe("unsafe record links", () => {
  const unsafe = { ...summary, href: "javascript:alert(1)" };
  it("renders a row and a card with an unsafe href as buttons, never links", () => {
    const { container } = render(<KitProvider><RecordRow summary={unsafe} onOpen={vi.fn()} /><RecordCard summary={unsafe} onOpen={vi.fn()} /></KitProvider>);
    expect(container.querySelector("a")).toBeNull();
    expect(screen.getAllByRole("button", { name: /Acme Mobile App/ })).toHaveLength(2);
  });
  it("offers Open page and Copy link only for a safe href", async () => {
    const loadDetail = vi.fn(async () => ({ status: "ok" as const, detail: { ...summary, sections: [] } }));
    const view = render(<KitProvider><RecordPeek summary={unsafe} onClose={vi.fn()} loadDetail={loadDetail} /></KitProvider>);
    await waitFor(() => expect(loadDetail).toHaveBeenCalled());
    expect(screen.queryByRole("button", { name: "Open page" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Copy link" })).toBeNull();
    view.rerender(<KitProvider><RecordPeek summary={summary} onClose={vi.fn()} loadDetail={loadDetail} /></KitProvider>);
    expect(await screen.findByRole("button", { name: "Open page" })).toBeInTheDocument();
  });
});

describe("record types this Kit does not know", () => {
  const invoice: RecordSummary = { type: "invoice", id: "1", href: "/invoices/1", title: "Website redesign", identifier: "INV-204", leading: { kind: "icon", icon: "invoice" }, context: "Harbor Studio", fields: [] };
  const recordTypes: RecordTypes = { invoice: { label: "Invoice", contextLabel: "Customer", icon: <svg data-testid="invoice-icon" /> }, patient: { label: "Patient" } };
  const loaders = { loadSummaries: async () => [], loadDetail: async () => ({ status: "ok" as const, detail: { sections: [] } }) };
  const glyphOf = (container: HTMLElement, slot: string) => container.querySelector(`[data-slot="${slot}"] svg`);

  it("shows the type as it came, with the document icon, instead of failing", () => {
    const { container } = render(<><RecordRow summary={invoice} /><RecordPreview summary={invoice} /><RecordChip type="constructor" label="Odd" /></>);
    expect(screen.getAllByText("invoice")).toHaveLength(2);
    expect(glyphOf(container, "record-row")).toHaveClass("lucide-file-text");
    expect(glyphOf(container, "record-chip")).toHaveClass("lucide-file-text");
    expect(screen.queryByText("Customer")).toBeNull();
  });
  it("reads the app's label, context label and icon in every surface", async () => {
    const { container } = render(<RecordProvider {...loaders} recordTypes={recordTypes}>
      <RecordRow summary={invoice} /><RecordCard summary={invoice} /><RecordPreview summary={invoice} /><RecordPreview type="invoice" title="INV-205" />
      <RecordChip type="invoice" label="Website redesign" onOpen={() => {}} /><RecordList refs={[invoice]} results={[{ status: "ok", summary: invoice }]} />
    </RecordProvider>);
    expect(screen.queryByText("invoice")).toBeNull();
    for (const slot of ["record-row", "record-card", "record-preview", "record-chip", "record-list"]) expect(glyphOf(container, slot), slot).toHaveAttribute("data-testid", "invoice-icon");
    expect(container.querySelector('[data-slot="record-row"]')).toHaveAttribute("aria-description", "Invoice. Harbor Studio.");
    expect(container.querySelector('[data-slot="record-card"] a')).toHaveAttribute("aria-description", "Invoice. Harbor Studio");
    expect(container.querySelector('[data-slot="property-grid"]')).toHaveTextContent("CustomerHarbor Studio");
    expect(screen.getByRole("button", { name: "Website redesign, Invoice" })).toHaveAttribute("data-type", "invoice");
    fireEvent.click(container.querySelector('[data-slot="record-row"]')!);
    expect(await screen.findByRole("heading", { name: "Website redesign, Invoice" })).toBeInTheDocument();
  });
  it("replaces the name and icon of a type the Kit knows and leaves the rest alone", () => {
    const { container } = render(<RecordProvider {...loaders} recordTypes={{ deal: { label: "Opportunity" }, client: { label: "Customer", icon: <svg data-testid="customer-icon" /> } }}>
      <RecordPreview summary={summary} /><RecordChip type="client" label="Acme" onOpen={() => {}} /><RecordRow summary={{ ...summary, type: "task" }} />
    </RecordProvider>);
    expect(screen.getByText("Opportunity")).toBeInTheDocument();
    expect(glyphOf(container, "record-preview")).toHaveClass("lucide-handshake");
    expect(container.querySelector('[data-slot="property-grid"]')).toHaveTextContent("ClientAcme Corp");
    expect(screen.getByRole("button", { name: "Acme, Customer" })).toContainElement(screen.getByTestId("customer-icon"));
    expect(screen.getByText("Task")).toBeInTheDocument();
  });
  it("shows initials for an own type that brings an avatar, and the avatar of a chip", () => {
    const patient: RecordSummary = { ...invoice, type: "patient", title: "Noor Haddad", leading: { kind: "avatar", name: "Noor Haddad" } };
    const { container } = render(<RecordProvider {...loaders} recordTypes={recordTypes}><RecordRow summary={patient} /><RecordChip type="patient" label="Noor Haddad" avatarUrl="/noor.png" /></RecordProvider>);
    expect(container.querySelector('[data-slot="record-row"] [aria-hidden="true"]')).toHaveTextContent("NH");
    expect(container.querySelector('[data-slot="record-chip"] img')).toHaveAttribute("src", "/noor.png");
  });
  it("labels a record outside React with the app's types", () => {
    expect(recordTypeLabel(invoice)).toBe("invoice");
    expect(recordTypeLabel(invoice, undefined, recordTypes)).toBe("Invoice");
    expect(recordTypeLabel({ ...invoice, type: "constructor" }, undefined, recordTypes)).toBe("constructor");
  });
  it("opens a panel for a type whose name cannot be part of a cookie name", async () => {
    render(<RecordPeek summary={{ ...invoice, type: "purchase (order" }} onClose={vi.fn()} loadDetail={loaders.loadDetail} />);
    expect(await screen.findByRole("heading", { name: "Website redesign, purchase (order" })).toBeInTheDocument();
  });
});

describe("record actions of the app", () => {
  const loaders = { loadSummaries: async () => [], loadDetail: async () => ({ status: "ok" as const, detail: { sections: [] } }) };
  it("puts them between Ask Rev and Open page, for the record that is open", async () => {
    const remind = vi.fn();
    const actions = vi.fn((record: RecordSummary): RecordAction[] => [{ id: "remind", label: "Send reminder", icon: <svg />, onAction: () => remind(record.id) }]);
    render(<RecordProvider {...loaders} actions={actions} onAskRev={vi.fn()}><RecordRow summary={summary} /></RecordProvider>);
    fireEvent.click(screen.getByRole("link", { name: /Acme Mobile App/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Send reminder" }));
    expect(remind).toHaveBeenCalledWith("d1");
    expect(actions).toHaveBeenCalledWith(summary);
    expect(screen.getByRole("button", { name: "Ask Rev about this" })).toBeInTheDocument();
  });
  it("hands a related record over through onOpenRelated, before the older name", async () => {
    const related = { ...summary, id: "d2", title: "Next deal" };
    const onOpenRelated = vi.fn(() => true), older = vi.fn(() => true);
    render(<RecordProvider {...loaders} loadDetail={async () => ({ status: "ok", detail: { sections: [{ key: "r", title: "Related", records: [related] }] } })} onOpenRelated={onOpenRelated} onOpenWorkspaceIssue={older}><RecordRow summary={summary} /></RecordProvider>);
    fireEvent.click(screen.getByRole("link", { name: /Acme Mobile App/ }));
    fireEvent.click(await screen.findByRole("link", { name: /Next deal/ }));
    expect(onOpenRelated).toHaveBeenCalledWith(related, expect.any(Function));
    expect(older).not.toHaveBeenCalled();
  });
});
