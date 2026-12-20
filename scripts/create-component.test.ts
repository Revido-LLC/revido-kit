import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  appendComponentExport,
  COMPONENT_NAME_PATTERN,
  scaffoldComponent,
  toPascalCase,
} from "./create-component";

const roots: string[] = [];

function tempRoot(): string {
  const root = mkdtempSync(join(tmpdir(), "revido-scaffold-"));
  roots.push(root);
  mkdirSync(join(root, "src", "components"), { recursive: true });
  writeFileSync(join(root, "src", "components", "index.ts"), 'export * from "./badge";\n');
  return root;
}

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

describe("COMPONENT_NAME_PATTERN", () => {
  it.each(["status-label", "badge", "chart2", "a-1-b"])("accepts %s", (name) => {
    expect(COMPONENT_NAME_PATTERN.test(name)).toBe(true);
  });

  it.each(["Badge", "badge_2", "-badge", "badge--x", "2badge", "badge-", ""])("rejects %s", (name) => {
    expect(COMPONENT_NAME_PATTERN.test(name)).toBe(false);
  });
});

describe("toPascalCase", () => {
  it("converts kebab-case to the exported name", () => {
    expect(toPascalCase("status-label")).toBe("StatusLabel");
    expect(toPascalCase("badge")).toBe("Badge");
  });
});

describe("scaffoldComponent", () => {
  it("writes the four component files with the exported name", () => {
    const root = tempRoot();
    const result = scaffoldComponent({ rootDir: root, name: "status-label" });

    expect(result.componentName).toBe("StatusLabel");
    expect(result.written).toHaveLength(4);
    for (const fileName of ["status-label.tsx", "index.ts", "status-label.examples.tsx", "status-label.test.tsx"]) {
      expect(existsSync(join(result.directory, fileName)), fileName).toBe(true);
    }
    expect(readFileSync(join(result.directory, "status-label.tsx"), "utf8")).toContain(
      "export function StatusLabel",
    );
    expect(readFileSync(join(result.directory, "index.ts"), "utf8")).toBe(
      'export { StatusLabel, type StatusLabelProps } from "./status-label";\n',
    );
  });

  it("puts the requested category in the examples metadata", () => {
    const root = tempRoot();
    const result = scaffoldComponent({ rootDir: root, name: "search-field", category: "forms" });
    const examples = result.files.find((file) => file.path.endsWith(".examples.tsx"));
    expect(examples?.content).toContain('category: "forms"');
  });

  it("rejects an invalid name before touching disk", () => {
    const root = tempRoot();
    expect(() => scaffoldComponent({ rootDir: root, name: "StatusLabel" })).toThrow(/kebab-case/);
    expect(existsSync(join(root, "src", "components", "StatusLabel"))).toBe(false);
  });

  it("rejects an unknown category", () => {
    const root = tempRoot();
    expect(() =>
      scaffoldComponent({ rootDir: root, name: "status-label", category: "nope" as never }),
    ).toThrow(/Unknown category/);
  });

  it("refuses to overwrite an existing component folder", () => {
    const root = tempRoot();
    scaffoldComponent({ rootDir: root, name: "status-label" });
    expect(() => scaffoldComponent({ rootDir: root, name: "status-label" })).toThrow(/already exists/);
  });

  it("builds files in memory for a dry run without writing", () => {
    const root = tempRoot();
    const result = scaffoldComponent({ rootDir: root, name: "status-label", dryRun: true });
    expect(result.files).toHaveLength(4);
    expect(result.written).toEqual([]);
    expect(existsSync(result.directory)).toBe(false);
  });
});

describe("appendComponentExport", () => {
  it("adds the barrel export once, kept sorted", () => {
    const root = tempRoot();

    expect(appendComponentExport(root, "accordion")).toMatchObject({ appended: true });
    expect(readFileSync(join(root, "src", "components", "index.ts"), "utf8")).toBe(
      'export * from "./accordion";\nexport * from "./badge";\n',
    );

    expect(appendComponentExport(root, "accordion")).toMatchObject({ appended: false });
    expect(readFileSync(join(root, "src", "components", "index.ts"), "utf8")).toBe(
      'export * from "./accordion";\nexport * from "./badge";\n',
    );
  });

  it("appends after every existing export when the name sorts last", () => {
    const root = tempRoot();
    appendComponentExport(root, "zebra");
    expect(readFileSync(join(root, "src", "components", "index.ts"), "utf8")).toBe(
      'export * from "./badge";\nexport * from "./zebra";\n',
    );
  });
});
