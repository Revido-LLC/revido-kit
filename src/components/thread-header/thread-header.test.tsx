// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { PageBar } from "../page/page-bar";
import { PageProvider } from "../page/page-context";
import { ThreadHeader } from "./thread-header";

afterEach(cleanup);

describe("ThreadHeader", () => {
  it("shows who it is, one line about it, labels and actions", () => {
    const { container } = render(<ThreadHeader leading={<Avatar size="xl" name="Hanna Vos" />} title="Hanna Vos" description="hanna@example.com" labels={<Badge size="sm">Workshop</Badge>} actions={<Button aria-label="More actions" />} />);
    expect(screen.getByRole("heading", { level: 2, name: "Hanna Vos" })).toHaveClass("text-reading", "font-semibold");
    expect(screen.getByText("hanna@example.com")).toBeInTheDocument();
    expect(screen.getByText("Workshop")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "More actions" })).toBeInTheDocument();
    expect(container.querySelector('[data-slot="thread-header-leading"]')).toHaveClass("[&>[data-slot=avatar]]:size-(--size-step-9)");
  });

  it("draws only the title when that is all it has", () => {
    const { container } = render(<ThreadHeader title="Hanna Vos" headingLevel={3} />);
    expect(screen.getByRole("heading", { level: 3 })).toBeInTheDocument();
    for (const part of ["leading", "labels", "actions"]) expect(container.querySelector(`[data-slot="thread-header-${part}"]`), part).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("truncates long names, keeps the full text and gives its actions a second row before the name disappears", () => {
    const long = "Rijwielhersteldersvereniging Kleine Kattenburgerstraat en omstreken";
    const { container } = render(<ThreadHeader title={long} description={long} actions={<Button>Assign</Button>} />);
    expect(screen.getByRole("heading")).toHaveClass("min-w-0", "truncate");
    expect(screen.getByRole("heading")).toHaveAttribute("title", long);
    expect(container.querySelector("p")).toHaveClass("truncate");
    expect(container.querySelector('[data-slot="thread-header-actions"]')).toHaveClass("justify-end", "whitespace-nowrap");
    expect(container.querySelector('[data-slot="thread-header-name"]')!.parentElement).toHaveClass("basis-(--size-step-24)");
    expect(container.querySelector('[data-slot="thread-header"]')!.firstElementChild).toHaveClass("flex-wrap");
  });

  it("lets labels give way to the name, one at a time", () => {
    const { container } = render(<ThreadHeader title="Annemarie van der Westhuizen" labels={<><Badge size="sm">Workshop</Badge><Badge size="sm">Parts</Badge></>} />);
    const name = container.querySelector('[data-slot="thread-header-name"]');
    expect(name).toHaveClass("flex-wrap", "overflow-clip", "h-(--size-step-5)");
    expect(name).toContainElement(screen.getByText("Parts"));
    expect(container.querySelector('[data-slot="thread-header-labels"]')).toHaveClass("contents");
  });

  it("goes back, with the app's words, mirrored for right-to-left", () => {
    const onBack = vi.fn();
    const { rerender } = render(<KitProvider motion={false} messages={{ Back: "Terug" }}><ThreadHeader title="Hanna Vos" onBack={onBack} /></KitProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Terug" }));
    expect(onBack).toHaveBeenCalledOnce();
    expect(screen.getByRole("button").querySelector("svg")).toHaveClass("rtl:rotate-180");
    rerender(<ThreadHeader title="Hanna Vos" onBack={onBack} backLabel="Back to conversations" backUntil="lg" />);
    expect(screen.getByRole("button", { name: "Back to conversations" })).toHaveClass("lg:hidden");
  });

  it("leaves the page's own title alone", () => {
    render(<PageProvider><PageBar crumbs={[{ label: "Inbox" }]} /><ThreadHeader title="Hanna Vos" /></PageProvider>);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Inbox");
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Hanna Vos");
  });
});
