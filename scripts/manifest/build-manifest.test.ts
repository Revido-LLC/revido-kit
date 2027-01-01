import { describe, expect, it } from "vitest";
import { renderAllDocs, type RegistryComponent } from "../build-docs";
import { buildManifest, candidateFromExample, candidatesFromExample, renderCatalogs } from "./build-manifest";
import { toAgentManifest, toRuntimeManifest } from "./small-manifests";
import { extendManifest, getComponent } from "../../src/manifest/index";
import type { KitManifest } from "../../src/manifest/types";

/** Byte budget for the published manifest.json. Raised from 1,000,000 to 1,050,000 for PhoneField + OneTimeCodeField (approved by a maintainer), and to 1,060,000 for SidebarAccount + SidebarAction (approved by a maintainer), and to 1,070,000 for CountryFlag + CountrySelect, to 1,100,000 on staging, to 1,120,000 for CollapsibleCard + ComboChart + SetupChecklist, to 1,130,000 for FilePreviewDialog, to 1,170,000 for Accordion + ButtonGroup + ImageViewer + TimeField, and to 1,200,000 for the /map entry (eight parts) and CurrencyField, and to 1,215,000 for SectionHeading + DateText + PersonName + Status.
 * Raised on 2027-01-01 for the new options of 0.44.0. */
const MANIFEST_BYTE_BUDGET = 1_245_000;

let rendered: ReturnType<typeof renderAllDocs> | undefined;
const docs = () => rendered ??= renderAllDocs();

describe("manifest artifact serialization", () => {
  it("exports versioned candidate specs with named slots and event bindings intact", () => {
    const source: KitManifest = { kitVersion: "0.1.0", schemaVersion: 1, components: [{ name: "Card", slug: "card", status: "beta", category: "layout", import: "@revido/kit", description: "Card", whenToUse: ["Group"], whenNotToUse: ["Action"], props: { type: "object" }, slots: ["children"], events: [], actions: [], candidates: [{ id: "interactive", description: "Known", element: { type: "Card", props: {}, slots: { children: { type: "Button", props: { children: "Open" }, on: { onPress: { action: "recordDrawer.open", args: {}, target: { view: "drawer" } } } } } } }], readiness: "composable", unsupported: [] }] };
    const result = renderCatalogs(source).jsonRender.candidates[0]!.spec;
    expect(result).toMatchObject({ kitVersion: "0.1.0", schemaVersion: 1 });
    expect(Object.values(result.elements).find((element) => element.type === "Button")).toMatchObject({ on: { onPress: { action: "recordDrawer.open" } } });
    expect(result.elements[result.root]).toMatchObject({ slots: { children: expect.any(String) } });
  });
  it("publishes deterministic compact JSON plus one newline without losing any manifest data", async () => {
    const files = await docs();
    const published = files["manifest.json"]!;
    const source = files["manifest.ts"]!;
    const typedManifest: KitManifest = JSON.parse(source.slice(source.indexOf("= {") + 2, source.lastIndexOf(";")));
    // Package scanners report one long line of data as obfuscated code.
    expect(Math.max(...source.split("\n").map((line) => line.length))).toBeLessThan(2_000);
    expect(JSON.parse(published)).toEqual(typedManifest);
    expect(published).toBe(`${JSON.stringify(typedManifest)}\n`);
    expect(published.endsWith("\n\n")).toBe(false);
    expect(Buffer.byteLength(published)).toBeLessThan(MANIFEST_BYTE_BUDGET);
    expect((await renderAllDocs())["manifest.json"]).toBe(published);
  }, 120_000);
});

