// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta, examples } from "./split-button.examples";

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
    expect(screen.getByRole("button", { name: "Duplicate" })).toHaveClass("bg-background-control", "text-xs");
    expect(screen.getByRole("group")).toHaveClass("h-control-height-sm");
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
    expect(screen.getByRole("group")).toHaveClass("h-control-height-lg", "bg-secondary");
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

  it("shows the docs Copy page pattern as a plain SplitButton example, not a separate component", () => {
    const copyPage = examples.find((example) => example.name === "Copy page in docs");
    expect(copyPage?.code).toContain('<SplitButton label="Copy page"');
    expect(copyPage?.code).toContain("Copy link for AI agents");
    expect(meta.related).not.toContain("CopyPageMenu");
  });
});

describe("split-button overview preview", () => {
  it("shows one compact interaction", () => {
    render(meta.preview!());
    expect(screen.getAllByRole("group")).toHaveLength(2);
    const save = screen.getByRole("button", { name: "Save" });
    const exportButton = screen.getByRole("button", { name: "Export" });
    expect(save.closest('[data-slot="split-button"]')).toHaveClass("bg-primary");
    expect(exportButton.closest('[data-slot="split-button"]')).toHaveClass("bg-background-control");
    expect(screen.getAllByRole("button", { name: "More options" })).toHaveLength(2);
    fireEvent.click(screen.getAllByRole("button", { name: "More options" })[1]!);
    expect(screen.getByRole("menuitem", { name: "Export PDF" })).toBeInTheDocument();
  });
});

describe("SplitButton example matrices", () => {
  it("keeps every variant and size in the full comparison", () => {
    render(examples.find((example) => example.name === "Variants and sizes")!.render());
    const matrix = screen.getByRole("table", { name: "SplitButton variants and sizes" });
    expect(within(matrix).getAllByRole("rowheader").map((header) => header.textContent)).toEqual(["primary", "secondary", "outline", "ghost"]);
    expect(within(matrix).getAllByRole("columnheader").map((header) => header.textContent)).toEqual(["", "xs", "sm", "md", "lg"]);
    expect(within(matrix).getAllByRole("cell")).toHaveLength(16);
    expect(within(matrix).getAllByRole("button", { name: "Save" })).toHaveLength(16);
    fireEvent.click(within(matrix).getAllByRole("button", { name: "More options" })[0]!);
    expect(screen.getByRole("menuitem", { name: "Save and close" })).toBeInTheDocument();
  });

  it("keeps pending, disabled and error controls in a state matrix", () => {
    render(examples.find((example) => example.name === "Feedback and disabled states")!.render());
    const matrix = screen.getByRole("table", { name: "SplitButton feedback states" });
    expect(within(matrix).getAllByRole("cell")).toHaveLength(5);
    expect(within(matrix).getByRole("button", { name: "Retry save" })).toBeInTheDocument();
    const disabled = within(matrix).getByRole("rowheader", { name: "Disabled" }).parentElement!;
    expect(within(disabled).getByRole("button", { name: "Save" })).toBeDisabled();
  });
});
