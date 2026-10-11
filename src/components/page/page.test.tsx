// @vitest-environment jsdom
import { act, cleanup, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Button } from "../button/button";
import { Page, PageBar, PageHeader, PageProvider, PageSummary, PageTitle } from "./index";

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
    expect(back.className).toContain("md:hidden");
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toHaveClass("hidden", "md:block");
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
  it("is full-bleed by default and centers narrow pages", () => {
    const { rerender, container } = render(<Page>x</Page>);
    const page = container.querySelector('[data-slot="page"]')!;
    expect(page).toHaveAttribute("data-width", "full");
    expect(page.className).toContain("gap-4");
    rerender(<Page width="narrow">x</Page>);
    expect(container.querySelector('[data-slot="page"]')!.className).toContain("max-w-3xl");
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