describe("candidateFromExample", () => {
  it("leaves setters and handlers out, and still refuses other names", () => {
    const read = (code: string) => candidateFromExample("card", { name: "Drawer", code }, "Card", {}, new Set(["Card"]));
    expect(read('<Card isOpen onOpenChange={setOpen} primary={{ label: "Save", onPress: save }} />')).toMatchObject({ element: { type: "Card", props: { isOpen: true, primary: { label: "Save" } } } });
    expect(read('<Card isOpen onOpenChange={setOpen} />').unsupported).toBeUndefined();
    expect(read('<Card primary={{ label: name }} />').unsupported).toMatch(/not a literal/);
    expect(read('<Card onPress={save} />').unsupported).toMatch(/not settable/);
  });
  it("splits roots with stable semantic ids and validates each sibling independently", () => {
    const example = { name: "Variants", code: '<Button variant="primary">Save</Button>\n<Button variant="danger">Delete</Button>\n<Button onPress={() => save()}>Dynamic</Button>' };
    const candidates = candidatesFromExample("button", example, "Button", {}, new Set(["Button"]));
    expect(candidates.map((entry) => entry.id)).toEqual(["button/variants#primary", "button/variants#danger", "button/variants#dynamic"]);
    expect(candidates.slice(0, 2).every((entry) => !entry.unsupported)).toBe(true);
    expect(candidates[2]?.unsupported).toMatch(/onPress/);
    const reversed = candidatesFromExample("button", { ...example, code: '<Button variant="danger">Delete</Button>\n<Button variant="primary">Save</Button>' }, "Button", {}, new Set(["Button"]));
    expect(reversed.map((entry) => entry.id)).toEqual(["button/variants#danger", "button/variants#primary"]);
    expect(candidatesFromExample("button", { name: "Save", code: '<Button>Save</Button>' }, "Button", {}, new Set(["Button"]))[0]?.id).toBe("button/save");
  });

  it("splits fragment roots and disambiguates repeated labels deterministically", () => {
    const candidates = candidatesFromExample("button", { name: "Sizes", code: '<><Button size="sm">Save</Button><Button size="md">Save</Button><Button size="md">Save again</Button></>' }, "Button", {}, new Set(["Button"]));
    expect(candidates.map((entry) => entry.id)).toEqual(["button/sizes#sm", "button/sizes#md", "button/sizes#md-2"]);
    expect(candidates.every((entry) => !entry.unsupported)).toBe(true);
  });
  it("preserves literal props and nested element trees without evaluating JSX", () => {
    const candidate = candidateFromExample("button", { name: "Save", code: '<Button variant="danger" disabled count={2}>Save</Button>' }, "Button", {}, new Set(["Button"]));
    expect(candidate.element).toEqual({ type: "Button", props: { variant: "danger", disabled: true, count: 2, children: "Save" } });
    expect(candidate.unsupported).toBeUndefined();
  });
  it("keeps dynamic examples documented with a reason instead of dropping callbacks", () => {
    const candidate = candidateFromExample("button", { name: "Dynamic", code: '<Button onPress={() => save()}>Save</Button>' }, "Button", {}, new Set(["Button"]));
    expect(candidate.unsupported).toMatch(/onPress/);
    expect(JSON.stringify(candidate.element)).not.toContain("save()");
  });
  it("rejects spreads, unknown components and nonliteral data", () => {
    for (const code of ['<Button {...props} />', '<Demo />', '<Button items={rows} />']) {
      expect(candidateFromExample("button", { name: "Unsafe", code }, "Button", {}, new Set(["Button"])).unsupported).toBeTruthy();
    }
  });

  it("preserves ordered literal children", () => {
    expect(candidateFromExample("button", { name: "Count", code: "<Button>Count: {2}</Button>" }, "Button", {}, new Set(["Button"])).element.props.children).toEqual(["Count: ", 2]);
    expect(candidateFromExample("button", { name: "Pair", code: "<Button>{1}{2}</Button>" }, "Button", {}, new Set(["Button"])).element.props.children).toEqual([1, 2]);
  });

  it("never exports settable DOM escape hatches in a candidate", () => {
    const candidate = candidateFromExample("button", { name: "Unsafe HTML", code: '<Button dangerouslySetInnerHTML={{ __html: "content" }} />' }, "Button", {}, new Set(["Button"]));
    expect(candidate.unsupported).toMatch(/not settable/);
    expect(candidate.element.props).not.toHaveProperty("dangerouslySetInnerHTML");
  });

  it("rejects nonfinite numbers and prototype escapes before JSON serialization", () => {
    for (const code of ['<Button count={1e999} />', '<Button count={-1e999} />', '<Button __proto__={{ id: "unsafe" }} />']) {
      const candidate = candidateFromExample("button", { name: "Invalid JSON", code }, "Button", {}, new Set(["Button"]));
      expect(candidate.unsupported, code).toBeTruthy();
      expect(JSON.parse(JSON.stringify(candidate.element)).props).toEqual({});
    }
  });
});

