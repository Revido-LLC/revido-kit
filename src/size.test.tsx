import { readFileSync, readdirSync } from "node:fs";
import { relative, resolve } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { defineTokens } from "./tokens/definitions";
import { revidoTheme } from "./tokens/theme";

const root = resolve(__dirname, "..");
const identity = new Set(["avatar", "badge", "count-chip", "icon", "icon-tile", "separator", "spinner", "switch"]);
const overlays = new Set(["Popover", "Menu", "Dialog", "Sheet", "Peek"]);
const overlayRoots = new Set(["popover", "menu", "dialog", "sheet", "peek", "tooltip"]);
const positionedRoots = new Set(["count-chip", "responsive-panel"]);
// Roots whose size is their own state (sidebar rail vs full width): token values only, with a `// size-exception:` reason.
const stateSizedRoots = new Set(["sidebar"]);
// Roots with a prop that is a size, as on the native element: only a height made from that prop, with the same comment.
const propSizedRoots = new Map([["textarea", "min-h-[calc(var(--textarea-rows)*1lh"]]);
// A native table is only as wide as its content, whatever its parent says: it has to ask for the full width itself.
// The box around an input stands in for it, and an input of the Kit is as wide as its place, also in a field that lines up at the start.
const fillingRoots = new Set(["table", "field-touch-area"]);
const readingSurfaces = new Set(["conversation-empty", "prose"]);
const dimension = /(?:^|:)(?:!?-?)(?:w|h|min-w|max-w|min-h|max-h|size)-(.+)$/;
const rawFixed = /(?:^|:)(?:!?-?)(?:w|h|min-w|max-w|min-h|max-h|size)-(?:\d+(?:\.\d+)?|\[\d+(?:\.\d+)?(?:px|rem|em|%)\])(?:!|$)/;
const outerPosition = /(?:^|:)(?:absolute|fixed|sticky)$/;

function filesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(dir, entry.name);
    return entry.isDirectory() ? filesUnder(path) : /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$|\.d\.ts$/.test(entry.name) ? [path] : [];
  });
}

function classTokens(attribute: ts.JsxAttribute): string[] {
  const tokens: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node)) tokens.push(...node.text.split(/\s+/));
    ts.forEachChild(node, visit);
  };
  visit(attribute);
  return tokens;
}

