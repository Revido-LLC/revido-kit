// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { Badge } from "../badge/badge";
import { Card, CardContent } from "../card/card";
import { Link } from "../link/link";
import { DescriptionList } from "./description-list";

afterEach(cleanup);

describe("DescriptionList", () => {
  it("lines terms and values up in two columns when inline", () => {
    render(<DescriptionList layout="inline" items={[{ term: "From", details: "Mark" }]} />);
    const list = screen.getByText("From").closest("dl")!;
    expect(list.className).toContain("grid-cols-[auto_minmax(0,1fr)]");
    expect(list.className).not.toContain("@md/description-list");
    expect(screen.getByText("Mark").parentElement!.className).toContain("grid-cols-subgrid");
  });

  it("chooses columns from the container with the columns prop, auto by default", () => {
    const items = [{ term: "A", details: "a" }];
    const cls = (columns?: 1 | 2 | 3 | "auto") => render(<DescriptionList items={items} columns={columns} />).container.querySelector("dl")!.className;
    expect(cls()).toContain("@md/description-list:grid-cols-2");
    expect(cls("auto")).toContain("@md/description-list:grid-cols-2");
    expect(cls(1)).not.toContain("grid-cols-2");
    expect(cls(2)).toContain("@xs/description-list:grid-cols-2");
    expect(cls(3)).toContain("@xl/description-list:grid-cols-3");
  });

  it("renders each term and its details as a semantic definition list", () => {
    const { container } = render(<DescriptionList items={[{ term: "Organisation", details: "Revido" }, { term: "Status", details: <Badge tone="success">Connected</Badge> }]} />);
    const list = container.querySelector("dl")!;
    expect(list.tagName).toBe("DL");
    const terms = within(list).getAllByRole("term");
    const details = within(list).getAllByRole("definition");
    expect(terms.map((term) => term.textContent)).toEqual(["Organisation", "Status"]);
    expect(details.map((detail) => detail.textContent)).toEqual(["Revido", "Connected"]);
    // Every dt/dd sits in a group div that is a direct child of the dl, the only wrapper HTML allows.
    for (const item of list.children) {
      expect(item.tagName).toBe("DIV");
      expect([...item.children].map((child) => child.tagName)).toEqual(["DT", "DD"]);
    }
    expect(container.firstElementChild).toHaveAttribute("data-slot", "description-list");
  });

  it("shows a dash for empty details and announces None, without hiding a real zero", () => {
    const { container } = render(
      <DescriptionList items={[
        { term: "A", details: null },
        { term: "B", details: undefined },
        { term: "C", details: "" },
        { term: "D", details: "   " },
        { term: "E", details: false },
        { term: "F", details: 0 },
        { term: "G" },
      ]} />,
    );
    const empty = [...container.querySelectorAll('[data-slot="description-list-item"]')].map((item) => item.hasAttribute("data-empty"));
    expect(empty).toEqual([true, true, true, true, true, false, true]);
    const [first] = screen.getAllByRole("definition");
    expect(first!.querySelector("[aria-hidden]")).toHaveTextContent("—");
    expect(first).toHaveTextContent("None");
    expect(first!.querySelector(".sr-only")).toHaveTextContent("None");
    expect(screen.getAllByRole("definition")[5]).toHaveTextContent(/^0$/);
  });

  it("names an empty value through the localized catalog", () => {
    render(<KitProvider messages={{ None: "Geen" }}><DescriptionList items={[{ term: "Contact", details: null }]} /></KitProvider>);
    expect(screen.getByRole("definition")).toHaveTextContent("Geen");
    expect(screen.queryByText("None")).toBeNull();
  });

  it("keeps interactive values reachable and named", () => {
    render(<DescriptionList items={[{ term: "Dashboard", details: <Link href="/xero">Open Xero</Link> }]} />);
    expect(screen.getByRole("link", { name: "Open Xero" })).toHaveAttribute("href", "/xero");
  });

  it("lets a long value wrap inside its own box", () => {
    const long = "x".repeat(300);
    render(<DescriptionList items={[{ term: "Token", details: long }]} />);
    const detail = screen.getByRole("definition");
    expect(detail).toHaveTextContent(long);
    // The browser geometry is checked in e2e/description-list.spec.ts; here the box must be allowed to shrink and break.
    expect(detail).toHaveClass("min-w-0", "break-words");
  });

  it("works inside CardContent without adding padding of its own", () => {
    const { container } = render(<Card><CardContent><DescriptionList items={[{ term: "Organisation", details: "Revido" }]} /></CardContent></Card>);
    const root = container.querySelector('[data-slot="description-list"]')!;
    expect(root.closest('[data-slot="card-content"]')).not.toBeNull();
    expect(root.className).not.toMatch(/(^|\s)(p|px|py|pt|pb|ps|pe|m|mx|my|mt|mb|ms|me)-/);
    expect(screen.getByRole("term")).toHaveTextContent("Organisation");
  });

  it("forwards the ref, className and DOM props to the root", () => {
    let node: HTMLDivElement | null = null;
    render(<DescriptionList ref={(element) => { node = element; }} id="connection" className="w-full" items={[]} />);
    expect(node).not.toBeNull();
    expect(node!).toHaveAttribute("id", "connection");
    expect(node!).toHaveClass("w-full", "min-w-0");
    expect(node!.querySelector("dl")!.children).toHaveLength(0);
  });
});
