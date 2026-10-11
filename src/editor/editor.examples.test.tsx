// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta, examples } from "./editor.examples";
import { loadExamples, renderAllDocs } from "../../scripts/build-docs";
afterEach(cleanup);
describe("Editor examples", () => {
  it("documents all public editor surfaces and their optional import", () => {
    expect(meta.status).toBe("beta");
    expect(meta.subcomponents).toEqual(
      expect.arrayContaining(["EditorComposer", "EditorReadOnly"])
    );
    expect(meta.description).toContain("JSON");
    expect(meta.keyboard).toContain("⌥F10 — focus the format bar");
    expect(examples.length).toBeGreaterThanOrEqual(3);
    for (const example of examples)
      expect(example.code).toContain("@revido-llc/kit/editor");
  });
  it("renders examples without application data or a permanent toolbar", () => {
    for (const example of examples) {
      render(example.render());
      expect(screen.queryByRole("toolbar")).toBeNull();
      cleanup();
    }
  });
  it("demonstrates real document headings, tables and checked tasks", () => {
    render(examples[0]!.render());
    expect(
      screen.getByRole("heading", { name: "Delivery plan" })
    ).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getAllByRole("checkbox")[0]).toBeChecked();
    expect(screen.getAllByRole("checkbox")[0]?.closest("li")).toHaveAttribute(
      "data-type",
      "taskItem"
    );
  });
  it("discovers the optional entry only for the hub and generates correct import instructions", async () => {
    expect(
      (await loadExamples()).some((e) => e.meta.component === "Editor")
    ).toBe(false);
    const docs = await renderAllDocs();
    expect(docs["docs/editor.md"]).toContain('from "@revido-llc/kit/editor"');
    expect(docs["examples.ts"]).toContain("../editor/editor.examples");
    const registry = JSON.parse(docs["registry.json"]!);
    expect(
      registry.components
        .find((c: { component: string }) => c.component === "Editor")
        .props.map((p: { name: string }) => p.name)
    ).toContain("mentionProvider");
  }, 120000);
});