describe("buildManifest", () => {
  it("uses literal previews for copyable controllers and retains effectful callbacks as unsupported", () => {
    const entry: RegistryComponent = {
      component: "BoundValue", slug: "bound-value", category: "actions", status: "beta", description: "Static preview.", whenToUse: ["A preview."], whenNotToUse: ["App logic."], keyboard: [], tokens: [], related: [], subcomponents: [], controls: {}, hasPlayground: false, source: "scripts/manifest/__fixtures__/preview.examples.tsx", props: [], examples: [{ name: "Static preview", code: 'const state = useState("Literal");\n<BoundValue label={state} onPress={save} />' }, { name: "App callback", code: '<BoundValue label="Effect" onPress={save} />' }],
    };
    const manifest = buildManifest([entry], new Map([["BoundValue", { props: [], manifestProps: { schema: { type: "object", properties: { label: { type: "string" } }, required: ["label"], additionalProperties: false }, unsupported: [], slots: [], events: [] } }]]), "0.1.0");
    expect(manifest.components[0]?.candidates).toEqual([{ id: "bound-value/static-preview", description: "Static preview", element: { type: "BoundValue", props: { label: "Literal" } } }]);
    expect(manifest.components[0]?.readinessReasons).toContain("Example requires local variables, functions or state.");
    expect(manifest.components[0]?.readinessReasons).toContain("Prop onPress is not settable; use component events/actions.");
  });

  it("rejects preview callbacks with executable parameter defaults", () => {
    const entry: RegistryComponent = {
      component: "BoundValue", slug: "bound-value", category: "actions", status: "beta", description: "Static preview.", whenToUse: [], whenNotToUse: [], keyboard: [], tokens: [], related: [], subcomponents: [], controls: {}, hasPlayground: false, source: "scripts/manifest/__fixtures__/preview.examples.tsx", props: [], examples: ["Callback default", "Binding default"].map((name) => ({ name, code: '<BoundValue label="Default" onPress={save} />' })),
    };
    const manifest = buildManifest([entry], new Map([["BoundValue", { props: [], manifestProps: { schema: { type: "object", properties: { label: { type: "string" } }, required: ["label"], additionalProperties: false }, unsupported: [], slots: [], events: [] } }]]), "0.1.0");
    expect(manifest.components[0]?.readiness).toBe("documented");
    expect(manifest.components[0]?.candidates[0]?.unsupported).toContain("onPress");
  });

  it("rejects cross-page trees containing a type-only export", () => {
    const model: RegistryComponent = { component: "Model", slug: "model", category: "forms", status: "beta", description: "A data model.", whenToUse: [], whenNotToUse: [], keyboard: [], tokens: [], related: [], subcomponents: [], controls: {}, hasPlayground: false, source: "missing.examples.tsx", props: [], isTypeOnly: true, examples: [{ name: "Nested", code: "<Model><Target /></Model>" }] };
    const target = { ...model, component: "Target", slug: "target", isTypeOnly: false, examples: [{ name: "Bound", code: "<Target onPress={save} />" }] };
    const types = new Map(["Model", "Target"].map((name) => [name, { props: [], manifestProps: { schema: { type: "object" as const, properties: { children: { "x-kit": "node" as const } }, additionalProperties: false }, unsupported: [], slots: [], events: [] } }]));
    expect(buildManifest([model, target], types, "0.1.0").components.every((entry) => entry.readiness === "documented")).toBe(true);
  });
  it("adds every documented export, including subcomponents, and uses the editor subpath", async () => {
    const files = await docs();
    const registry = JSON.parse(files["registry.json"]!);
    const manifest: KitManifest = JSON.parse(files["manifest.json"]!);
    for (const entry of registry.components) {
      for (const name of [entry.component, ...entry.subcomponents.filter((name: string) => /^[A-Z]/.test(name))]) expect(manifest.components.some((component) => component.name === name), name).toBe(true);
    }
    expect(manifest.schemaVersion).toBe(1);
    expect(getComponent("Editor", manifest)?.import).toBe("@revido/kit/editor");
    expect(getComponent("Button", manifest)?.props.properties?.disabled).toEqual({ type: "boolean" });
    expect(getComponent("Button", manifest)?.aria).toBe(true);
    expect(getComponent("Button", manifest)?.props.properties).not.toHaveProperty("aria-label");
    expect(getComponent("Button", manifest)?.props["x-kit-aria"]).toBe(true);
    expect(Object.keys(getComponent("Button", manifest)!.props.properties!).length).toBeLessThanOrEqual(19);
    expect(Buffer.byteLength(files["manifest.json"]!)).toBeLessThan(MANIFEST_BYTE_BUDGET);
    expect(getComponent("Button", manifest)?.candidates.some((entry) => entry.id === "button/variants#primary" && !entry.unsupported)).toBe(true);
    expect(getComponent("Button", manifest)?.candidates.every((entry) => !entry.unsupported)).toBe(true);
    // Literal order follows the source (cva variants: the config's key order), never the checker's type-id order.
    expect(getComponent("Button", manifest)?.props.properties?.variant).toEqual({ anyOf: [{ type: "string", enum: ["primary", "secondary", "outline", "primary-outline", "ghost", "quiet", "danger", "link"] }, { type: "null" }], default: "primary", description: expect.stringContaining("Action priority") });
    expect(getComponent("Button", manifest)?.props.properties?.shape).toEqual({
      anyOf: [{ type: "string", enum: ["button", "pill", "control"] }, { type: "null" }],
      default: "button",
      description: expect.stringContaining("radius.button"),
    });
    const leading = getComponent("Option", manifest)?.props.properties?.leading;
    expect(leading?.oneOf?.map((entry) => entry.properties?.kind?.const)).toEqual(["icon", "status", "avatar", "color", "flag", "priority"]);
    const catalogs = renderCatalogs(manifest);
    expect(catalogs.jsonRender.components.Button!.props).toEqual(getComponent("Button", manifest)?.props);
    expect(catalogs.jsonRender.components.Button!.slots).toContain("default");
    expect(catalogs.jsonRender.candidates.length).toBeGreaterThan(0);
    expect(files["catalog/json-render.json"]).toBe(`${JSON.stringify(catalogs.jsonRender, null, 2)}\n`);
    expect(files["catalog/a2ui.json"]).toBe(`${JSON.stringify(catalogs.a2ui, null, 2)}\n`);
    expect(files["docs/button.md"]).toContain("## Agent readiness");
    expect(files["llms.txt"]).toContain("@revido/kit/manifest");
    expect(files["manifest.ts"]).toContain("KitManifest");
    expect(catalogs.a2ui.components.Button).toEqual(expect.objectContaining({ type: "object", properties: expect.objectContaining({ variant: expect.any(Object) }) }));
  }, 120_000);

  it("gives the ten checkpoint samples actionable source guidance", async () => {
    const manifest: KitManifest = JSON.parse((await docs())["manifest.json"]!);
    for (const [name, hints] of [
      ["Button", ["onPress", "href", "loading"]],
      ["Select", ["items", "selectedKey", "onSelectionChange"]],
      ["PropertySelect", ["options", "value", "onChange"]],
      ["RecordDrawer", ["isOpen", "onOpenChange", "recordType", "title"]],
      ["Editor", ["value", "onChange", "@revido/kit/editor"]],
      ["DataTable", ["data", "columns", "createDataTableColumnHelper"]],
      ["Callout", ["tone", "description", "actions"]],
      ["KanbanBoard", ["KanbanColumn", "Page bleed fill"]],
      ["SplitButton", ["label", "onPress", "onAction", "MenuItem"]],
      ["Tabs", ["TabList", "TabPanel", "defaultSelectedKey"]],
    ] as const) {
      const component = getComponent(name, manifest);
      expect(component, name).toBeDefined();
      const guidance = [component!.description, ...component!.whenToUse, ...component!.whenNotToUse].join(" ");
      for (const hint of hints) expect(guidance, `${name}: ${hint}`).toContain(hint);
    }
  }, 120_000);

  it("offers literal anatomy candidates where the public contract needs no runtime object", async () => {
    const manifest: KitManifest = JSON.parse((await docs())["manifest.json"]!);
    const names = ["AlertDialog", "AvatarGroup", "BarChart", "CardAction", "CheckboxGroup", "ColorPicker", "ComboBox", "Command", "CommandDialog", "CommandEmpty", "CommandGroup", "CommandInput", "CommandItem", "CommandList", "CommandLoading", "CommandSeparator", "DialogBody", "DialogClose", "DialogDescription", "DialogFooter", "DialogHeader", "DialogTitle", "Disclosure", "DisplayOptions", "EditableTitle", "FieldDescription", "FieldLabel", "FilterBar", "FilterButton", "FilterChips", "HoldToConfirmButton", "KanbanBoard", "KanbanCard", "KanbanCardFooter", "KanbanCardHeader", "KanbanCardTag", "KanbanCardTags", "KanbanCardTitle", "KanbanColumn", "KanbanEmptyState", "Label", "ListView", "ListRow", "Menu", "MenuItem", "MenuSection", "MenuSeparator", "MenuTrigger", "SubmenuTrigger", "Page", "PageBar", "PageContent", "PageHeader", "PageInset", "PageProvider", "PageSummary", "Peek", "PeekBody", "PeekClose", "PeekDescription", "PeekFooter", "PeekHeader", "PeekTitle", "Popover", "PopoverTrigger", "PropertyField", "PropertyGrid", "PropertyNumber", "PropertySelect", "PropertyToggle", "PropertyValue", "RadioGroupItem", "RecordCommentStream", "RecordDecisionBar", "RecordDrawer", "RecordFooter", "RecordPropertyBarEnd", "RecordSection", "ResizableGroup", "ResizableHandle", "ResizablePanel", "SegmentedControl", "Select", "SelectItem", "SelectSection", "Sidebar", "SidebarContent", "SidebarFooter", "SidebarGroup", "SidebarHeader", "SidebarItem", "SidebarProvider", "SidebarSection", "SidebarToggle", "SidebarTrigger", "SortMenu", "SplitButton", "Toaster", "Toolbar", "ToolbarSeparator", "Tooltip", "TopProgressBar", "ViewToolbar", "WorkItemKanbanCard"];
    expect(names.filter((name) => !getComponent(name, manifest)?.candidates.some((candidate) => !candidate.unsupported))).toEqual([]);
    for (const name of names) if (getComponent(name, manifest)?.readiness === "agent-actionable") expect(getComponent(name, manifest)?.actions.length, name).toBeGreaterThan(0);
    expect(["Checklist", "ChecklistProgress", "Timeline", "TimelineItem"].filter((name) => getComponent(name, manifest)?.readiness !== "composable")).toEqual([]);
  }, 120_000);

  it("does not pretend an unextractable required prop is composable", () => {
    const entry: RegistryComponent = {
      component: "BoundValue", slug: "bound-value", category: "forms", status: "beta", description: "App value.", whenToUse: ["App data."], whenNotToUse: ["Static text."], keyboard: [], tokens: [], related: [], subcomponents: [], controls: {}, hasPlayground: false, source: "src/components/bound-value/bound-value.examples.tsx", props: [], examples: [{ name: "Empty", code: "<BoundValue />" }],
    };
    const manifest = buildManifest([entry], new Map([["BoundValue", { props: [], manifestProps: {
      schema: { type: "object", properties: { value: { "x-kit-unsupported": "Generic requires an app binding." } }, required: ["value"], additionalProperties: false }, unsupported: [{ prop: "value", reason: "Generic requires an app binding." }], slots: [], events: [],
    } }]]), "0.1.0");
    expect(manifest.components[0]?.readiness).toBe("documented");
    expect(manifest.components[0]?.candidates[0]?.unsupported).toContain("app binding");
  });

  it("checks accessibility attributes against their declared schemas", () => {
    const entry: RegistryComponent = {
      component: "LabelledControl", slug: "labelled-control", category: "forms", status: "beta", description: "Labelled control.", whenToUse: ["A control."], whenNotToUse: ["Text."], keyboard: [], tokens: [], related: [], subcomponents: [], controls: {}, hasPlayground: false, source: "src/components/control/control.examples.tsx", props: [], examples: [{ name: "Invalid label", code: '<LabelledControl aria-label={2} />' }],
    };
    const manifest = buildManifest([entry], new Map([["LabelledControl", { props: [], manifestProps: {
      schema: { type: "object", properties: { "aria-label": { type: "string" } }, additionalProperties: false }, unsupported: [], slots: [], events: [],
    } }]]), "0.1.0");
    expect(manifest.components[0]?.readiness).toBe("documented");
    expect(manifest.components[0]?.candidates[0]?.unsupported).toContain("schema");
  });

  it("validates populated maps against their additional-property value schema", () => {
    const entry: RegistryComponent = {
      component: "MappedValue", slug: "mapped-value", category: "forms", status: "beta", description: "Named values.", whenToUse: ["Named values."], whenNotToUse: ["Text."], keyboard: [], tokens: [], related: [], subcomponents: [], controls: {}, hasPlayground: false, source: "mapped-value.examples.tsx", props: [], examples: [{ name: "Valid map", code: '<MappedValue value={{ status: { values: ["open"] } }} />' }, { name: "Invalid map", code: '<MappedValue value={{ status: { values: [2] } }} />' }],
    };
    const manifest = buildManifest([entry], new Map([["MappedValue", { props: [], manifestProps: { schema: { type: "object", properties: { value: { type: "object", properties: {}, additionalProperties: { type: "object", properties: { values: { type: "array", items: { type: "string" } } }, required: ["values"], additionalProperties: false } } }, required: ["value"], additionalProperties: false }, unsupported: [], slots: [], events: [] } }]]), "0.1.0");
    expect(manifest.components[0]?.readiness).toBe("composable");
    expect(manifest.components[0]?.candidates.map((candidate) => candidate.id)).toEqual(["mapped-value/valid-map"]);
    expect(manifest.components[0]?.readinessReasons).toContain("Element props require an app binding or do not satisfy the exported props schema.");
  });

  it("rejects prototype-inherited required fields that disappear during JSON export", () => {
    const entry: RegistryComponent = {
      component: "MappedRecord", slug: "mapped-record", category: "forms", status: "beta", description: "A record.", whenToUse: ["A record."], whenNotToUse: ["Text."], keyboard: [], tokens: [], related: [], subcomponents: [], controls: {}, hasPlayground: false, source: "mapped-record.examples.tsx", props: [], examples: [{ name: "Unsafe record", code: '<MappedRecord value={{ __proto__: { id: "record" } }} />' }],
    };
    const manifest = buildManifest([entry], new Map([["MappedRecord", { props: [], manifestProps: { schema: { type: "object", properties: { value: { type: "object", properties: { id: { type: "string" } }, required: ["id"], additionalProperties: false } }, required: ["value"], additionalProperties: false }, unsupported: [], slots: [], events: [] } }]]), "0.1.0");
    expect(manifest.components[0]?.readiness).toBe("documented");
    expect(manifest.components[0]?.candidates[0]?.unsupported).toBeTruthy();
  });
});

