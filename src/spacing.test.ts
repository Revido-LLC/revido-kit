import { readFileSync, readdirSync } from "node:fs";
import { relative, resolve } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const root = resolve(__dirname, "..");
const breakoutFiles = new Set([
  "src/components/page/page.tsx",
  "src/components/kanban/kanban.tsx",
]);

function filesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(dir, entry.name);
    return entry.isDirectory() ? filesUnder(path) : entry.name.endsWith(".tsx") ? [path] : [];
  });
}

function forbidden(token: string): boolean {
  // A variant chain can contain colons inside brackets. Only the final utility
  // segment matters; the preceding boundary also catches arbitrary variants.
  // `m-0` adds no space: it takes away the browser's own margin of a heading, paragraph or list.
  return token !== "m-0" && /(?:^|:)(?:!|-)?(?:m|mx|my|mt|mb|ml|mr|ms|me|space-x|space-y)-[^\s]+$/.test(token);
}

function violations(file: string, source: string): string[] {
  const parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const lines = source.split(/\r?\n/);
  const results: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node)) {
      const line = parsed.getLineAndCharacterOfPosition(node.getStart(parsed)).line;
      for (const token of node.text.split(/\s+/).filter(forbidden)) {
        const knownSite = file === "src/components/page/page.tsx"
          ? lines[line]?.includes('data-slot="page-edge"') && lines[line]?.includes("breakout &&")
          : file === "src/components/kanban/kanban.tsx" && lines[line]?.includes("breakout &&");
        const breakout = breakoutFiles.has(file)
          && knownSite
          && (line > 0 && lines[line - 1]?.includes("spacing-exception: breakout — padding cannot widen a child"))
          && /^-mx-4$|^md:-mx-6$/.test(token);
        if (!breakout) results.push(`${file}:${line + 1}: ${token}`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(parsed);
  return results;
}

/** Tags that get a margin from the browser. Tailwind's Preflight removes it, but an app can leave that out or style its own headings. */
const WITH_MARGIN = /^(?:h[1-6]|p|ul|ol|menu|dl|dd|figure|blockquote|pre|fieldset|hr|(?:Aria)?Heading)$/;

function withBrowserMargin(file: string, source: string): string[] {
  const parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const results: string[] = [];
  const visit = (node: ts.Node) => {
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && WITH_MARGIN.test(node.tagName.getText(parsed))) {
      const className = node.attributes.properties.find((each) => ts.isJsxAttribute(each) && each.name.getText(parsed) === "className");
      if (!/\bm-0\b/.test(className?.getText(parsed) ?? "")) results.push(`${file}:${parsed.getLineAndCharacterOfPosition(node.getStart(parsed)).line + 1}: <${node.tagName.getText(parsed)}>`);
    }
    ts.forEachChild(node, visit);
  };
  visit(parsed);
  return results;
}

describe("Kit spacing", () => {
  it("takes the browser margin off every heading, paragraph and list of its own", () => {
    expect(withBrowserMargin("a.tsx", 'const a = <><p>Text</p><h2 className={cn("m-0 truncate", look)}>Title</h2></>;')).toEqual(["a.tsx:1: <p>"]);
    const files = ["components", "editor", "map", "compose", "next", "providers", "lib"].flatMap((dir) => filesUnder(resolve(root, "src", dir)))
      .filter((path) => !/\.(?:test|examples|demo|recipe)\.tsx$/.test(path));
    expect(files.flatMap((path) => withBrowserMargin(relative(root, path), readFileSync(path, "utf8")))).toEqual([]);
  });

  it("rejects margin and space utilities, including responsive and descendant variants", () => {
    for (const token of ["mt-2", "-mx-1", "md:ml-auto", "hover:!mb-0", "[&_p]:mt-2", "md:[&_h2]:-mt-2", "space-y-2", "sm:space-x-4"]) {
      expect(violations("src/components/card/card.tsx", `const classes = "${token}";`), token).toHaveLength(1);
    }
    expect(violations("src/components/card/card.tsx", "const classes = `gap-2 ${active ? 'mt-2' : ''} space-y-2`;"))
      .toEqual(["src/components/card/card.tsx:1: mt-2", "src/components/card/card.tsx:1: space-y-2"]);
    expect(violations("src/components/card/card.tsx", "const classes = `mt-2 ${active} mb-4`;"))
      .toEqual(["src/components/card/card.tsx:1: mt-2", "src/components/card/card.tsx:1: mb-4"]);
    expect(violations("src/components/card/card.tsx", 'const classes = "gap-2 px-4";')).toEqual([]);
  });

  it("allows only marked breakouts in PageEdge and KanbanBoard", () => {
    const marker = '// spacing-exception: breakout — padding cannot widen a child\n';
    expect(violations("src/components/page/page.tsx", `${marker}<div data-slot="page-edge" className={cn(breakout && "-mx-4 md:-mx-6")} />`)).toEqual([]);
    expect(violations("src/components/kanban/kanban.tsx", `${marker}breakout && "-mx-4 md:-mx-6",`)).toEqual([]);
    const marked = `${marker}const classes = "-mx-4 md:-mx-6";`;
    expect(violations("src/components/card/card.tsx", marked)).toHaveLength(2);
    expect(violations("src/components/page/page.tsx", marked)).toHaveLength(2);
  });

  it("keeps component, editor, map and example code free of margins and space utilities", () => {
    const files = [
      ...filesUnder(resolve(root, "src/components")),
      ...filesUnder(resolve(root, "src/editor")),
      ...filesUnder(resolve(root, "src/map")),
      ...filesUnder(resolve(root, "src/lib")),
      ...filesUnder(resolve(root, "scripts")).filter((path) => path.endsWith(".examples.tsx")),
      resolve(root, "src/lib/rich-text-styles.ts"),
    ];
    const errors = files.flatMap((path) => {
      const file = relative(root, path);
      const source = readFileSync(path, "utf8");
      if (breakoutFiles.has(file)) expect(source.match(/spacing-exception: breakout — padding cannot widen a child/g)).toHaveLength(1);
      return violations(file, source);
    });
    expect(errors).toEqual([]);
  });
});
