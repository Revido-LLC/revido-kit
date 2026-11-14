// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ReferenceChip } from "./reference-chip";
import type { ReferenceSource } from "./types";

afterEach(cleanup);
const user: ReferenceSource = { id: "user", label: "People", search: async () => [] };
describe("ReferenceChip", () => {
  it("renders a project-specific chip and safe read-only link", () => {
    render(<ReferenceChip attrs={{ type: "user", id: "u1", label: "Ana" }} sources={[{ ...user, renderChip: (attrs) => <strong>{attrs.label} · Designer</strong>, href: (attrs) => `/people/${attrs.id}` }]} />);
    expect(screen.getByRole("link", { name: "Ana · Designer" })).toHaveAttribute("href", "/people/u1");
    expect(screen.getByRole("link", { name: "Ana · Designer" })).toHaveClass("bg-muted", "border-border-subtle", "text-foreground");
  });
  it("uses a neutral stored-label fallback for unknown types and refuses executable hrefs", () => {
    const { container } = render(<ReferenceChip attrs={{ type: "unknown", id: "x1", label: "Archived record" }} sources={[]} />);
    expect(screen.getByText("Archived record")).toHaveClass("bg-muted");
    expect(container.querySelector("a")).toBeNull();
    render(<ReferenceChip attrs={{ type: "user", id: "u1", label: "Ana" }} sources={[{ ...user, href: () => "javascript:alert(1)" }]} />);
    expect(screen.queryByRole("link")).toBeNull();
  });
  it("requires Cmd/Ctrl+click before following an editable chip link", () => {
    const navigate = vi.fn();
    render(<ReferenceChip attrs={{ type: "user", id: "u1", label: "Ana" }} editable onNavigate={navigate} sources={[{ ...user, href: () => "/people/u1" }]} />);
    fireEvent.click(screen.getByText("Ana"));
    expect(navigate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("Ana"), { metaKey: true });
    expect(navigate).toHaveBeenCalledWith("/people/u1");
  });
});