describe("extendManifest", () => {
  it("extends without mutating the base and rejects duplicate names or slugs", async () => {
    const files = await docs();
    const base: KitManifest = JSON.parse(files["manifest.json"]!);
    const app = { ...base.components[0]!, name: "AppCard", slug: "app-card" };
    const extended = extendManifest(base, [app]);
    expect(getComponent("APP-CARD", extended)).toEqual(app);
    expect(getComponent("missing", extended)).toBeUndefined();
    expect(base.components.some((entry) => entry.name === "AppCard")).toBe(false);
    expect(() => extendManifest(base, [base.components[0]!])).toThrow(/duplicate/i);
    const small = toRuntimeManifest(base);
    expect(extendManifest(small, [app]).components.at(-1)).toBe(app);
    expect(() => extendManifest(small, [base.components[0]!])).toThrow(/duplicate/i);
    expect(extendManifest(toAgentManifest(base), [{ name: "AppCard", actions: [] }]).components.at(-1)!.name).toBe("AppCard");
    expect(() => extendManifest(base, [{ ...app, slug: base.components[0]!.slug }])).toThrow(/duplicate/i);
  }, 120_000);
});

describe("manifest agent actions", () => {
  const entry: RegistryComponent = {
    component: "DataTable", slug: "data-table", category: "data-display", status: "stable", description: "Literal table.", whenToUse: ["Rows."], whenNotToUse: ["Cards."], keyboard: ["Arrow keys move between cells."], tokens: [], related: [], subcomponents: [], controls: {}, hasPlayground: false, source: "missing.examples.tsx", props: [], examples: [{ name: "Rows", description: "A table of people; use it when rendering a small data set.", code: '<DataTable aria-label="Rows" data={[{ id: "a", name: "Ada" }]} columns={[{ accessorKey: "name", header: "Name" }]} />' }],
  };
  const declaration = { component: "DataTable", actions: { "dataTable.filter": { args: { type: "object" as const, properties: { query: { type: "string" as const } }, required: ["query"], additionalProperties: false }, kind: "view" as const, risk: "low" as const, reversible: true, describe: "Filter visible rows." } } };
  it("publishes declared schemas and marks the component agent-actionable", () => {
    const manifest = buildManifest([entry], new Map(), "0.1.0", [declaration]);
    expect(manifest.components[0]?.actions).toEqual([{ name: "dataTable.filter", ...declaration.actions["dataTable.filter"] }]);
    expect(manifest.components[0]?.readiness).toBe("agent-actionable");
    expect(renderCatalogs(manifest).jsonRender.actions).toHaveProperty("dataTable.filter");
    expect(renderCatalogs(manifest).a2ui.functions).toEqual(expect.arrayContaining([expect.objectContaining({ name: "dataTable.filter" })]));
  });

  it("rejects declarations with missing schemas, unknown components or duplicate names", () => {
    expect(() => buildManifest([entry], new Map(), "0.1.0", [{ component: "DataTable", actions: { "dataTable.filter": { ...declaration.actions["dataTable.filter"], args: undefined } } } as never])).toThrow(/schema/i);
    expect(() => buildManifest([entry], new Map(), "0.1.0", [{ ...declaration, component: "Missing" }])).toThrow(/component/i);
    expect(() => buildManifest([entry], new Map(), "0.1.0", [declaration, declaration])).toThrow(/duplicate/i);
  });
});

