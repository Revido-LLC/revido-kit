/**
 * Generates the Kit's documentation from the co-located `*.examples.tsx` files,
 * the components' TypeScript props/JSDoc and the generated tokens.
 *
 *   pnpm build:docs
 *
 * Outputs (committed; a test asserts they match a fresh run):
 *   src/generated/registry.json     every component: meta + example code + props
 *   src/generated/docs/<slug>.md    one Markdown page per component (served at kit.revido.co/components/<slug>.md)
 *   src/generated/docs/index.json   the same Markdown + llms.txt, importable by route handlers
 *   src/generated/llms.txt          index of foundations and components for agents
 *   src/generated/llms-full.txt     llms.txt plus every component page, separated by `---`
 *   src/generated/search-index.json plain-prose excerpts per page for agent search
 *   src/generated/examples.ts       static import map of every examples file (documentation sites render it live)
 *
 *   LOCALIZATION.md                 the message-key table, from `t("…")` calls
 *   skills/revido-kit/**            the component picker and every `kitVersion` in the shipped skill
 *
 * New `src/components/<name>/<name>.examples.tsx` files are discovered automatically.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { isValidElement } from "react";
import ts from "typescript";
import type { Control, Example, ExamplesMeta } from "../src/lib/examples";
import { classNameDescription } from "./class-name-doc";
import { memberComparator, sortPropsBySource, sortUnionText, sourceDeclarations } from "./manifest/source-order";
import { literalValue, propsToJsonSchema, throwsText, type PropsSchemaResult } from "./manifest/props-schema";
import { buildManifest, renderCatalogs } from "./manifest/build-manifest";
import { loadActionDeclarations } from "./manifest/action-declarations";
import { toAgentManifest, toRuntimeManifest } from "./manifest/small-manifests";
import type { ManifestComponent } from "../src/manifest/types";
import { READINESS_GAPS } from "../src/manifest/readiness-gaps";
import { kitMessageKeys } from "../src/lib/messages";
import { messageUsage } from "./message-usage";
import { commonSources, exampleComponent, importSources } from "./example-component";
import { readableJson } from "./readable-json";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = resolve(root, "src");
const COMPONENTS = resolve(SRC, "components");
const GENERATED = resolve(SRC, "generated");
/** Where the component pages are public. Absolute, so links work from an installed package, npm and the site alike. */
const HUB = "https://kit.revido.co";

// ─── Types ──────────────────────────────────────────────────────────────

export interface PropDoc {
  name: string;
  type: string;
  required: boolean;
  default?: string;
  description?: string;
  deprecated?: string;
  /** The prop's `@throws` notes, joined (see `throwsText`): what it rejects instead of silently falling back. */
  throws?: string;
  /** Where the prop is declared: the Kit itself, React Aria, or the DOM/React types. */
  source: "kit" | "react-aria" | "dom";
}

export interface RegistryExample {
  name: string;
  description?: string;
  code: string;
  layout?: "center" | "fill";
  recipe?: string;
}

export interface RegistryComponent {
  slug: string;
  component: string;
  /** Public data models have no runtime component export. */
  isTypeOnly?: boolean;
  /** Optional feature entry; absent for components from the core package. */
  importPath?: string;
  category: ExamplesMeta["category"];
  status: ExamplesMeta["status"];
  description: string;
  /** JSDoc on the exported component. */
  docs?: string;
  whenToUse: string[];
  whenNotToUse: string[];
  keyboard: string[];
  tokens: string[];
  related: string[];
  subcomponents: string[];
  replacement?: string;
  controls: Record<string, Control>;
  hasPlayground: boolean;
  hasPreview?: boolean;
  /** How the live preview behaves on mount; absent when it behaves like a normal inline example. */
  previewPolicy?: ExamplesMeta["previewPolicy"];
  composedWith?: string;
  playgroundLayout?: "center" | "fill";
  /** Examples file, relative to the repository root. */
  source: string;
  examples: RegistryExample[];
  props: PropDoc[];
}

export interface Registry {
  $description: string;
  components: RegistryComponent[];
  foundations: {
    typeScale: { name: string; className: string; size: string; lineHeight: string }[];
    zIndex: { name: string; className: string; value: number }[];
  };
}

/** One searchable page for agents: metadata plus a plain-prose excerpt. */
export interface SearchIndexEntry {
  slug: string;
  title: string;
  description: string;
  category: string;
  section: string;
  content: string;
}

/** Parts absent from a parent's snippets still get a real copyable usage shape. */
const PART_EXAMPLES: Record<string, string> = {
  ChatSystemNotice: `<ChatSystemNotice>Alex joined the conversation.</ChatSystemNotice>`,
  ChatUnreadDivider: `<ChatUnreadDivider count={3}>Unread messages</ChatUnreadDivider>`,
  ConversationOutline: `<ConversationOutline items={questions} scrollContainer={scrollRef} />`,
  ConversationOutlineButton: `<ConversationOutlineButton items={questions} scrollContainer={scrollRef} />`,
  MessageCopyButton: `<MessageCopyButton text="The assistant answer" />`,
  MessageMark: `<MessageMark tone="brand" />`,
  RecordCard: `<RecordCard summary={recordSummary} />`,
  RecordPeek: `<RecordPeek summary={recordSummary} loadDetail={loadDetail} onClose={closePeek} />`,
  RecordProvider: `<RecordProvider loadSummaries={loadSummaries} loadDetail={loadDetail}><RecordList refs={recordRefs} /></RecordProvider>`,
  ReviewSummaryButton: `<ReviewSummaryButton>Review proposed changes</ReviewSummaryButton>`,
  ReviewValues: `<ReviewValues items={[{ label: "Status", value: "Ready" }]} />`,
  TableFooter: `<Table><TableFooter><TableRow><TableCell>12 results</TableCell></TableRow></TableFooter></Table>`,
};

interface LoadedExamples {
  file: string;
  meta: ExamplesMeta & { playgroundLayout?: "center" | "fill" };
  examples: (Example & { layout?: "center" | "fill" })[];
}

// ─── Discovery ──────────────────────────────────────────────────────────

/** `src/components/<dir>/<file>.examples.tsx`, plus the optional editor and map entries when asked for. Absolute, sorted. */
export function discoverExampleFiles(includeOptional = false): string[] {
  if (!existsSync(COMPONENTS)) return [];
  const components = readdirSync(COMPONENTS, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) =>
      readdirSync(join(COMPONENTS, d.name))
        .filter((f) => f.endsWith(".examples.tsx"))
        .map((f) => join(COMPONENTS, d.name, f)),
    )
    .sort();
  if (!includeOptional) return components;
  const editor = resolve(SRC, "editor/editor.examples.tsx");
  const map = resolve(SRC, "map");
  const maps = existsSync(map) ? readdirSync(map).filter((f) => f.endsWith(".examples.tsx")).map((f) => join(map, f)) : [];
  return [...components, ...(existsSync(editor) ? [editor] : []), ...maps].sort();
}

