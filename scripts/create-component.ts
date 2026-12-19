/**
 * Scaffolds a new Kit component folder.
 *
 *   tsx scripts/create-component.ts <name> [--category=forms] [--dry-run]
 *
 * The pure `scaffoldComponent` helper takes a root directory, so tests run
 * against a temp dir and never touch the real `src/components/`.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { ComponentCategory } from "../src/lib/examples";

export const COMPONENT_NAME_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

export const COMPONENT_CATEGORIES = [
  "actions",
  "forms",
  "data-display",
  "feedback",
  "overlays",
  "navigation",
  "layout",
] as const satisfies readonly ComponentCategory[];

export type ScaffoldCategory = (typeof COMPONENT_CATEGORIES)[number];

export interface ScaffoldOptions {
  /** Project root (contains `src/components/`). */
  rootDir: string;
  /** Kebab-case folder and file name, e.g. `status-label`. */
  name: string;
  category?: ScaffoldCategory;
  /** Build the files in memory without touching disk. */
  dryRun?: boolean;
}

export interface ScaffoldFile {
  path: string;
  content: string;
}

export interface ScaffoldResult {
  name: string;
  componentName: string;
  directory: string;
  files: ScaffoldFile[];
  exportLine: string;
  dryRun: boolean;
  /** Files actually written (empty for a dry run). */
  written: string[];
}

export interface AppendExportResult {
  path: string;
  appended: boolean;
  line: string;
}

/** `status-label` → `StatusLabel`. */
export function toPascalCase(name: string): string {
  return name
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

export function assertComponentName(name: string): void {
  if (!COMPONENT_NAME_PATTERN.test(name)) {
    throw new Error(
      `Invalid component name "${name}": use kebab-case (lowercase letters and digits, single dashes), e.g. "status-label".`,
    );
  }
}

function assertCategory(category: string): asserts category is ScaffoldCategory {
  if (!(COMPONENT_CATEGORIES as readonly string[]).includes(category)) {
    throw new Error(`Unknown category "${category}". Use one of: ${COMPONENT_CATEGORIES.join(", ")}.`);
  }
}

export function componentTemplates(
  name: string,
  category: ScaffoldCategory = "data-display",
): Array<{ fileName: string; content: string }> {
  const component = toPascalCase(name);
  return [
    {
      fileName: `${name}.tsx`,
      content: `import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

export interface ${component}Props extends ComponentProps<"div"> {
  /** Optional emphasis for the component's main content. */
  emphasis?: "neutral" | "accent";
}

/** One sentence: what ${component} is and when to reach for it. */
export function ${component}({ className, emphasis = "neutral", ...props }: ${component}Props) {
  return (
    <div
      data-slot="${name}"
      data-emphasis={emphasis}
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  );
}
`,
    },
    {
      fileName: "index.ts",
      content: `export { ${component}, type ${component}Props } from "./${name}";\n`,
    },
    {
      fileName: `${name}.examples.tsx`,
      content: `import { defineExamples } from "../../lib/examples";
import { ${component} } from "./${name}";

export const { meta, examples } = defineExamples(
  {
    component: "${component}",
    category: "${category}",
    status: "beta",
    description: "One sentence: what ${component} is.",
    whenToUse: ["When the interface needs ${name}."],
    whenNotToUse: ["When another Kit component already covers the need."],
    preview: () => <${component}>Preview</${component}>,
  },
  [
    {
      name: "Default",
      render: () => <${component}>Content</${component}>,
      code: "<${component}>Content</${component}>",
    },
  ],
);
`,
    },
    {
      fileName: `${name}.test.tsx`,
      content: `// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ${component} } from "./${name}";

afterEach(cleanup);

describe("${component}", () => {
  it("renders its content", () => {
    render(<${component}>Content</${component}>);
    expect(screen.getByText("Content")).toBeInTheDocument();
  });
});
`,
    },
  ];
}

export function scaffoldComponent(options: ScaffoldOptions): ScaffoldResult {
  assertComponentName(options.name);
  const category = options.category ?? "data-display";
  assertCategory(category);

  const directory = resolve(options.rootDir, "src", "components", options.name);
  if (existsSync(directory)) {
    throw new Error(`Component "${options.name}" already exists at ${directory}.`);
  }

  const files = componentTemplates(options.name, category).map(({ fileName, content }) => ({
    path: join(directory, fileName),
    content,
  }));

  if (!options.dryRun) {
    mkdirSync(directory, { recursive: true });
    for (const file of files) writeFileSync(file.path, file.content);
  }

  return {
    name: options.name,
    componentName: toPascalCase(options.name),
    directory,
    files,
    exportLine: `export * from "./${options.name}";`,
    dryRun: options.dryRun ?? false,
    written: options.dryRun ? [] : files.map((file) => file.path),
  };
}

/**
 * Adds the barrel export to `src/components/index.ts` (sorted, idempotent).
 * Returns `appended: false` when the line is already there.
 */
export function appendComponentExport(rootDir: string, name: string): AppendExportResult {
  const path = join(rootDir, "src", "components", "index.ts");
  const line = `export * from "./${name}";`;
  const source = existsSync(path) ? readFileSync(path, "utf8") : "";
  const hasTrailingNewline = source.endsWith("\n");
  const lines = source.split(/\r?\n/);
  if (hasTrailingNewline) lines.pop();
  if (lines.some((entry) => entry.trim() === line)) return { path, appended: false, line };

  const insertAt = lines.findIndex((entry) => {
    const match = /^export \* from "\.\/([^"]+)";/.exec(entry.trim());
    return match?.[1] !== undefined && match[1] > name;
  });
  lines.splice(insertAt === -1 ? lines.length : insertAt, 0, line);

  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${lines.join("\n")}\n`);
  return { path, appended: true, line };
}

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function main(): number {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2),
    allowPositionals: true,
    options: {
      category: { type: "string" },
      "dry-run": { type: "boolean", default: false },
      root: { type: "string" },
    },
  });
  const name = positionals[0];
  if (!name) {
    console.error("usage: tsx scripts/create-component.ts <kebab-case-name> [--category=<category>] [--dry-run]");
    return 1;
  }

  const rootDir = values.root ? resolve(values.root) : projectRoot;
  const result = scaffoldComponent({
    rootDir,
    name,
    category: values.category as ScaffoldCategory | undefined,
    dryRun: values["dry-run"] ?? false,
  });

  for (const file of result.files) console.log(`${result.dryRun ? "would create" : "created"} ${file.path}`);
  if (!result.dryRun) {
    const barrel = appendComponentExport(rootDir, name);
    console.log(`${barrel.appended ? "appended" : "already exported"} ${barrel.line} in ${barrel.path}`);
    console.log("Next: pnpm build:docs");
  }
  return 0;
}

const isMain = process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) process.exitCode = main();
