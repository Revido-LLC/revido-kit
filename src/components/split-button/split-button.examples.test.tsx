// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta, examples } from "./split-button.examples";
import { meta as copyMeta } from "../copy-page-menu/copy-page-menu.examples";

afterEach(cleanup);

describe("SplitButton examples", () => {
  it("documents the reusable action primitive with an interactive playground", () => {
    expect(meta.component).toBe("SplitButton");
    expect(meta.category).toBe("actions");
    expect(meta.status).toBe("beta");
    expect(meta.controls).toBeDefined();
    expect(meta.playground).toBeDefined();
    expect(Object.keys(meta.controls!)).toEqual(expect.arrayContaining([
      "label", "icon", "variant", "size", "successLabel", "menuItems", "isDisabled",
    ]));
    render(meta.playground!({ label: "Duplicate", icon: false, variant: "outline", size: "sm", successLabel: "Duplicated", menuItems: 4, isDisabled: false, menuDisabled: false }, () => {}));
    expect(screen.getByRole("button", { name: "Duplicate" })).toHaveClass("bg-background-raised", "text-xs");
    expect(screen.getByRole("group")).toHaveClass("h-control-compact");
    expect(screen.getByRole("button", { name: "Duplicate" }).querySelector('[data-slot="split-button-label"] svg')).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "More options" }));
    expect(screen.getAllByRole("menuitem")).toHaveLength(4);
  });

  it("applies icon, size and disabled controls and generates a matching SplitButton snippet", () => {
    const values = { label: "Create", icon: true, variant: "secondary", size: "lg", successLabel: "Created", menuItems: 2, isDisabled: true, menuDisabled: true };
    render(meta.playground!(values, () => {}));
    const primary = screen.getByRole("button", { name: "Create" });
    expect(primary).toBeDisabled();
    expect(primary.querySelector('[data-slot="split-button-label"] svg')).toBeInTheDocument();
    expect(screen.getByRole("group")).toHaveClass("h-9", "bg-secondary");
    const code = meta.playgroundCode!(values);
    expect(code).toContain('<SplitButton label="Create"');
    expect(code).toContain('variant="secondary"');
    expect(code).toContain('successLabel="Created"');
    expect(code).toContain("isDisabled");
    expect(code).toContain("menuDisabled");
    expect(code.match(/<MenuItem /g)).toHaveLength(2);
  });

  it("shows copy, save, export, create and merge usages with their ordinary menu choices", () => {
    for (const example of examples) render(example.render());
    for (const label of ["Copy page", "Save", "Export", "Create deal", "Merge"]) {
      expect(screen.getAllByRole("button", { name: label }).length).toBeGreaterThan(0);
    }
    expect(examples.some((example) => example.code.includes("Save and close") && example.code.includes("Save as template"))).toBe(true);
    expect(examples.some((example) => example.code.includes("CSV") && example.code.includes("PDF") && example.code.includes("Copy link"))).toBe(true);
    expect(examples.some((example) => example.code.includes("From template") && example.code.includes("With AI"))).toBe(true);
    expect(examples.some((example) => example.code.includes("Squash") && example.code.includes("Rebase"))).toBe(true);
  });

  it("presents CopyPageMenu as the docs preset and gives its hub a reusable SplitButton playground", () => {
    expect(copyMeta.description).toContain("A SplitButton preset for docs pages; for any other primary-action-plus-options use SplitButton.");
    expect(copyMeta.related).toContain("SplitButton");
    expect(copyMeta.controls).toBe(meta.controls);
    expect(copyMeta.playground).toBe(meta.playground);
    expect(copyMeta.playgroundCode).toBe(meta.playgroundCode);
  });
});