/** Imports every examples file (tsx / vitest compile them on the fly). */
export async function loadExamples(includeOptional = false): Promise<LoadedExamples[]> {
  const loaded: LoadedExamples[] = [];
  for (const file of discoverExampleFiles(includeOptional)) {
    const mod = (await import(pathToFileURL(file).href)) as { meta?: ExamplesMeta; examples?: Example[] };
    const rel = relative(root, file);
    if (!mod.meta || !Array.isArray(mod.examples)) {
      throw new Error(`${rel} must export \`meta\` and \`examples\` (use defineExamples).`);
    }
    for (const example of mod.examples) {
      if (!example.recipeFile) continue;
      const recipe = await import(pathToFileURL(recipePath(file, example.recipeFile)).href);
      const rendered = example.render();
      if (!isValidElement(rendered) || rendered.type !== recipe.default) {
        throw new Error(`${rel}: ${example.name} must render the default export from ${example.recipeFile}`);
      }
    }
    loaded.push({ file, meta: mod.meta, examples: mod.examples });
  }
  const seen = new Map<string, string>();
  for (const { file, meta } of loaded) {
    const other = seen.get(meta.component);
    if (other) throw new Error(`Duplicate examples for ${meta.component}: ${other} and ${relative(root, file)}`);
    seen.set(meta.component, relative(root, file));
  }
  return loaded.sort((a, b) => a.meta.component.localeCompare(b.meta.component));
}

export function toSlug(component: string): string {
  return component
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();
}

/** Resolve package entries by source directory, including nested editor blocks. */
export function componentImportPath(source: string): string {
  const path = source.replace(/\\/g, "/");
  if (path.startsWith("src/editor/")) return "@revido/kit/editor";
  return path.startsWith("src/map/") ? "@revido/kit/map" : "@revido/kit";
}

// ─── Props via the TypeScript compiler API ──────────────────────────────

const ARIA_SOURCE = /node_modules\/(?:\.pnpm\/[^/]+\/node_modules\/)?(?:react-aria-components|react-aria|@react-aria|@react-types|@react-stately)\//;
const ARIA_NOISE =
  /^(aria-|UNSAFE_|on(Hover|Focus|Blur|Key|Press(Start|End|Up|Change)|Copy|Cut|Paste|Composition|BeforeInput|Select|Input|Scroll|Click)|slot$|id$|dir$|lang$|translate$|style$|excludeFromTabOrder$|preventFocusOnPress$|form[A-Z]|on(Mouse|Pointer|Touch|Animation|Transition|Wheel|ContextMenu|DoubleClick|AuxClick|GotPointer|LostPointer)|\w+Capture$|hidden$|inert$|suppressHydrationWarning$)/;
const KEEP_FROM_DOM = new Set(["children", "className"]);

/** Entry points: the package index first, then each component folder's index (not yet in the barrel). */
function entryFiles(): string[] {
  const folders = existsSync(COMPONENTS)
    ? readdirSync(COMPONENTS, { withFileTypes: true })
        .filter((d) => d.isDirectory() && existsSync(join(COMPONENTS, d.name, "index.ts")))
        .map((d) => join(COMPONENTS, d.name, "index.ts"))
        .sort()
    : [];
  const optional = ["editor/index.ts", "map/index.ts"].map((entry) => resolve(SRC, entry)).filter((entry) => existsSync(entry));
  return [resolve(SRC, "index.ts"), ...folders, ...optional];
}

