// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createRef, useState } from "react";
import { createPortal } from "react-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Button } from "../button/button";
import { Dialog } from "../dialog/dialog";
import { ConversationOutlineMenu } from "../conversation";
import { Page, PageBar, PageContent, PageEdge, PageHeader, PageInset, PageProvider, PageSummary, PageTitle } from "./index";
import { KanbanBoard } from "../kanban/kanban";
import { ViewToolbar } from "../view-toolbar/view-toolbar";
import { Tabs, TabList, Tab, TabPanel } from "../tabs/tabs";
import { KitProvider } from "../../providers/kit-provider";

let desktop = true;
const listeners = new Set<() => void>();
beforeEach(() => {
  desktop = true;
  vi.stubGlobal("matchMedia", (query: string) => ({
    get matches() {
      return query.includes("768px") ? desktop : false;
    },
    media: query,
    addEventListener: (_: string, cb: () => void) => listeners.add(cb),
    removeEventListener: (_: string, cb: () => void) => listeners.delete(cb),
  }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  listeners.clear();
});

function Shell({ children, crumbs = [{ label: "Deals", href: "/deals" }] }: { children?: React.ReactNode; crumbs?: { label: string; href?: string }[] }) {
  return (
    <PageProvider>
      <PageBar crumbs={crumbs} trailing={<button>Account</button>} />
      <main>{children}</main>
    </PageProvider>
  );
}

describe("PageBar", () => {
  it("keeps the title and count/accessory on one row at every width", () => {
    const title = "Acme Mobile App — delivery and implementation";
    const { container, rerender } = render(<Shell><PageHeader title={title} count={12} accessory={<span>Only you</span>} /></Shell>);
    const expectOneRow = () => {
      const block = container.querySelector('[data-slot="page-bar-title-block"]')!;
      const accessory = container.querySelector('[data-slot="page-bar-accessory"]')!;
      const heading = screen.getByRole("heading", { name: title });
      expect(block).toHaveClass("flex-1", "flex-nowrap");
      expect(block).not.toHaveClass("@max-[40rem]/page-bar:flex-col");
      expect(heading).toHaveClass("truncate", "min-w-0", "shrink");
      expect(accessory).toHaveClass("shrink-0", "flex-nowrap", "whitespace-nowrap");
      expect(heading.nextElementSibling).toBe(accessory);
      expect(heading).toHaveAttribute("title", title);
    };
    expectOneRow();
    rerender(<Shell><PageHeader title={title} count={12} accessory={<span>Only you</span>} accessoryPlacement="below" /></Shell>);
    expectOneRow();
    rerender(<Shell><PageHeader title={title} count={12} accessory={<span>Only you</span>} accessoryPlacement="inline" /></Shell>);
    expectOneRow();
  });
  it("puts the compact overflow after the app's trailing controls and keeps one menu", async () => {
    desktop = false;
    const logRef = createRef<HTMLDivElement>();
    const { container } = render(<Shell><PageHeader title="Rev" overflowMenuLeading={<ConversationOutlineMenu items={[{ targetId: "one", label: "First question" }, { targetId: "two", label: "Second question" }]} scrollContainer={logRef} />} secondaryActions={[{ label: "Sources" }]} overflowActions={[{ label: "Export" }]} /></Shell>);
    const bar = screen.getByRole("banner");
    const account = within(bar).getByRole("button", { name: "Account" });
    const more = within(bar).getByRole("button", { name: "More page actions" });
    expect(account.compareDocumentPosition(more) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(container.querySelectorAll('[data-slot="page-bar-title-actions"]')).toHaveLength(1);
    fireEvent.click(more);
    const menu = await screen.findByRole("menu");
    expect(within(menu).getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Sources", "Export", "Your questions"]);
  });
  it("focuses the compact questions view and return entry with translated labels", async () => {
    desktop = false;
    const logRef = createRef<HTMLDivElement>();
    render(<KitProvider messages={{ "Your questions": "Pyetjet tuaja", "Back": "Kthehu" }}><Shell><PageHeader title="Rev" overflowMenuLeading={<ConversationOutlineMenu items={[{ targetId: "one", label: "Pyetja e parë" }, { targetId: "two", label: "Pyetja e dytë" }]} scrollContainer={logRef} />} /></Shell></KitProvider>);
    fireEvent.click(screen.getByRole("button", { name: "More page actions" }));
    const entry = await screen.findByRole("menuitem", { name: "Pyetjet tuaja" });
    fireEvent.click(entry);
    const back = await screen.findByRole("menuitem", { name: "Kthehu" });
    await waitFor(() => expect(back).toHaveFocus());
    fireEvent.click(back);
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "Pyetjet tuaja" })).toHaveFocus());
  });
  it("exposes a complete title through a tooltip and keyboard focus without another action role", () => {
    render(<Shell crumbs={[{ label: "Acme Mobile App — delivery and implementation" }]}><PageHeader title="Acme Mobile App — delivery and implementation" /></Shell>);
    const title = screen.getByRole("heading", { level: 1 });
    expect(title).toHaveAttribute("title", "Acme Mobile App — delivery and implementation");
    expect(title).toHaveAttribute("tabindex", "0");
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => title.focus());
    expect(screen.getByRole("tooltip")).toHaveTextContent("Acme Mobile App — delivery and implementation");
  });
  it("aligns its breadcrumb gutter with the shell content at both breakpoints", () => {
    render(<Shell />);
    expect(screen.getByRole("banner").firstElementChild).toHaveClass("ps-4", "at-md:px-6");
  });
  it("titles every page: the last crumb is the h1 even without a PageHeader", () => {
    render(<Shell crumbs={[{ label: "Settings", href: "/settings" }, { label: "Appearance" }]} />);
    const bar = screen.getByRole("banner");
    expect(within(bar).getByRole("heading", { level: 1, name: "Appearance" })).toBeInTheDocument();
    expect(within(bar).getByRole("link", { name: "Settings" })).toBeInTheDocument();
  });

  it("stays the page's banner landmark inside an app shell's <main>", () => {
    // A <header> nested in <main> is not a banner by default; app shells put the bar there.
    render(
      <main>
        <Shell crumbs={[{ label: "Deals" }]} />
      </main>,
    );
    expect(within(screen.getByRole("banner")).getByRole("heading", { level: 1, name: "Deals" })).toBeInTheDocument();
  });

  it("uses the surrounding heading hierarchy when the shell is embedded", () => {
    render(<main><h1>Examples</h1><PageProvider>
      <PageBar headingLevel={3} crumbs={[{ label: "Deals" }]} />
      <PageHeader title="Project overview" />
    </PageProvider></main>);
    expect(screen.getByRole("heading", { level: 3, name: "Project overview" })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.queryByRole("banner")).not.toBeInTheDocument();
  });

  it("lets a PageHeader replace the route's ancestors with real names", () => {
    render(
      <Shell crumbs={[{ label: "Docs", href: "/docs" }, { label: "Folders", href: "/docs/folders" }, { label: "eng-runbooks" }]}>
        <PageHeader title="Runbooks" ancestors={[{ label: "Documentation", href: "/docs" }, { label: "Engineering", href: "/docs/eng" }]} />
      </Shell>,
    );
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(nav).getByRole("link", { name: "Engineering" })).toHaveAttribute("href", "/docs/eng");
    expect(within(nav).queryByText("Folders")).toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "Runbooks" })).toBeInTheDocument();
  });

  it("links back to the parent on phones (trail hidden below md)", () => {
    render(<Shell crumbs={[{ label: "Proposals", href: "/proposals" }, { label: "New proposal" }]} />);
    const back = screen.getByRole("link", { name: "Back to Proposals" });
    expect(back).toHaveAttribute("href", "/proposals");
    expect(back.className).toContain("at-md:hidden");
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toHaveClass("hidden", "at-md:block");
  });

  it("uses the PageHeader title and count; the count badge has a spoken label", () => {
    render(
      <Shell crumbs={[{ label: "Projects", href: "/projects" }, { label: "Details" }]}>
        <PageHeader title="Acme App" count={5} />
      </Shell>,
    );
    const bar = screen.getByRole("banner");
    expect(within(bar).getByRole("heading", { level: 1, name: "Acme App" })).toBeInTheDocument();
    expect(within(bar).getByLabelText("5 acme app")).toHaveTextContent("5");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("moves page actions into the bar on desktop", () => {
    render(
      <Shell>
        <PageHeader title="Deals">
          <Button>New deal</Button>
        </PageHeader>
      </Shell>,
    );
    const slot = screen.getByRole("banner").querySelector('[data-slot="page-bar-actions"]')!;
    expect(within(slot as HTMLElement).getByRole("button", { name: "New deal" })).toBeInTheDocument();
    expect(within(screen.getByRole("main")).queryByRole("button", { name: "New deal" })).toBeNull();
  });

  it("tells the bar's other controls whether the page shows actions", async () => {
    const page = (actions?: React.ReactNode) => <Shell><PageHeader title="Deals">{actions}</PageHeader></Shell>;
    const { rerender } = render(page());
    const bar = screen.getByRole("banner");
    expect(bar).not.toHaveAttribute("data-has-actions");
    rerender(page(<Button>New deal</Button>));
    await waitFor(() => expect(bar).toHaveAttribute("data-has-actions"));
    // An action that decides by itself to show nothing, such as one a person may not use.
    const Hidden = () => null;
    rerender(page(<Hidden />));
    await waitFor(() => expect(bar).not.toHaveAttribute("data-has-actions"));
    // An app can also put its own action straight into the slot.
    const slot = bar.querySelector('[data-slot="page-bar-actions"]')!;
    rerender(<Shell><PageTitle title="Deals" />{createPortal(<button>Share</button>, slot)}</Shell>);
    await waitFor(() => expect(bar).toHaveAttribute("data-has-actions"));
  });

  it("keeps page actions as a right-aligned row in the page below md", () => {
    desktop = false;
    render(
      <Shell>
        <PageHeader title="Deals">
          <Button>New deal</Button>
        </PageHeader>
      </Shell>,
    );
    const row = screen.getByRole("main").querySelector('[data-slot="page-header-actions"]')!;
    expect(row.className).toContain("justify-end");
    expect(within(row as HTMLElement).getByRole("button", { name: "New deal" })).toBeInTheDocument();
  });

  it("lets the innermost PageHeader own the bar and restores the outer one", () => {
    function Nested() {
      const [inner, setInner] = useState(true);
      return (
        <Shell>
          <PageHeader title="Settings">
            <Button>Outer</Button>
          </PageHeader>
          {inner ? (
            <PageHeader title="Profile">
              <Button onPress={() => setInner(false)}>Inner</Button>
            </PageHeader>
          ) : null}
        </Shell>
      );
    }
    render(<Nested />);
    expect(screen.getByRole("heading", { level: 1, name: "Profile" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Outer" })).toBeNull();
    act(() => screen.getByRole("button", { name: "Inner" }).click());
    expect(screen.getByRole("heading", { level: 1, name: "Settings" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Outer" })).toBeInTheDocument();
  });
});

describe("PageBar titleSize", () => {
  const CRUMBS = [{ label: "Settings", href: "/settings" }, { label: "My details" }];

  it("keeps the compact bar type by default", () => {
    render(<PageProvider><PageBar crumbs={CRUMBS} /></PageProvider>);
    const heading = screen.getByRole("heading", { level: 1, name: "My details" });
    expect(heading).toHaveClass("text-body", "font-medium");
    expect(screen.getByRole("navigation", { name: "Breadcrumb" }).querySelector("ol")).toHaveClass("text-body");
    expect(screen.getByRole("banner")).toHaveAttribute("data-title-size", "default");
  });

  it("sets the title and the ancestor trail to the page-title size as one line", () => {
    render(<PageProvider><PageBar titleSize="large" crumbs={CRUMBS} /></PageProvider>);
    const heading = screen.getByRole("heading", { level: 1, name: "My details" });
    expect(heading).toHaveClass("text-xl", "font-semibold");
    expect(heading).not.toHaveClass("text-body");
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(nav.querySelector("ol")).toHaveClass("text-xl", "font-semibold");
    expect(within(nav).getByRole("link", { name: "Settings" })).toHaveClass("h-(--size-step-8)");
    expect(screen.getByRole("banner")).toHaveAttribute("data-title-size", "large");
  });

  it("has a size between the two, for the title and the trail alike", () => {
    render(<PageProvider><PageBar titleSize="medium" crumbs={CRUMBS} /></PageProvider>);
    expect(screen.getByRole("heading", { level: 1, name: "My details" })).toHaveClass("text-base", "font-semibold");
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(nav.querySelector("ol")).toHaveClass("text-base", "font-semibold");
    expect(within(nav).getByRole("link", { name: "Settings" })).toHaveClass("h-(--size-step-7)");
    expect(screen.getByRole("banner")).toHaveAttribute("data-title-size", "medium");
  });

  it("keeps the large type when a PageHeader supplies the title", () => {
    render(
      <PageProvider>
        <PageBar titleSize="large" crumbs={CRUMBS} />
        <PageHeader title="Jane Doe" ancestors={[{ label: "People", href: "/people" }]} />
      </PageProvider>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Jane Doe" })).toHaveClass("text-xl", "font-semibold");
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(nav.querySelector("ol")).toHaveClass("text-xl");
    expect(within(nav).getByRole("link", { name: "People" })).toBeInTheDocument();
  });
});

describe("PageHeader actions", () => {
  const actions = {
    primaryAction: { label: "New deal", onPress: () => {} },
    secondaryActions: [{ label: "Export", onPress: () => {} }],
  };

  it("desktop: labelled buttons on the right of the bar, primary last", () => {
    render(
      <Shell>
        <PageHeader title="Deals" {...actions} />
      </Shell>,
    );
    const slot = screen.getByRole("banner").querySelector('[data-slot="page-bar-actions"]') as HTMLElement;
    expect(within(slot).getAllByRole("button").map((b) => b.textContent)).toEqual(["Export", "New deal"]);
    expect(screen.getByRole("main").querySelector('[data-slot="page-header-actions"]')).toBeNull();
  });

  it("below md: '+' after the title, the rest in a ⋯ menu, and no extra row", () => {
    desktop = false;
    render(
      <Shell>
        <PageHeader title="Deals" {...actions} />
      </Shell>,
    );
    const titleSlot = screen.getByRole("banner").querySelector('[data-slot="page-bar-title-actions"]') as HTMLElement;
    expect(within(titleSlot).getByRole("button", { name: "New deal" })).toBeInTheDocument();
    expect(within(titleSlot).getByRole("button", { name: "More page actions" })).toBeInTheDocument();
    expect(titleSlot.className).toContain("md:hidden");
    expect(screen.getByRole("main").querySelector('[data-slot="page-header-actions"]')).toBeNull();
    expect(screen.queryByRole("button", { name: "Export" })).toBeNull();
  });

  it("custom children still get their row below md", () => {
    desktop = false;
    render(
      <Shell>
        <PageHeader title="Docs">
          <Button>Add new</Button>
        </PageHeader>
      </Shell>,
    );
    const row = screen.getByRole("main").querySelector('[data-slot="page-header-actions"]') as HTMLElement;
    expect(within(row).getByRole("button", { name: "Add new" })).toBeInTheDocument();
  });
});

describe("PageTitle", () => {
  it("names the page in the bar and renders nothing in the body", () => {
    render(
      <Shell crumbs={[{ label: "Deals", href: "/deals" }, { label: "Details" }]}>
        <PageTitle title="Acme internal tools" />
        <h2>Acme internal tools</h2>
      </Shell>,
    );
    expect(within(screen.getByRole("banner")).getByRole("heading", { level: 1, name: "Acme internal tools" })).toBeInTheDocument();
    expect(screen.getAllByText("Acme internal tools")).toHaveLength(2);
  });

  it("renders nothing without a PageProvider", () => {
    const { container } = render(<PageTitle title="Acme" />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("PageHeader without a PageProvider", () => {
  it("keeps the title and accessory on one row by default and still supports the below placement", () => {
    const { container, rerender } = render(<PageHeader title="Long project title" accessory={<span>Active</span>} />);
    expect(container.querySelector('[data-slot="page-header"] h1')?.parentElement).toHaveClass("flex-nowrap");
    rerender(<PageHeader title="Long project title" accessory={<span>Active</span>} accessoryPlacement="below" />);
    expect(container.querySelector('[data-slot="page-header"] h1')?.parentElement).toHaveClass("flex-wrap");
    rerender(<PageHeader title="Long project title" accessory={<span>Active</span>} accessoryPlacement="inline" />);
    const heading = screen.getByRole("heading", { name: "Long project title" });
    expect(heading.parentElement).toHaveClass("flex-nowrap");
    expect(heading).toHaveClass("truncate", "min-w-0");
    expect(heading).toHaveAttribute("title", "Long project title");
    expect(screen.getByText("Active").parentElement).toHaveClass("shrink-0", "whitespace-nowrap");
  });
  it("renders a classic header: h1, count and actions", () => {
    render(
      <PageHeader title="Proposals" count={3}>
        <Button>New proposal</Button>
      </PageHeader>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Proposals" })).toBeInTheDocument();
    expect(screen.getByLabelText("3 proposals")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New proposal" })).toBeInTheDocument();
  });
});

describe("Page", () => {
  it("does not negate a gutter when no gutter provider exists", () => {
    render(<div className="overflow-hidden"><Page bleed data-testid="standalone">Wide content</Page></div>);
    expect(screen.getByTestId("standalone")).not.toHaveAttribute("data-bleed");
    expect(screen.getByTestId("standalone")).toHaveAttribute("data-gutter", "edge");
  });

  it("does not let a nested bleed escape a clipping tab panel", () => {
    const { container } = render(
      <PageContent><Page>
        <Tabs defaultSelectedKey="issues" className="overflow-hidden">
          <TabList aria-label="Sections"><Tab id="issues">Issues</Tab></TabList>
          <TabPanel id="issues" className="overflow-hidden">
            <Page bleed data-testid="nested-board"><div className="w-(--size-step-96)">Wide board</div></Page>
          </TabPanel>
        </Tabs>
      </Page></PageContent>,
    );
    const board = screen.getByTestId("nested-board");
    expect(board).not.toHaveAttribute("data-bleed");
    expect(board).toHaveAttribute("data-gutter", "inset");
    expect(container.querySelectorAll('[data-bleed="true"]')).toHaveLength(0);
  });

  it("consumes a gutter once and restores bleed only at an explicit PageInset", () => {
    render(<PageContent><Page bleed>
      <Page bleed data-testid="consumed">No second escape</Page>
      <PageInset><Page bleed data-testid="restored">An actual new gutter</Page></PageInset>
    </Page></PageContent>);
    expect(screen.getByTestId("consumed")).not.toHaveAttribute("data-bleed");
    expect(screen.getByTestId("consumed")).toHaveAttribute("data-gutter", "inset");
    expect(screen.getByTestId("restored")).toHaveAttribute("data-bleed", "true");
  });

  it("treats Tabs as a bleed boundary even without an intermediate Page", () => {
    render(<PageContent><Tabs defaultSelectedKey="board">
      <TabList aria-label="Views"><Tab id="board">Board</Tab></TabList>
      <TabPanel id="board"><Page bleed data-testid="tab-board">Board</Page></TabPanel>
    </Tabs></PageContent>);
    expect(screen.getByTestId("tab-board")).not.toHaveAttribute("data-bleed");
    expect(screen.getByTestId("tab-board")).toHaveAttribute("data-gutter", "inset");
  });
  it("preserves the page body's DOM attributes and ref", () => {
    const ref = { current: null };
    render(<Page ref={ref} aria-label="Workspace" data-testid="workspace">Content</Page>);
    expect(screen.getByTestId("workspace")).toHaveAttribute("aria-label", "Workspace");
    expect(ref.current).toBe(screen.getByTestId("workspace"));
  });
  it("uses the shell inset by default and centers narrow pages", () => {
    const { rerender, container } = render(<Page>x</Page>);
    const page = container.querySelector('[data-slot="page"]')!;
    expect(page).toHaveAttribute("data-width", "full");
    expect(page.querySelector('[data-slot="page-body"]')).toHaveClass("gap-4");
    expect(page).not.toHaveAttribute("data-bleed");
    expect(page).not.toHaveClass("p-4", "p-6");
    rerender(<Page width="narrow">x</Page>);
    expect(page).not.toHaveClass("max-w-3xl");
    expect(page.querySelector('[data-slot="page-body"]')).toHaveClass("max-w-3xl", "self-center");
  });

  it("keeps the page padding and lets only edge surfaces break out of it", () => {
    const { container } = render(
      <PageContent>
        <Page bleed fill>
          <PageHeader title="Team" />
          <ViewToolbar aria-label="Member filters">Filters</ViewToolbar>
          <div data-testid="custom-stats">9 of 9 members</div>
          <section aria-label="Members">Table card</section>
          <PageEdge><section aria-label="Board">Columns</section></PageEdge>
          <div data-testid="wraps-board"><KanbanBoard aria-label="Lanes">{null}</KanbanBoard></div>
        </Page>
      </PageContent>,
    );
    const page = container.querySelector('[data-slot="page"]')!;
    expect(page).toHaveAttribute("data-bleed", "true");
    expect(page).toHaveClass("min-h-0", "flex-1");
    expect(page).not.toHaveClass("h-full");
    // One padding, owned by PageContent: the page does not cancel it and adds no per-child spacing.
    expect(container.querySelector('[data-slot="page-content"]')).toHaveClass("p-4", "md:p-6");
    expect(page).toHaveClass("flex");
    expect(page.querySelector('[data-slot="page-body"]')).toHaveClass("gap-4");
    for (const el of [screen.getByTestId("custom-stats"), screen.getByRole("region", { name: "Members" })]) {
      expect(el.className).toBe("");
    }
    // Only edge surfaces break out, each by exactly the page padding.
    const edge = container.querySelector('[data-slot="page-edge"]')!;
    expect(edge).toHaveAttribute("data-page-edge");
    const board = container.querySelector('[data-slot="kanban-board"]')!;
    expect(board).toHaveAttribute("data-page-edge");
    expect(board).toHaveClass("px-4", "md:px-6");
  });

  it("makes PageEdge a plain wrapper outside a bleeding page", () => {
    const { container } = render(<PageContent><Page><PageEdge>Board</PageEdge></Page></PageContent>);
    const edge = container.querySelector('[data-slot="page-edge"]')!;
    expect(edge).not.toHaveAttribute("data-page-edge");
  });

  it("does not mark an inset Kanban as an edge surface", () => {
    const { container } = render(<PageContent><Page><KanbanBoard aria-label="Lanes">{null}</KanbanBoard></Page></PageContent>);
    expect(container.querySelector('[data-slot="kanban-board"]')).not.toHaveAttribute("data-page-edge");
  });

  it("keeps narrow documents inset even if bleed is requested", () => {
    const { container } = render(<Page width="narrow" bleed>Document</Page>);
    const page = container.querySelector('[data-slot="page"]')!;
    expect(page.querySelector('[data-slot="page-body"]')).toHaveClass("self-center", "max-w-3xl");
    expect(page).not.toHaveAttribute("data-bleed");
  });
});

describe("PageContent", () => {
  it("adds its inset and scrolling once, however many layouts bring one", () => {
    render(<PageContent><Page><PageContent className="inner"><Page>Content</Page></PageContent></Page></PageContent>);
    const inner = document.querySelector(".inner")!;
    expect(inner).not.toHaveClass("p-4");
    expect(inner).not.toHaveClass("md:p-6");
    expect(inner).not.toHaveClass("overflow-y-auto");
  });

  it("starts again in a dialog and in an app of its own", () => {
    render(<PageContent><Page>
      <PageProvider><PageContent className="app">App</PageContent></PageProvider>
      <Dialog isOpen onOpenChange={() => {}} aria-label="Panel"><PageContent className="panel">Panel</PageContent></Dialog>
    </Page></PageContent>);
    expect(document.querySelector(".app")).toHaveClass("p-4", "overflow-y-auto");
    expect(document.querySelector(".panel")).toHaveClass("p-4", "overflow-y-auto");
  });

  it("owns the only scrolling inset without adding a second Page", () => {
    const { container } = render(<PageContent><Page>Content</Page></PageContent>);
    const content = container.querySelector('[data-slot="page-content"]')!;
    expect(content).toHaveClass("relative", "overflow-y-auto", "p-4", "md:p-6");
    expect(content.firstElementChild).toHaveAttribute("data-slot", "page");
    expect(container.querySelectorAll('[data-slot="page"]')).toHaveLength(1);
  });
});

describe("PageInset", () => {
  it("aligns custom chrome or a pane inside a full-bleed page without adding vertical space", () => {
    const { container } = render(<Page bleed><PageInset>Custom toolbar</PageInset></Page>);
    const inset = container.querySelector('[data-slot="page-inset"]')!;
    expect(inset).toHaveClass("min-w-0", "px-4", "md:px-6");
    expect(inset).not.toHaveClass("p-4", "py-4", "md:p-6");
    expect(inset).toHaveTextContent("Custom toolbar");
  });
});

describe("PageSummary", () => {
  it("lists metrics as terms and values, value first visually", () => {
    render(<PageSummary items={[{ value: "€48k", label: "pipeline" }, { value: "2", label: "overdue", tone: "danger" }]} />);
    const terms = screen.getAllByRole("term").map((t) => t.textContent);
    const values = screen.getAllByRole("definition").map((d) => d.textContent);
    expect(terms).toEqual(["pipeline", "overdue"]);
    expect(values).toEqual(["€48k", "2"]);
  });

  it("renders nothing without items", () => {
    const { container } = render(<PageSummary items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("PageBar landmark and room", () => {
  it("is the banner of the page by its element alone, so inside main it is none", () => {
    const { container } = render(<PageProvider><PageBar crumbs={[{ label: "Deals" }]} /></PageProvider>);
    const bar = container.querySelector("[data-slot=page-bar]")!;
    expect(bar.tagName).toBe("HEADER");
    expect(bar).not.toHaveAttribute("role");
  });
  it("gives its controls a row of their own instead of hiding them", () => {
    const { container } = render(<Shell><PageHeader title="Deals" secondaryActions={[{ label: "Export" }]} /></Shell>);
    const slot = container.querySelector("[data-slot=page-bar-actions]")!;
    expect(slot).toHaveClass("flex-wrap");
    expect(slot).not.toHaveClass("overflow-x-auto");
    expect(container.querySelector("[data-slot=page-bar]")!.firstElementChild).toHaveClass("flex-wrap", "min-h-(--header-height)");
  });
});
