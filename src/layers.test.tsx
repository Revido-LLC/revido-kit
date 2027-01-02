// @vitest-environment jsdom
import { readFileSync, readdirSync } from "node:fs";
import { relative, resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { domAnimation, LazyMotion, MotionGlobalConfig } from "motion/react";
import ts from "typescript";
import { useState } from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { Button } from "./components/button/button";
import { Dialog } from "./components/dialog/dialog";
import { Menu, MenuItem, MenuTrigger } from "./components/menu/menu";
import { Popover, PopoverTrigger } from "./components/popover/popover";
import { Sheet } from "./components/sheet/sheet";
import { Tooltip } from "./components/tooltip/tooltip";
import { defineTokens } from "./tokens/definitions";
import { renderThemeCss } from "./tokens/render";
import { revidoTheme } from "./tokens/theme";

const root = resolve(__dirname, "..");
const layers = ["raised", "sticky", "sticky-header", "sticky-corner", "overlay", "modal", "popover", "toast", "tooltip"] as const;

function filesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(dir, entry.name);
    return entry.isDirectory() ? filesUnder(path) : entry.name.endsWith(".tsx") && !entry.name.endsWith(".test.tsx") ? [path] : [];
  });
}

function violations(file: string, source: string): string[] {
  const parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const errors: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node)) {
      const line = parsed.getLineAndCharacterOfPosition(node.getStart(parsed)).line + 1;
      for (const token of node.text.split(/\s+/)) {
        if (/(?:^|:)(?:!?-?)z-(?:\d|\[|drawer\b|dialog\b|lightbox\b|confirmation\b)/.test(token)) errors.push(`${file}:${line}: ${token}`);
      }
    }
    if (ts.isPropertyAssignment(node) && node.name.getText(parsed) === "zIndex" && ts.isNumericLiteral(node.initializer)) {
      errors.push(`${file}:${parsed.getLineAndCharacterOfPosition(node.getStart(parsed)).line + 1}: numeric zIndex`);
    }
    ts.forEachChild(node, visit);
  };
  visit(parsed);
  return errors;
}

beforeAll(() => { MotionGlobalConfig.skipAnimations = true; });
afterAll(() => { MotionGlobalConfig.skipAnimations = false; });
afterEach(cleanup);

describe("Kit semantic layers", () => {
  it("publishes precisely the agreed scale and its Tailwind utilities", () => {
    const tokens = defineTokens(revidoTheme).filter((token) => token.path.startsWith("layer."));
    const themeCss = renderThemeCss(revidoTheme);
    expect(tokens.map((token) => [token.name, Number(token.light)])).toEqual(layers.map((name, index) => [`layer-${name}`, (index + 1) * 10]));
    for (const name of layers) expect(themeCss).toContain(`--z-index-${name}: var(--layer-${name});`);
  });

  it("catches raw, arbitrary and legacy tiers in samples", () => {
    for (const token of ["z-10", "md:z-[123]", "before:-z-20", "z-drawer", "z-dialog", "z-lightbox", "z-confirmation"]) {
      expect(violations("sample.tsx", `const classes = "${token}";`), token).toHaveLength(1);
    }
    expect(violations("sample.tsx", "const style = { zIndex: 35 }; ")).toHaveLength(1);
    expect(violations("sample.tsx", 'const classes = "z-raised z-sticky z-popover z-overlay z-modal z-toast z-tooltip";')).toEqual([]);
  });

  it("keeps component and example code on the named tiers", () => {
    expect(["src/components", "src/lib", "src/map", "src/agent", "src/compose"].flatMap((dir) => filesUnder(resolve(root, dir))).flatMap((path) => violations(relative(root, path), readFileSync(path, "utf8")))).toEqual([]);
  });

  it("mounts a popover inside its dialog panel", () => {
    render(<Dialog isOpen onOpenChange={() => {}} aria-label="Edit"><PopoverTrigger><Button>Details</Button><Popover aria-label="Details panel">Ready</Popover></PopoverTrigger></Dialog>);
    fireEvent.click(screen.getByRole("button", { name: "Details" }));
    const modal = document.querySelector('[data-slot="dialog-overlay"] > .z-modal');
    expect(modal).toContainElement(document.querySelector('[data-slot="popover"]'));
    expect(document.querySelector('[data-slot="popover"]')).toHaveClass("z-popover");
  });

  it("mounts a menu inside its drawer panel", () => {
    render(<LazyMotion features={domAnimation}><Sheet isOpen onOpenChange={() => {}} aria-label="Drawer"><MenuTrigger><Button>Actions</Button><Menu><MenuItem id="edit">Edit</MenuItem></Menu></MenuTrigger></Sheet></LazyMotion>);
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    expect(document.querySelector('[data-slot="sheet-panel"]')).toContainElement(document.querySelector('[data-slot="menu-popover"]'));
    expect(document.querySelector('[data-slot="menu-popover"]')).toHaveClass("z-popover");
  });

  it("puts every modal root on one layer, so the one opened later is on top", () => {
    function DrawerOpensDialog() {
      const [open, setOpen] = useState(false);
      return <Sheet isOpen onOpenChange={() => {}} aria-label="Drawer"><Button onPress={() => setOpen(true)}>Answer questions</Button><Dialog isOpen={open} onOpenChange={setOpen} aria-label="Questions">Ready</Dialog></Sheet>;
    }
    render(<LazyMotion features={domAnimation}><DrawerOpensDialog /></LazyMotion>);
    fireEvent.click(screen.getByRole("button", { name: "Answer questions" }));
    const sheetRoot = document.querySelector('[data-slot="sheet-overlay"]');
    const dialogRoot = document.querySelector('[data-slot="dialog-overlay"]');
    expect(sheetRoot).toHaveClass("z-modal");
    expect(dialogRoot).toHaveClass("z-modal");
    // Same layer: a dialog opened from the drawer is either portalled into the drawer's panel (a descendant paints
    // above its container) or mounted after it at the root (DOM order decides) — never before it.
    const relation = sheetRoot!.compareDocumentPosition(dialogRoot!);
    expect(sheetRoot!.contains(dialogRoot) || Boolean(relation & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
  });

  it("orders popover above modal: a popover opened from a drawer or dialog may portal to the page root", () => {
    const values = new Map(defineTokens(revidoTheme).filter((token) => token.path.startsWith("layer.")).map((token) => [token.name, Number(token.light)]));
    expect(values.get("layer-modal")).toBeGreaterThan(values.get("layer-overlay")!);
    expect(values.get("layer-popover")).toBeGreaterThan(values.get("layer-modal")!);
    expect(values.get("layer-toast")).toBeGreaterThan(values.get("layer-popover")!);
  });

  it("orders tooltip above popover and toast above modal", () => {
    const values = new Map(defineTokens(revidoTheme).filter((token) => token.path.startsWith("layer.")).map((token) => [token.name, Number(token.light)]));
    expect(values.get("layer-tooltip")).toBeGreaterThan(values.get("layer-popover")!);
    expect(values.get("layer-toast")).toBeGreaterThan(values.get("layer-modal")!);
    render(<Tooltip content="Help" defaultOpen><Button>Hover</Button></Tooltip>);
    expect(screen.getByRole("tooltip")).toHaveClass("z-tooltip");
  });
});