describe("checkpoint literal contracts", () => {
  it("offers safe names, rows and recursive RichDoc data without app bindings", async () => {
    const manifest: KitManifest = JSON.parse((await docs())["manifest.json"]!);
    for (const name of ["Icon", "IconTile", "EmptyState", "DataTable", "Editor", "EditorComposer", "EditorReadOnly"]) {
      expect(getComponent(name, manifest)?.candidates.some((candidate) => !candidate.unsupported), name).toBe(true);
    }
    expect(getComponent("Icon", manifest)?.props.properties?.name?.enum).toContain("inbox");
    expect(getComponent("EmptyState", manifest)?.props.properties?.icon?.enum).toContain("folder-open");
    expect(getComponent("DataTable", manifest)?.props.properties?.columns?.items?.properties?.accessorKey).toEqual({ type: "string", minLength: 1 });
    const value = getComponent("Editor", manifest)?.props.properties?.value;
    expect(value?.["x-kit-codec"]).toBe("richDoc");
    expect(getComponent("Editor", manifest)?.props.definitions).toBeDefined();
    expect(JSON.stringify(value)).not.toContain("x-kit-unsupported");
    expect(getComponent("Editor", manifest)?.unsupported.some((prop) => prop.prop === "value")).toBe(false);
  }, 120_000);
});