function violations(file: string, source: string): string[] {
  const parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const errors: string[] = [];
  const stem = file.split("/").at(-1)?.replace(/\.tsx$/, "");
  const visit = (node: ts.Node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const attrs = node.attributes.properties;
      const slot = attrs.find((attr): attr is ts.JsxAttribute => ts.isJsxAttribute(attr) && attr.name.getText(parsed) === "data-slot");
      const classes = attrs.find((attr): attr is ts.JsxAttribute => ts.isJsxAttribute(attr) && attr.name.getText(parsed) === "className");
      const tag = node.tagName.getText(parsed);
      const rootSlot = slot?.initializer && ts.isStringLiteral(slot.initializer) ? slot.initializer.text : null;
      if (classes) {
        for (const token of classTokens(classes)) {
          if (token.startsWith("[&")) continue; // descendant parts are sized inside their owner
          const markedPosition = positionedRoots.has(stem ?? "") && classes.getText(parsed).includes("// position-exception:");
          if (rootSlot === stem && outerPosition.test(token) && !overlayRoots.has(stem ?? "") && !markedPosition) {
            errors.push(`${file}:${parsed.getLineAndCharacterOfPosition(classes.getStart(parsed)).line + 1}: root ${token}`);
          }
          const match = token.match(dimension);
          if (!match) continue;
          const value = match[1]!;
          if (rootSlot === stem && !identity.has(stem ?? "") && !["min-w-0", "min-h-0"].includes(token)) {
            // Reading surfaces may cap their measure; overlays map size props to tokens and viewport caps.
            const readingCap = readingSurfaces.has(stem ?? "") && token.startsWith("max-w-");
            const overlayCap = overlayRoots.has(stem ?? "") && (value.startsWith("(") || value === "full");
            const stateSize = stateSizedRoots.has(stem ?? "") && value.startsWith("(--") && classes.getText(parsed).includes("// size-exception:");
            const sizeProp = propSizedRoots.get(stem ?? "");
            const propSize = sizeProp !== undefined && token.startsWith(sizeProp) && classes.getText(parsed).includes("// size-exception:");
            const fills = fillingRoots.has(stem ?? "") && token === "w-full";
            if (!readingCap && !overlayCap && !stateSize && !propSize && !fills) errors.push(`${file}:${parsed.getLineAndCharacterOfPosition(classes.getStart(parsed)).line + 1}: root ${token}`);
          }
          if (overlays.has(tag) && /^(?:\d|\[)/.test(value)) errors.push(`${file}:${parsed.getLineAndCharacterOfPosition(classes.getStart(parsed)).line + 1}: overlay ${token}`);
        }
      }
      const style = attrs.find((attr): attr is ts.JsxAttribute => ts.isJsxAttribute(attr) && attr.name.getText(parsed) === "style");
      if (rootSlot === stem && style?.initializer && ts.isJsxExpression(style.initializer) && style.initializer.expression && ts.isObjectLiteralExpression(style.initializer.expression) && !overlayRoots.has(stem ?? "")) {
        for (const property of style.initializer.expression.properties) {
          if (ts.isPropertyAssignment(property) && /^(?:width|height|minWidth|maxWidth|minHeight|maxHeight|position)$/.test(property.name.getText(parsed))) {
            errors.push(`${file}:${parsed.getLineAndCharacterOfPosition(property.getStart(parsed)).line + 1}: root style ${property.name.getText(parsed)}`);
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(parsed);
  return errors;
}

function rawInternalSizes(file: string, source: string): string[] {
  const parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const errors: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node)) {
      for (const token of node.text.split(/\s+/)) {
        if (rawFixed.test(token) && !/(?:^|:)(?:w|h|min-w|min-h|size)-0!?$/.test(token)) {
          errors.push(`${file}:${parsed.getLineAndCharacterOfPosition(node.getStart(parsed)).line + 1}: ${token}`);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(parsed);
  return errors;
}

describe("Kit component sizing", () => {
  it("rejects root dimensions and raw overlay sizes in samples", () => {
    for (const token of ["w-80", "h-40", "min-w-32", "max-h-96", "w-full", "h-fit", "size-9"]) {
      expect(violations("src/components/card/card.tsx", `<div data-slot="card" className="${token}" />`), token).toHaveLength(1);
    }
    expect(violations("src/components/card/card.tsx", '<div data-slot="card" className="flex min-w-0 flex-1" />')).toEqual([]);
    expect(violations("sample.tsx", '<Popover className="w-80 p-2" />')).toHaveLength(1);
    expect(violations("sample.tsx", '<Dialog className="h-160" />')).toHaveLength(1);
    expect(violations("sample.tsx", '<Popover size="md" className="p-2" />')).toEqual([]);
    expect(violations("src/components/card/card.tsx", '<div data-slot="card" className="fixed top-0" />')).toHaveLength(1);
    expect(violations("src/components/card/card.tsx", '<div data-slot="card" style={{ width: 320 }} />')).toHaveLength(1);
    expect(rawInternalSizes("sample.tsx", 'const part = "h-8 md:w-64 size-4 max-w-[85%]";')).toHaveLength(4);
    expect(rawInternalSizes("sample.tsx", 'const part = "h-(--size-step-8) md:w-(--size-step-64) size-(--size-step-4)";')).toEqual([]);
  });

  it("keeps Kit roots parent sized and overlay widths token mapped", () => {
    const files = [...["components", "lib", "map", "agent", "compose"].flatMap((dir) => filesUnder(resolve(root, "src", dir))), ...filesUnder(resolve(root, "src/editor")).filter((path) => path.endsWith(".examples.tsx"))];
    const rootErrors = files.flatMap((path) => violations(relative(root, path), readFileSync(path, "utf8")));
    expect(rootErrors, rootErrors.join("\n")).toEqual([]);
    const rawErrors = ["components", "editor", "lib", "map", "agent", "compose"].flatMap((dir) => filesUnder(resolve(root, "src", dir))).flatMap((path) => rawInternalSizes(relative(root, path), readFileSync(path, "utf8")));
    expect(rawErrors, rawErrors.join("\n")).toEqual([]);
    const scale = defineTokens(revidoTheme);
    expect(scale.find((token) => token.name === "size-step-4")?.light).toBe("1rem");
    expect(scale.find((token) => token.name === "size-step-160")?.light).toBe("40rem");
  });
});
