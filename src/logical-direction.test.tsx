// @vitest-environment jsdom
import { readFileSync, readdirSync } from "node:fs";
import { relative, resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import ts from "typescript";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KanbanBoard, KanbanColumn } from "./components/kanban/kanban";
import { Menu, MenuItem, MenuTrigger } from "./components/menu/menu";
import { RecordDrawer } from "./components/record-drawer/record-drawer";
import { SearchField } from "./components/search-field/search-field";
import { Button } from "./components/button/button";

const root = resolve(__dirname, "..");
const physical = /(?:^|:)(?:!?-?)(?:(?:pl|pr|ml|mr|left|right|border-l|border-r|rounded-l|rounded-r|text-left|text-right|scroll-pl|scroll-pr)-(?:\d|\[|\(|px\b|full\b|auto\b|none\b|pill\b|card\b|sm\b)|border-[lr]$|text-(?:left|right)$)/;
const styleNames = new Set(["left", "right", "paddingLeft", "paddingRight", "marginLeft", "marginRight", "borderLeft", "borderRight", "scrollPaddingLeft", "scrollPaddingRight"]);

function filesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(dir, entry.name);
    return entry.isDirectory() ? filesUnder(path) : entry.name.endsWith(".tsx") && !entry.name.endsWith(".test.tsx") ? [path] : [];
  });
}

function violations(file: string, source: string): string[] {
  const parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const errors: string[] = [];
  const marked = (node: ts.Node) => {
    const prefix = source.slice(Math.max(0, node.getStart(parsed) - 240), node.getStart(parsed));
    const comments = prefix.match(/(?:\/\/ (?:direction|position)-exception: [^\n]+\n\s*)+$/)?.[0];
    return !!comments && /\/\/ direction-exception: [^\n]+/.test(comments);
  };
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node)) {
      const tokens = node.text.split(/\s+/).filter((token) => physical.test(token));
      if (tokens.length && !marked(node)) errors.push(`${file}:${parsed.getLineAndCharacterOfPosition(node.getStart(parsed)).line + 1}: ${tokens.join(" ")}`);
    }
    if (ts.isPropertyAssignment(node) && styleNames.has(node.name.getText(parsed))) {
      let parent: ts.Node | undefined = node.parent;
      let isStyle = false;
      while (parent && !ts.isSourceFile(parent)) {
        if (ts.isJsxAttribute(parent) && parent.name.getText(parsed) === "style") { isStyle = true; break; }
        if (ts.isVariableDeclaration(parent) && parent.name.getText(parsed) === "style") { isStyle = true; break; }
        parent = parent.parent;
      }
      if (isStyle && !marked(node)) errors.push(`${file}:${parsed.getLineAndCharacterOfPosition(node.getStart(parsed)).line + 1}: ${node.name.getText(parsed)} style`);
    }
    ts.forEachChild(node, visit);
  };
  visit(parsed);
  return errors;
}

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("Kit logical direction", () => {
  it("catches physical classes and styles, including variants, in samples", () => {
    for (const token of ["pl-4", "md:pr-2", "[&_p]:text-right", "-left-1", "border-r", "rounded-l-pill", "scroll-pr-4"]) {
      expect(violations("sample.tsx", `const classes = "${token}";`), token).toHaveLength(1);
    }
    expect(violations("sample.tsx", "const view = <div style={{ left: 10 }} />;")).toHaveLength(1);
    expect(violations("sample.tsx", 'const classes = "ps-4 pe-2 start-0 border-s rounded-e-pill text-end scroll-pe-4";')).toEqual([]);
    expect(violations("sample.tsx", 'const classes = // direction-exception: physical chart axis\n "left-0";')).toEqual([]);
    expect(violations("sample.tsx", 'const first = // direction-exception: physical chart axis\n "left-0"; const second = "right-0";')).toHaveLength(1);
  });

  it("keeps component and example render code logical except marked physical coordinates", () => {
    const files = [...["components", "map", "agent", "compose"].flatMap((dir) => filesUnder(resolve(root, "src", dir))), ...filesUnder(resolve(root, "src/editor")).filter((path) => path.endsWith(".examples.tsx")), resolve(root, "src/lib/example-matrix.tsx")];
    expect(files.flatMap((path) => violations(relative(root, path), readFileSync(path, "utf8")))).toEqual([]);
  });

  it("renders RecordDrawer's property rail on the logical start side in RTL", () => {
    render(<div dir="rtl"><RecordDrawer embedded isOpen onOpenChange={vi.fn()} recordType="item" title="تفاصيل" rail={<span>Properties</span>}>Content</RecordDrawer></div>);
    expect(screen.getByText("Properties").closest('[data-slot="record-rail"]')).toHaveClass("@[44rem]:border-s");
    expect(screen.getByText("Properties").closest('[data-slot="record-rail"]')).not.toHaveClass("@[44rem]:border-l");
  });

  it("renders a Menu's icon, label and shortcut in reading order in RTL", () => {
    render(<div dir="rtl"><MenuTrigger><Button>Actions</Button><Menu><MenuItem id="edit" leading={{ kind: "icon", icon: <span>★</span> }} shortcut="E">Edit</MenuItem></Menu></MenuTrigger></div>);
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    const row = screen.getByRole("menuitem", { name: /Edit/ });
    expect(row.querySelector('[data-slot="option-item-content"]')).toHaveClass("text-start");
    expect(row.textContent).toContain("Edit");
  });

  it("keeps an icon before an Input and its clear action after it in RTL", () => {
    render(<div dir="rtl"><SearchField aria-label="Search" defaultValue="Acme" /></div>);
    const input = screen.getByRole("searchbox");
    const control = input.parentElement!;
    expect(control).toHaveClass("pe-1");
    expect(control.firstElementChild?.tagName.toLowerCase()).toBe("svg");
    expect(control.lastElementChild?.tagName.toLowerCase()).toBe("button");
  });

  it("keeps Kanban's RTL scroll gutter and End navigation", () => {
    const scrollTo = vi.fn();
    render(<div dir="rtl"><KanbanBoard dir="rtl" aria-label="Board"><KanbanColumn name="Todo" count={0} /></KanbanBoard></div>);
    const board = screen.getByRole("region", { name: "Board" });
    Object.defineProperties(board, { clientWidth: { value: 400 }, scrollWidth: { value: 1200 }, scrollTo: { value: scrollTo } });
    expect(board).toHaveClass("scroll-px-4", "md:scroll-px-6");
    fireEvent.keyDown(board, { key: "End" });
    expect(scrollTo).toHaveBeenCalledWith({ left: -800, behavior: "auto" });
  });
});