function createProgram(rootNames: string[]): ts.Program {
  const configPath = resolve(root, "tsconfig.json");
  const config = ts.readConfigFile(configPath, ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
  return ts.createProgram({ rootNames, options: { ...parsed.options, noEmit: true } });
}

function docText(symbol: ts.Symbol, checker: ts.TypeChecker): string | undefined {
  const text = ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim();
  return text || undefined;
}

function tagText(symbol: ts.Symbol, checker: ts.TypeChecker, tag: string): string | undefined {
  const found = symbol.getJsDocTags(checker).find((t) => t.name === tag);
  if (!found) return undefined;
  return ts.displayPartsToString(found.text).trim() || "yes";
}

function cleanType(text: string, optional: boolean): string {
  let out = text.replace(/\s+/g, " ");
  if (optional) out = out.replace(/ \| undefined\b/g, "").replace(/ \| null\b/g, "");
  return out.length > 160 ? `${out.slice(0, 157)}…` : out;
}

/** `{ size = "md" }` destructuring defaults and cva `defaultVariants` in the component's file. */
function sourceDefaults(decl: ts.Declaration): Map<string, string> {
  const defaults = new Map<string, string>();
  let fn: ts.SignatureDeclaration | undefined;
  if (ts.isFunctionDeclaration(decl)) fn = decl;
  else if (ts.isVariableDeclaration(decl) && decl.initializer) {
    const init = decl.initializer;
    if (ts.isArrowFunction(init) || ts.isFunctionExpression(init)) fn = init;
  }
  const param = fn?.parameters[0];
  if (param && ts.isObjectBindingPattern(param.name)) {
    for (const el of param.name.elements) {
      if (!el.initializer) continue;
      const key = (el.propertyName ?? el.name).getText();
      defaults.set(key, el.initializer.getText());
    }
  }
  const visit = (node: ts.Node) => {
    if (
      ts.isPropertyAssignment(node) &&
      node.name.getText() === "defaultVariants" &&
      ts.isObjectLiteralExpression(node.initializer)
    ) {
      for (const prop of node.initializer.properties) {
        if (ts.isPropertyAssignment(prop) && !defaults.has(prop.name.getText())) {
          defaults.set(prop.name.getText(), prop.initializer.getText());
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(decl.getSourceFile());
  return defaults;
}

function propsOfType(type: ts.Type, checker: ts.TypeChecker): ts.Symbol[] {
  const byName = new Map<string, ts.Symbol>();
  const parts = type.isUnion() ? type.types : [type];
  for (const part of parts) {
    for (const prop of checker.getPropertiesOfType(checker.getApparentType(part))) {
      if (!byName.has(prop.name)) byName.set(prop.name, prop);
    }
  }
  return sortPropsBySource(byName.values());
}

export interface ComponentTypeInfo {
  isTypeOnly?: boolean;
  docs?: string;
  props: PropDoc[];
  manifestProps?: PropsSchemaResult;
}

/**
 * Props + JSDoc for each named export of src/index.ts (or of a component folder's index.ts). Optional
 * onExpansion hears the manifest schema's type-expansion steps per component prop (limit guard test), and
 * publicPaths receives the entry an app imports each public name from.
 */
export function extractComponentTypes(names: string[], onExpansion?: (component: string, prop: string, steps: number) => void, publicPaths?: Map<string, string>): Map<string, ComponentTypeInfo> {
  const entries = entryFiles();
  const program = createProgram(entries);
  const checker = program.getTypeChecker();
  const result = new Map<string, ComponentTypeInfo>();
  const exportsByName = new Map<string, ts.Symbol>();
  for (const entry of entries) {
    const file = program.getSourceFile(entry);
    const moduleSymbol = file && checker.getSymbolAtLocation(file);
    if (!moduleSymbol) continue;
    for (const s of checker.getExportsOfModule(moduleSymbol)) {
      if (!exportsByName.has(s.name)) exportsByName.set(s.name, s);
      const source = relative(root, entry).replace(/\\/g, "/");
      if (/^src\/(?:(?:editor|map)\/)?index\.ts$/.test(source) && !publicPaths?.has(s.name)) publicPaths?.set(s.name, componentImportPath(source));
    }
  }
  for (const name of names) {
    let symbol = exportsByName.get(name);
    if (!symbol) continue;
    if (symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
    const decl = symbol.valueDeclaration ?? symbol.declarations?.[0];
    if (!decl) continue;
    const isTypeOnly = !(symbol.flags & ts.SymbolFlags.Value);
    const type = isTypeOnly ? checker.getDeclaredTypeOfSymbol(symbol) : checker.getTypeOfSymbolAtLocation(symbol, decl);
    const signature = type.getCallSignatures()[0];
    const param = signature?.getParameters()[0];
    const props: PropDoc[] = [];
    const propsType = param ? checker.getTypeOfSymbolAtLocation(param, decl) : isTypeOnly ? type : undefined;
    if (propsType) {
      const defaults = sourceDefaults(decl);
      for (const prop of propsOfType(propsType, checker)) {
        const propDecl = sourceDeclarations(prop)[0];
        const file = propDecl?.getSourceFile().fileName ?? "";
        const source: PropDoc["source"] = file.includes("/node_modules/")
          ? ARIA_SOURCE.test(file)
            ? "react-aria"
            : "dom"
          : "kit";
        if (prop.name === "ref" || prop.name === "key") continue;
        if (source === "dom" && !KEEP_FROM_DOM.has(prop.name)) continue;
        if (source === "react-aria" && ARIA_NOISE.test(prop.name)) continue;
        const optional = (prop.flags & ts.SymbolFlags.Optional) !== 0;
        const propType = propDecl ? checker.getTypeOfSymbolAtLocation(prop, propDecl) : checker.getTypeOfSymbol(prop);
        const typeText = sortUnionText(checker.typeToString(
          propType,
          undefined,
          ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope,
        ), memberComparator(checker, sourceDeclarations(prop)));
        const deprecated = tagText(prop, checker, "deprecated");
        const throws = throwsText(prop, checker);
        props.push({
          name: prop.name,
          type: cleanType(typeText, optional),
          required: !optional,
          default: tagText(prop, checker, "default") ?? defaults.get(prop.name),
          description: prop.name === "className" ? classNameDescription(docText(prop, checker), source === "kit") : docText(prop, checker),
          ...(deprecated ? { deprecated } : {}),
          ...(throws ? { throws } : {}),
          source,
        });
      }
    }
    const order = { kit: 0, "react-aria": 1, dom: 2 } as const;
    props.sort((a, b) => order[a.source] - order[b.source] || Number(b.required) - Number(a.required) || a.name.localeCompare(b.name));
    // JSON has no `undefined`; drop empty optional fields so output is stable.
    result.set(name, {
      ...(isTypeOnly ? { isTypeOnly: true } : {}),
      docs: docText(symbol, checker),
      props: props.map((p) => JSON.parse(JSON.stringify(p)) as PropDoc),
    });
  }
  // Finish every legacy props table before resolving extra schema types:
  // TypeScript caches union/alias display order as types are visited.
  for (const [name, info] of result) {
    const symbol = exportsByName.get(name)!;
    const manifestProps = propsToJsonSchema(program, symbol, undefined, onExpansion && ((prop, steps) => onExpansion(name, prop, steps)));
    for (const prop of info.props) {
      if (!prop.default || !manifestProps.schema.properties?.[prop.name]) continue;
      const parsed = ts.createSourceFile("default.ts", `(${prop.default})`, ts.ScriptTarget.Latest);
      const statement = parsed.statements[0];
      if (statement && ts.isExpressionStatement(statement)) {
        const literal = literalValue(statement.expression);
        if (literal.ok) manifestProps.schema.properties[prop.name]!.default = literal.value;
      }
    }
    info.manifestProps = manifestProps;
  }
  return result;
}

// ─── Tokens + foundations ───────────────────────────────────────────────

export interface FlatToken {
  name: string;
  cssVar: string;
  type: string;
  value: string;
  dark?: string;
  description: string;
  deprecated?: string;
}

/** Flattens tokens.json into one entry per CSS variable, keyed by name without `--`. */
export function flattenTokens(json: unknown): Map<string, FlatToken> {
  const out = new Map<string, FlatToken>();
  const walk = (node: Record<string, unknown>) => {
    if (typeof node.$value === "string") {
      const ext = (node.$extensions as Record<string, Record<string, string>> | undefined)?.["dev.revido.kit"] ?? {};
      if (!ext.cssVar) return;
      const name = ext.cssVar.replace(/^--/, "");
      out.set(name, {
        name,
        cssVar: ext.cssVar,
        type: String(node.$type ?? ""),
        value: node.$value,
        ...(ext.dark ? { dark: ext.dark } : {}),
        description: String(node.$description ?? ""),
        ...(ext.deprecated ? { deprecated: ext.deprecated } : {}),
      });
      return;
    }
    for (const [key, child] of Object.entries(node)) {
      if (!key.startsWith("$") && child && typeof child === "object") walk(child as Record<string, unknown>);
    }
  };
  walk(json as Record<string, unknown>);
  return out;
}

// Tailwind v4 defaults the Kit keeps; theme.css adds 2xs, body and reading.
const TAILWIND_TEXT: Record<string, [string, string]> = {
  xs: ["0.75rem", "1rem"],
  sm: ["0.875rem", "1.25rem"],
  base: ["1rem", "1.5rem"],
  xl: ["1.25rem", "1.75rem"],
  "2xl": ["1.5rem", "2rem"],
};
const TYPE_ORDER = ["2xs", "xs", "body", "sm", "reading", "base", "xl", "2xl"];

function readFoundations(): Registry["foundations"] {
  const css = readFileSync(resolve(GENERATED, "theme.css"), "utf8");
  const text: Record<string, [string, string]> = { ...TAILWIND_TEXT };
  for (const [, name, size] of css.matchAll(/--text-([\w-]+):\s*([^;]+);/g)) {
    if (name!.endsWith("--line-height")) continue;
    const lh = new RegExp(`--text-${name}--line-height:\\s*([^;]+);`).exec(css)?.[1] ?? "normal";
    text[name!] = [size!.trim(), lh.trim()];
  }
  const typeScale = TYPE_ORDER.filter((n) => text[n]).map((n) => ({
    name: n,
    className: `text-${n}`,
    size: text[n]![0],
    lineHeight: text[n]![1],
  }));
  const zIndex = [...css.matchAll(/--z-index-([\w-]+):\s*(\d+);/g)]
    .map(([, name, value]) => ({ name: name!, className: `z-${name}`, value: Number(value) }))
    .sort((a, b) => a.value - b.value);
  return { typeScale, zIndex };
}

// ─── Rendering ──────────────────────────────────────────────────────────

const FOUNDATIONS = [
  ["Colors", "Semantic colour roles for surfaces, text, lines, accent, feedback and charts — light and dark."],
  ["Typography", "Inter type scale (11px floor, 13px body), weights and tabular numerals."],
  ["Spacing & sizes", "Control and row heights, layout sizes and the 4px spacing grid."],
  ["Radius", "8px buttons and controls, 12px cards, 16px dialogs, pill badges; a theme can change each one."],
  ["Elevation", "Card, popover and dialog shadows; dark mode separates by lightness + border."],
  ["Motion", "Durations, easings and spring presets; reduced motion respected."],
  ["Z-index", "Overlay tiers: drawer < dialog < lightbox < confirmation < popover < toast."],
] as const;

const CATEGORY_LABELS: Record<ExamplesMeta["category"], string> = {
  actions: "Actions",
  forms: "Forms",
  "data-display": "Data display",
  feedback: "Feedback",
  overlays: "Overlays",
  navigation: "Navigation",
  layout: "Layout",
};

function cell(text: string | undefined): string {
  return (text ?? "").replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ");
}

/** One inline code span; text with backticks (template literals) gets a double-backtick fence. */
function codeCell(text: string): string {
  return text.includes("`") ? `\`\` ${cell(text)} \`\`` : `\`${cell(text)}\``;
}

function recipePath(file: string, recipeFile: string): string {
  if (!/^[a-z][a-z0-9-]*\.recipe\.tsx$/.test(recipeFile)) throw new Error(`Invalid recipe file in ${file}: ${recipeFile}`);
  return join(dirname(file), recipeFile);
}

function readRecipe(file: string, recipeFile?: string): string | undefined {
  if (!recipeFile) return;
  const recipe = readFileSync(recipePath(file, recipeFile), "utf8").trim();
  const source = ts.createSourceFile(recipeFile, recipe, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  if (!source.statements.some(statement => ts.canHaveModifiers(statement)
      && ts.getModifiers(statement)?.some(modifier => modifier.kind === ts.SyntaxKind.DefaultKeyword))) {
    throw new Error(`Recipe must export a default component: ${recipeFile}`);
  }
  for (const statement of source.statements) {
    if ((ts.isImportDeclaration(statement) || ts.isExportDeclaration(statement))
      && statement.moduleSpecifier && ts.isStringLiteral(statement.moduleSpecifier)
      && !/^(?:@revido\/kit(?:\/|$)|react$|react-aria-components$|@internationalized\/date$)/.test(statement.moduleSpecifier.text)) {
      throw new Error(`Recipe must use public package imports: ${recipeFile}`);
    }
  }
  return recipe;
}

/**
 * Optional `<slug>.guide.md` next to the examples, for set-up that does not fit a prop or an example. It reaches the
 * Markdown docs only, never the package's code, so it may name packages that the Kit itself must not mention.
 */
function readGuide(c: RegistryComponent): string | undefined {
  const path = resolve(root, dirname(c.source), `${c.slug}.guide.md`);
  return existsSync(path) ? readFileSync(path, "utf8").trim() : undefined;
}

function renderMarkdown(c: RegistryComponent, tokens: Map<string, FlatToken>, known: Set<string>, agent: ManifestComponent): string {
  c = { ...c, component: agent.name, slug: agent.slug, description: agent.description, whenToUse: agent.whenToUse, whenNotToUse: agent.whenNotToUse };
  const lines: string[] = [];
  lines.push(`# ${c.component}`, "", `> ${c.description}`, "");
  lines.push(`- Status: **${c.status}**${c.replacement ? ` — use \`${c.replacement}\` instead` : ""}`);
  lines.push(`- Category: ${CATEGORY_LABELS[c.category] ?? c.category}`);
  const imports = [c.isTypeOnly ? `type ${c.component}` : c.component, ...c.subcomponents].join(", ");
  lines.push(`- Import: \`import { ${imports} } from "${c.importPath ?? "@revido/kit"}";\``);
  lines.push(`- Live docs: ${HUB}/components/${c.slug}`, "");
  if (c.docs) lines.push(c.docs, "");
  const list = (title: string, items: string[]) => {
    if (!items.length) return;
    lines.push(`## ${title}`, "", ...items.map((i) => `- ${i}`), "");
  };
  list("When to use", c.whenToUse);
  list("When not to use", c.whenNotToUse);
  list("Keyboard", c.keyboard);
  const guide = readGuide(c);
  if (guide) lines.push(guide, "");
  if (c.props.length) {
    lines.push("## Props", "", "| Prop | Type | Default | Description |", "|---|---|---|---|");
    for (const p of c.props) {
      const name = `\`${p.name}\`${p.required ? " (required)" : ""}`;
      const desc = [p.deprecated ? `**Deprecated:** ${p.deprecated}.` : "", p.description ?? "", p.throws ? `**Throws:** ${p.throws}` : ""].join(" ").trim();
      lines.push(`| ${name} | ${codeCell(p.type)} | ${p.default ? codeCell(p.default) : ""} | ${cell(desc)} |`);
    }
    lines.push("");
  }
  if (c.composedWith) lines.push(`See [${c.composedWith}](${HUB}/components/${toSlug(c.composedWith)}.md) for the complete composition.`, "");
  if (c.examples.length) {
    lines.push("## Examples", "");
    for (const e of c.examples) {
      lines.push(`### ${e.name}`, "");
      if (e.description) lines.push(e.description, "");
      lines.push(e.recipe ? "Runnable example" : "Usage fragment · Supply the application values shown below.", "", "```tsx", e.recipe ?? e.code.trim(), "```", "");
    }
  }
  if (c.tokens.length) {
    lines.push("## Tokens", "");
    for (const name of c.tokens) {
      const t = tokens.get(name);
      if (!t) {
        lines.push(`- \`${name}\``);
        continue;
      }
      const values = t.dark ? `${t.value} / dark ${t.dark}` : t.value;
      lines.push(`- \`${t.cssVar}\` — ${t.description} (${values})`);
    }
    lines.push("");
  }
  if (c.related.length) {
    lines.push("## Related", "");
    for (const r of c.related) {
      lines.push(known.has(r) ? `- [${r}](${HUB}/components/${toSlug(r)}.md)` : `- ${r} (not in the Kit yet)`);
    }
    lines.push("");
  }
  lines.push("## Agent readiness", "", `- Readiness: **${agent.readiness}**`, `- Manifest import: \`import { manifest, getComponent } from "@revido/kit/manifest";\``, `- Component entry: \`${agent.import}\``, "");
  if (agent.slots.length) lines.push(`- Slots: ${agent.slots.map((slot) => `\`${slot}\``).join(", ")}`, "");
  lines.push("### Props schema", "", "```json", JSON.stringify(agent.props, null, 2), "```", "");
  if (agent.events.length) lines.push("### Events", "", "```json", JSON.stringify(agent.events, null, 2), "```", "");
  if (agent.actions.length) lines.push("### Agent actions", "", "```json", JSON.stringify(agent.actions, null, 2), "```", "", "Commands validate shape only. The app authorizes and persists them; destructive actions always require a person.", "");
  list("Candidates", agent.candidates.map((candidate) => `\`${candidate.id}\` — ${candidate.description}${candidate.unsupported ? ` (documented: ${candidate.unsupported})` : ""}`));
  list("Unsupported props", agent.unsupported.map((prop) => `\`${prop.prop}\` — ${prop.reason}`));
  return `${lines.join("\n").trimEnd()}\n`;
}

function renderLlms(components: RegistryComponent[]): string {
  const lines = [
    "# Revido Kit",
    "",
    "> Themable React Aria component system for application interfaces. Cobalt on warm grays, Inter, 11px text floor, WCAG 2.2 AA in light and dark.",
    "",
    'Import components from "@revido/kit", tokens from "@revido/kit/tokens". Style with Kit token utilities only (no hex, no palette colours, no arbitrary px). On Kit components, use props for colour, type, spacing, size and shape — Card `padding`, Label `tone`/`size`, Button `variant`, Input `size` — and keep `className` for placement (width, position, flex/grid placement). Space siblings with parent gaps, then use container padding; only PageEdge and KanbanBoard edge breakouts use margins. Inputs use sm/md/lg and default/subtle/ghost from the shared control contract. Surfaces follow the semantic tiers: background, background-canvas, background-raised, background-control, popover and background-dialog. For server-rendered entrances use Reveal or animate-enter; never motion initial opacity zero, since content must become visible without hydration. `revido-kit/no-kit-restyle` (in `kitEslint()`) reports other classes and names the prop to use; treat its warnings as errors in generated code. Never write these by hand, `revido-kit/no-own-part` reports them: a heading of a section is `SectionHeading`, a date is `DateText` or `formatDate()`, a status is one `defineStatuses()` shown with `Status`, a question before deleting is `useConfirm()`, a person is `PersonName`, and an icon with a size is `<Icon as={…} size="sm" />`. Give every part what it needs, `revido-kit/no-misuse` reports it: a field or an icon button has a `label` or `aria-label`, a `DataTable`, `DataGrid` or `ListView` has an empty state, `value` and `isOpen` have their change handler, and `errorMessage` comes with `isInvalid`. Every component page below is Markdown with props, examples and tokens. The same pages ship in the package as `@revido/kit/docs/<slug>.md` for the exact version you installed; live demos are at https://kit.revido.co/components.',
    "",
    'Fonts: the Kit ships Inter 4.1 (cv11 + ss01 via @revido/kit/css/base.css). Next.js: `import { revidoFont } from "@revido/kit/next/font"` and `<html className={revidoFont.variable}>`; other bundlers: `@import "@revido/kit/css/fonts.css"`. Never load Inter from Google Fonts/Fontsource (they drop cv11/ss01). Client typeface: `createTheme({ font: { sans, features: "normal" } })`. Full setup: https://kit.revido.co/docs.',
    "",
    'Theme: one Kit, adjusted through `createTheme` from "@revido/kit/tokens", never by restyling components. Choose one to six main colors, `colors` {brand, gray, success, warning, error, info} as hex, often only `brand`: the Kit makes a scale of each, 12 steps from `--brand-25` to `--brand-950` (gray has 20, `--gray-0` to `--gray-1000`), and from those every hover, tint, border, text and dark-mode color. Use roles such as `bg-primary` in app code, not steps or colors of your own; https://kit.revido.co/colors shows every step and what uses it. Besides colors, font and density it takes independent look values: `radius` {control, card, dialog, button, badge} in px, `shadow` {card, hover, button} strength (0 = flat; card and hover default to 1, button, the depth of primary buttons, to 0), `border` {subtle, default, strong, input} strength (1 = default), `surface` light-mode gray steps {page: 0|25|50, canvas: 0|25|50|75|100}, `font.labels` "uppercase"|"sentence" for group labels. Parts with their own look: `chat` {surface, incoming, outgoing, border, radius}, where `outgoing` is "brand-solid" by default and also takes "brand" for a soft tint, and `sidebar` {surface, current: "neutral"|"brand"|"raised", marker: px}, where a surface is "page"|"canvas"|"raised"|"sunken"|"brand". `frame` {inset, radius} in px turns the page inside `AppFrame` into a raised sheet; `avatar` {color: "neutral"|"auto"} colors initials from the name. Strengths (except `shadow.card`), `sidebar.current`, `avatar.color` and part surfaces also take one value per mode: `border: { strong: { light: 0.6 } }`; a mode left out keeps its default. A field beside buttons takes `shape="button"` to follow `radius.button`. Softer look: `radius: { button: 8, badge: 6 }, shadow: { card: 0, hover: 0 }, border: { strong: 0.6 }, surface: { page: 0 }`. Apply to a whole app: write `renderTokensCss([theme], clampToSrgb)` to a CSS file imported after `@revido/kit/css`. See a theme on any component before using it: `https://kit.revido.co/playground?show=button,badge&radius.button=8&shadow.card=0&mode=both&bare=1` (parameters are the `createTheme` paths; wait for `[data-playground][data-ready=true]`).',
    "",
    'Localization: pass `messages` to KitProvider/NextKitProvider or a nested KitProvider; English defaults remain. Full catalog and existing label props: `@revido/kit/docs/localization.md`.',
    "",
    "## Verify the UI",
    "",
    "- Start with the working example for the installed Kit version. Use state and change handlers for controlled inputs, and verify the control changes what the person sees.",
    "- Give the surrounding container ownership of its padding and the component ownership of its internal appearance. Check the rendered screen at desktop and phone widths in both themes.",
    "- Run the project checks and exercise the main interaction in a browser. Verify visible help and validation, keyboard access, and popover fit where the flow uses them.",
    "",
    "## Find a component",
    "",
    "- `npx @revido/kit find <words>` searches the installed Kit; `npx @revido/kit docs <Component>` prints its page. Both read the version in node_modules.",
    "- `npx @revido/kit init` sets up an app: the package, stylesheet, lint rules, provider and check script. `npx @revido/kit check` scores how far the app uses the Kit, lists each place that does not with its fix, and fails on new ones.",
    "- `@revido/kit/skill/references/components.md` lists when to use, and when not to use, every component.",
    "",
    "## Tokens",
    "",
    ...FOUNDATIONS.map(([name, desc]) => `- ${name}: ${desc}`),
    "- Every semantic token with its light and dark value and a description: `@revido/kit/tokens.json`.",
    "",
    "## Components",
    "",
  ];
  const byCategory = new Map<string, RegistryComponent[]>();
  for (const c of components) byCategory.set(c.category, [...(byCategory.get(c.category) ?? []), c]);
  for (const [category, label] of Object.entries(CATEGORY_LABELS)) {
    const items = byCategory.get(category);
    if (!items?.length) continue;
    lines.push(`### ${label}`, "");
    for (const c of items) {
      const status = c.status === "stable" ? "" : ` [${c.status}]`;
      const entry = c.importPath
        ? ` Import: \`import { ${[c.component, ...c.subcomponents].join(", ")} } from "${c.importPath}";\``
        : "";
      lines.push(`- [${c.component}](${HUB}/components/${c.slug}.md)${status}: ${c.description}${entry}`);
    }
    lines.push("");
  }
  return `${lines.join("\n").trimEnd()}\n`;
}

/** Longest excerpt kept per search entry: enough for a full props table, small enough for a context window. */
export const SEARCH_CONTENT_LIMIT = 3_000;

/**
 * Plain prose from a Markdown page for the search index: fenced code, HTML/JSX tags and Markdown
 * punctuation removed, whitespace collapsed. Links keep their label.
 */
export function searchIndexText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/~~~[\s\S]*?~~~/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^[ \t]*[-+*][ \t]+/gm, "")
    .replace(/[#>*_`~|]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:!?])/g, "$1")
    .trim();
}

/** One search entry's content: plain prose capped at {@link SEARCH_CONTENT_LIMIT} characters. */
export function searchIndexContent(markdown: string): string {
  return searchIndexText(markdown).slice(0, SEARCH_CONTENT_LIMIT);
}

/** A Markdown guide (localization and friends) as a search entry, titled by its first heading. */
function guideEntry(slug: string, markdown: string): SearchIndexEntry {
  const title = /^#\s+(.+)$/m.exec(markdown)?.[1]?.trim() ?? slug;
  const paragraph = markdown
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line && !/^(#|>|\||```|---)/.test(line));
  return {
    slug,
    title,
    description: paragraph ? searchIndexText(paragraph) : title,
    category: "guide",
    section: "Guides",
    content: searchIndexContent(markdown),
  };
}

function renderExamplesModule(loaded: LoadedExamples[]): string {
  const ownPages = new Set(loaded.map(({ meta }) => meta.component));
  const entries = loaded.flatMap(({ file, meta }) => {
    const rel = `../${relative(SRC, file).replace(/\\/g, "/").replace(/\.tsx$/, "")}`;
    const id = `${toSlug(meta.component).replace(/-(\w)/g, (_, ch: string) => ch.toUpperCase())}Examples`;
    return [meta.component, ...(meta.subcomponents ?? []).filter((name) => /^[A-Z]/.test(name) && !ownPages.has(name))]
      .map((name) => ({ slug: toSlug(name), component: name, id, rel, child: name !== meta.component }));
  });
  const imports = [...new Map(entries.map((entry) => [entry.id, entry])).values()];
  return [
    "// GENERATED by scripts/build-docs.ts — do not edit.",
    "// Static import map of every Kit examples file; documentation sites render it live (HMR).",
    'import type { ReactNode } from "react";',
    'import type { Example, ExamplesMeta } from "../lib/examples";',
    'import { subcomponentExamples } from "../lib/examples";',
    ...imports.map((e) => `import * as ${e.id} from "${e.rel}";`),
    "",
    "/** An examples module with its control types erased (call `playground` with the control values). */",
    "export interface KitExamplesModule {",
    '  meta: Omit<ExamplesMeta, "playground" | "playgroundCode"> & {',
    '    playgroundLayout?: "center" | "fill";',
    "    preview?: () => ReactNode;",
    "    playground?: (values: never, setValues: (patch: Record<string, unknown>) => void) => ReactNode;",
    "    playgroundCode?: (values: never) => string;",
    "  };",
    '  examples: (Example & { layout?: "center" | "fill" })[];',
    "}",
    "",
    "/** slug → examples module, sorted by component name. */",
    "export const kitExamples: Record<string, KitExamplesModule> = {",
    ...entries.map((e) => `  ${JSON.stringify(e.slug)}: ${e.child ? `subcomponentExamples(${e.id}.meta, ${e.id}.examples, ${JSON.stringify(e.component)})` : e.id},`),
    "};",
    "",
  ].join("\n");
}

/** Bind the generated docs to the implementation used in their live previews. */
function publicSourceHash(): string {
  const hash = createHash("sha256");
  function add(directory: string) {
    const entries = readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
    for (const entry of entries) {
      if (entry.name.startsWith(".") || ["generated", "__fixtures__"].includes(entry.name) || entry.name.includes(".test.")) continue;
      const path = join(directory, entry.name);
      if (entry.isDirectory()) add(path);
      else if (entry.isFile()) hash.update(relative(root, path).replaceAll("\\", "/")).update("\0").update(readFileSync(path)).update("\0");
    }
  }
  for (const directory of [SRC, join(root, "fonts"), join(root, "eslint")]) add(directory);
  return hash.digest("hex");
}

/** Replace the text between `<!-- generated:<name> -->` and `<!-- /generated:<name> -->`. */
export function replaceGenerated(source: string, name: string, content: string): string {
  const open = `<!-- generated:${name} -->`, close = `<!-- /generated:${name} -->`;
  const start = source.indexOf(open), end = source.indexOf(close);
  if (start < 0 || end < start) throw new Error(`Missing ${open} … ${close}`);
  return `${source.slice(0, start + open.length)}\n${content}\n${source.slice(end)}`;
}

/** Every `"kitVersion": "x.y.z"` in a shipped guide names the version it ships with, because validateSpec rejects others. */
export const stampKitVersion = (markdown: string, version: string): string =>
  markdown.replace(/("kitVersion":\s*")[^"]+(")/g, `$1${version}$2`);

function localizationTable(): string {
  return ["| Component / implementation | Message keys |", "|---|---|",
    ...messageUsage(root, new Set(kitMessageKeys)).map(({ file, keys }) => `| ${file} | ${keys.map((key) => `\`${key.replaceAll("|", "\\|")}\``).join("; ")} |`)].join("\n");
}

/** One line per primary component: the shortest text that lets an agent choose correctly without opening every page. */
function renderPicker(components: RegistryComponent[]): string {
  const line = (text: string | undefined) => text?.replace(/\s+/g, " ").trim().replace(/\.$/, "");
  const lines = ["# Choose a component", "", "<!-- GENERATED by scripts/build-docs.ts from each component's examples file — do not edit. -->", "",
    "Find the need, then open the component's page: `npx @revido/kit docs <Component>`, or `@revido/kit/docs/<slug>.md`.", ""];
  for (const [category, label] of Object.entries(CATEGORY_LABELS)) {
    const items = components.filter((component) => component.category === category && component.status !== "deprecated");
    if (!items.length) continue;
    lines.push(`## ${label}`, "");
    for (const component of items) {
      const use = line(component.whenToUse[0]) ?? line(component.description);
      const avoid = line(component.whenNotToUse[0]);
      lines.push(`- **${component.component}**${component.importPath ? ` (\`${component.importPath}\`)` : ""}: ${use}.${avoid ? ` Not for: ${avoid}.` : ""}`);
    }
    lines.push("");
  }
  return `${lines.join("\n").trimEnd()}\n`;
}

/** Renders every generated docs file: path (relative to src/generated) → content. */
export async function renderAllDocs(): Promise<Record<string, string>> {
  // Editor and map examples belong to the hub; core export coverage stays
  // independent of these optional entries and of the TipTap peers.
  const loaded = await loadExamples(true);
  const publicPaths = new Map<string, string>();
  const types = extractComponentTypes([...loaded.map((l) => l.meta.component), ...loaded.flatMap((l) => l.meta.subcomponents ?? [])], undefined, publicPaths);
  const tokens = flattenTokens(JSON.parse(readFileSync(resolve(GENERATED, "tokens.json"), "utf8")));

  const roots: RegistryComponent[] = loaded.map(({ file, meta, examples }) => {
    const info = types.get(meta.component);
    const source = relative(root, file).replace(/\\/g, "/");
    const importPath = componentImportPath(source);
    return JSON.parse(
      JSON.stringify({
        slug: toSlug(meta.component),
        component: meta.component,
        ...(importPath !== "@revido/kit" ? { importPath } : {}),
        category: meta.category,
        status: meta.status,
        description: meta.description,
        docs: info?.docs,
        // Not the parent's: `Option` is a type, its part `PriorityIcon` is a component.
        isTypeOnly: info?.isTypeOnly ? true : undefined,
        whenToUse: meta.whenToUse ?? [],
        whenNotToUse: meta.whenNotToUse ?? [],
        keyboard: meta.keyboard ?? [],
        tokens: meta.tokens ?? [],
        related: meta.related ?? [],
        subcomponents: meta.subcomponents ?? [],
        replacement: meta.replacement,
        controls: meta.controls ?? {},
        hasPlayground: typeof meta.playground === "function",
        hasPreview: typeof meta.preview === "function",
        previewPolicy: meta.previewPolicy,
        playgroundLayout: meta.playgroundLayout,
        source,
        examples: examples.map((e) => ({ name: e.name, description: e.description, code: e.code.trim(), layout: e.layout, recipe: readRecipe(file, e.recipeFile) })),
        props: info?.props ?? [],
      }),
    ) as RegistryComponent;
  });
  const byName = new Map(roots.map((entry) => [entry.component, entry]));
  const childPreviews = new Map(loaded.map(({ meta }) => [meta.component, meta.subcomponentPreviews]));
  const childEntries: RegistryComponent[] = roots.flatMap((parent) => parent.subcomponents
    .filter((name) => /^[A-Z]/.test(name) && name !== parent.component && !byName.has(name))
    .map((name) => {
      const info = types.get(name);
      // The parent's own examples first: another component may use this part for something of its own.
      const sourceExamples = [parent, ...roots].flatMap((entry) => entry.examples).filter((example) => new RegExp(`<${name}(?:[\\s/>])`).test(example.code));
      const namedPreview = childPreviews.get(parent.component)?.[name];
      const chosen = parent.examples.find(example => example.name === namedPreview) ?? sourceExamples[0];
      const description = info?.docs?.split(/\n\s*\n|(?<=\.)\s/)[0]?.trim() || `${name} is a part of ${parent.component}.`;
      return {
        ...parent,
        component: name,
        slug: toSlug(name),
        description,
        docs: info?.docs,
        // Not the parent's: `Option` is a type, its part `PriorityIcon` is a component.
        isTypeOnly: info?.isTypeOnly ? true : undefined,
        whenToUse: [`Use ${name} when composing ${parent.component}.`, ...parent.whenToUse],
        whenNotToUse: [`Use ${parent.component} for the complete pattern rather than ${name} alone.`, ...parent.whenNotToUse],
        subcomponents: [],
        controls: {},
        hasPlayground: false,
        hasPreview: Boolean(namedPreview),
        previewPolicy: undefined,
        composedWith: namedPreview ? undefined : parent.component,
        examples: [{
          name: chosen?.name ?? `${name} part`,
          description: namedPreview && chosen?.description ? chosen.description : `Shows ${name} in the ${parent.component} pattern. Use it when composing that part of ${parent.component}.`,
          code: chosen?.code ?? PART_EXAMPLES[name] ?? `<${name} />`,
          recipe: namedPreview ? chosen?.recipe : undefined,
        }],
        props: info?.props ?? [],
      };
    }));
  const components = [...roots, ...childEntries].sort((a, b) => a.component.localeCompare(b.component));

  const registry: Registry = {
    $description: "Revido Kit component registry. Generated by scripts/build-docs.ts from *.examples.tsx + TypeScript; do not edit.",
    components,
    foundations: readFoundations(),
  };

  const version = (JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")) as { version: string }).version;
  const manifest = buildManifest(roots, types, version, await loadActionDeclarations(SRC));
  const readinessReport = [
    "# Agent readiness by component",
    "",
    "`agent-actionable` requires a declared agent action and target adapter, documented Kit props and examples, keyboard guidance, supported required props, and a valid candidate tree. `composable` entries can be placed in a tree but have no declared agent action. `documented` entries need an app binding or another representable example before composition.",
    "",
    ...manifest.components.map((component) => {
      if (component.readiness === "agent-actionable") return `- **${component.name} — agent-actionable:** ${component.actions.map((action) => action.name).join(", ")}.`;
      const reason = component.readiness === "documented"
        ? `No valid candidate tree: ${component.readinessReasons?.join("; ") || "the examples need application state"}`
        : "No declared agent action or target adapter.";
      return `- **${component.name} — ${component.readiness}:** ${reason}`;
    }),
    "",
  ].join("\n");
  const catalogs = renderCatalogs(manifest);
  const known = new Set(components.map((c) => c.component));
  const markdown = Object.fromEntries(components.map((c) => [c.slug, renderMarkdown(c, tokens, known, manifest.components.find((entry) => entry.name === c.component)!)]));
  const llms = renderLlms(components.map((c) => {
    const entry = manifest.components.find((item) => item.name === c.component)!;
    return { ...c, description: entry.description, whenToUse: entry.whenToUse, whenNotToUse: entry.whenNotToUse };
  })) + '\nManifest: `import { manifest, getComponent, extendManifest } from "@revido/kit/manifest";` (also `@revido/kit/manifest.json`). Readiness: documented → composable → agent-actionable. Unsupported props always include a reason.\n';
  // One paste-able context file: the index, then every component page.
  const llmsFull = `${[llms.trimEnd(), ...components.map((c) => markdown[c.slug]!.trimEnd())].join("\n\n---\n\n")}\n`;
  const localization = replaceGenerated(readFileSync(resolve(root, "LOCALIZATION.md"), "utf8"), "messages", localizationTable());
  const skill = (path: string) => stampKitVersion(readFileSync(resolve(root, "skills/revido-kit", path), "utf8"), version);
  const searchIndex: SearchIndexEntry[] = [
    ...components.map((c) => ({
      slug: c.slug,
      title: c.component,
      description: c.description,
      category: c.category,
      section: "Components",
      content: searchIndexContent(markdown[c.slug]!),
    })),
    guideEntry("localization", localization),
  ];

  /** shadcn-compatible private registry items (`@revido/kit/r.json`). */
  const exampleSources = new Map(roots.map(({ source }) => [source, importSources(readFileSync(resolve(root, source), "utf8"), (name) => publicPaths.get(name))] as const));
  // What other example files import, for code that names a hook or an icon its own file does not use.
  const sharedSources = commonSources([...exampleSources.values()]);
  const shadcnItems = Object.fromEntries(
    components.map((c) => {
      const example = c.examples[0]?.code ?? `<${c.component} />`;
      // The example file knows its packages (React, icons, dates); every other Kit name has one public entry.
      const sources = new Map([...sharedSources, ...publicPaths, ...(exampleSources.get(c.source) ?? [])]);
      const item = {
        $schema: "https://ui.shadcn.com/schema/registry-item.json",
        name: c.slug,
        type: "registry:ui",
        title: c.component,
        description: c.description,
        dependencies: ["@revido/kit"],
        registryDependencies: c.related
          .map((name) => toSlug(name))
          .filter((slug) => components.some((other) => other.slug === slug)),
        files: [
          {
            path: `components/${c.slug}.tsx`,
            type: "registry:ui",
            content: c.examples.find(item => item.recipe)?.recipe ?? exampleComponent(example, {
              header: `// Install: pnpm add @revido/kit\n// Docs: ${HUB}/components/${c.slug}\n`,
              own: { name: c.component, path: c.importPath ?? "@revido/kit", isTypeOnly: c.isTypeOnly },
              sources,
            }),
          },
        ],
        meta: {
          category: c.category,
          status: c.status,
          docs: `${HUB}/components/${c.slug}`,
          import: `import { ${c.isTypeOnly ? `type ${c.component}` : c.component} } from "${c.importPath ?? "@revido/kit"}";`,
        },
      };
      return [c.slug, `${JSON.stringify(item, null, 2)}\n`] as const;
    }),
  );

  const shadcnIndex = {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "revido-kit",
    homepage: HUB,
    items: components.map((c) => ({
      name: c.slug,
      type: "registry:ui",
      title: c.component,
      description: c.description,
    })),
  };

  const rBundle = {
    $description: "shadcn-compatible Kit registry items. Generated by build-docs.ts; see `revido add-recipe`.",
    index: shadcnIndex,
    items: Object.fromEntries(
      Object.entries(shadcnItems).map(([slug, json]) => [slug, JSON.parse(json) as unknown]),
    ),
  };

  const files: Record<string, string> = {
    // Paths are relative to src/generated; these live at the repository root because they ship from there.
    "../../LOCALIZATION.md": localization,
    "../../skills/revido-kit/SKILL.md": skill("SKILL.md"),
    "../../skills/revido-kit/references/compose.md": skill("references/compose.md"),
    "../../skills/revido-kit/references/components.md": renderPicker([...roots].sort((a, b) => a.component.localeCompare(b.component))),
    "docs/localization.md": localization,
    "manifest-unsupported.md": `# Manifest extraction gaps\n\nRuntime export gaps: ${READINESS_GAPS.length ? READINESS_GAPS.join(", ") : "none"}.\n\n${manifest.components.filter((component) => component.unsupported.length).map((component) => `## ${component.name}\n\n${component.unsupported.map((prop) => `- \`${prop.prop}\` — ${prop.reason}`).join("\n")}`).join("\n\n")}\n`,
    "agent-readiness.md": readinessReport,
    // Agents consume this artifact over npm/MCP; compact JSON preserves every field within the byte budget.
    "manifest.json": `${JSON.stringify(manifest)}\n`,
    "manifest.ts": manifestModule("manifest", "KitManifest", manifest),
    // `AgentBridge`, `KitRenderer` and the adapters default to these, so an app does not ship the whole manifest.
    "manifest.agent.ts": manifestModule("agentManifest", "AgentManifest", toAgentManifest(manifest)),
    "manifest.runtime.ts": manifestModule("runtimeManifest", "RuntimeManifest", toRuntimeManifest(manifest)),
    "manifest.versions.ts": manifestModule("manifestVersions", 'Pick<KitManifest, "kitVersion" | "schemaVersion">', { kitVersion: manifest.kitVersion, schemaVersion: manifest.schemaVersion }),
    "catalog/json-render.json": `${JSON.stringify(catalogs.jsonRender, null, 2)}\n`,
    "catalog/a2ui.json": `${JSON.stringify(catalogs.a2ui, null, 2)}\n`,
    "registry.json": `${JSON.stringify(registry, null, 2)}\n`,
    "llms.txt": llms,
    "llms-full.txt": llmsFull,
    "search-index.json": `${JSON.stringify(searchIndex)}\n`,
    "examples.ts": renderExamplesModule(loaded),
    "docs/index.json": `${JSON.stringify({ llms, components: markdown, sourceHash: publicSourceHash() }, null, 2)}\n`,
    "r.json": `${JSON.stringify(rBundle, null, 2)}\n`,
    "r/index.json": `${JSON.stringify(shadcnIndex, null, 2)}\n`,
  };
  // Individual entrypoints keep importing one example independent from the full
  // hub (in particular its optional editor peers).
  for (const { file, meta } of loaded) {
    const path = relative(SRC, file).replace(/\\/g, "/").replace(/\.tsx$/, "");
    files[`examples/${toSlug(meta.component)}.ts`] = `// GENERATED by build-docs.ts — do not edit.\nexport { meta, examples } from "../../${path}";\n`;
  }
  for (const child of childEntries) {
    const path = child.source.replace(/^src\//, "").replace(/\.tsx$/, "");
    files[`examples/${child.slug}.ts`] = `// GENERATED by build-docs.ts — do not edit.\nimport { meta as parent, examples as parentExamples } from "../../${path}";\nimport { subcomponentExamples } from "../../lib/examples";\n\nexport const { meta, examples } = subcomponentExamples(parent, parentExamples, ${JSON.stringify(child.component)});\n`;
  }
  for (const [slug, md] of Object.entries(markdown)) files[`docs/${slug}.md`] = md;
  for (const [slug, json] of Object.entries(shadcnItems)) files[`r/${slug}.json`] = json;
  return files;
}

/** A generated data module. Readable on purpose: package scanners report one long line of JSON as obfuscated code. */
function manifestModule(name: string, type: string, value: object): string {
  const [imported] = type.match(/\w*Manifest\b/)!;
  return `// GENERATED by build-docs.ts — do not edit.\nimport type { ${imported} } from "../manifest/types";\n\n// Readable on purpose: package scanners report one long line of JSON as obfuscated code.\nexport const ${name}: ${type} = ${readableJson(value)};\n`;
}

async function write() {
  const files = await renderAllDocs();
  mkdirSync(resolve(GENERATED, "docs"), { recursive: true });
  mkdirSync(resolve(GENERATED, "r"), { recursive: true });
  mkdirSync(resolve(GENERATED, "examples"), { recursive: true });
  const changed: string[] = [];
  for (const [file, content] of Object.entries(files)) {
    const path = resolve(GENERATED, file);
    mkdirSync(dirname(path), { recursive: true });
    if (existsSync(path) && readFileSync(path, "utf8") === content) continue;
    writeFileSync(path, content);
    changed.push(file);
  }
  for (const dir of ["docs", "r", "examples"] as const) {
    for (const stale of readdirSync(resolve(GENERATED, dir))) {
      if (!(`${dir}/${stale}` in files)) {
        rmSync(resolve(GENERATED, dir, stale));
        changed.push(`-${dir}/${stale}`);
      }
    }
  }
  console.log(`[kit] docs ${changed.length ? `updated: ${changed.join(", ")}` : "up to date"}`);
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  write().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}
