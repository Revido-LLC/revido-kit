// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { resolve } from "node:path";
import ts from "typescript";
import { extractComponentTypes } from "../../../scripts/build-docs";
import type { ControlValues } from "../../lib/examples";
import { examples, meta } from "./property.examples";
import { examples as fieldExamples, meta as fieldMeta } from "./property-field.examples";
import { examples as toggleExamples, meta as toggleMeta } from "./property-toggle.examples";
import { examples as valueExamples, meta as valueMeta } from "./property-value.examples";
import { examples as numberExamples, meta as numberMeta } from "./property-number.examples";
import { examples as gridExamples, meta as gridMeta } from "./property-grid.examples";

afterEach(cleanup);
const open = (button: HTMLElement) => {
  fireEvent.keyDown(button, { key: "Enter" });
  fireEvent.keyUp(button, { key: "Enter" });
};
const defaults = () => Object.fromEntries(Object.entries(meta.controls!).map(([key, control]) => [key, control.default])) as ControlValues<NonNullable<typeof meta.controls>>;

describe("PropertySelect examples", () => {
  it("documents both selection modes and their controlled value shapes", () => {
    const props = extractComponentTypes(["PropertySelect"]).get("PropertySelect")!.props;
    expect(props.find((prop) => prop.name === "selectionMode")!.type).toContain('"multiple"');
    expect(props.find((prop) => prop.name === "value")!.type).toContain("string[]");
    expect(props.find((prop) => prop.name === "value")!.type).toContain("null");
    expect(props.find((prop) => prop.name === "onChange")!.type).toContain("string[]");
    expect(props.find((prop) => prop.name === "searchable")!.type).toContain("boolean");
    expect(props.find((prop) => prop.name === "options")!.type).toContain("OptionSection");
    expect(props.find((prop) => prop.name === "presentation")!.type).toContain('"icon"');
    expect(props.find((prop) => prop.name === "size")!.type).toContain('"xs"');
  }, 60000);
  it("typechecks every copyable example and both selection modes of every playground kind", () => {
    const snippets = [...examples, ...fieldExamples, ...toggleExamples, ...valueExamples, ...numberExamples, ...gridExamples].map((example) => example.code);
    snippets.push(...meta.controls!.kind.options.flatMap((kind) => ["single", "multiple"].map((selectionMode) => meta.playgroundCode!({ ...defaults(), kind, selectionMode, searchable: true }))));
    snippets.push(`import { PropertySelect } from "@revido-llc/kit";
// @ts-expect-error Multiple selection requires an array value.
const invalidValue = <PropertySelect label="Labels" selectionMode="multiple" value="design" options={[]} onChange={() => {}} />;
// @ts-expect-error Multiple selection requires an array callback.
const invalidCallback = <PropertySelect label="Labels" selectionMode="multiple" value={[]} options={[]} onChange={(id: string | null) => {}} />;
// @ts-expect-error Single selection requires an id or null.
const invalidSingle = <PropertySelect label="Status" value={[]} options={[]} onChange={() => {}} />;`);
    const virtual = new Map(snippets.map((code, index) => [resolve(`src/components/property/snippet-${index}.tsx`), code]));
    // Resolve the package to its real property exports without loading unrelated editor modules.
    const entry = resolve("src/components/property/snippet-entry.ts");
    virtual.set(entry, 'export { PropertySelect, type PropertyOption } from "./property-select"; export { PropertyGrid, PropertyField } from "./property-field"; export { PropertyNumber } from "./property-number"; export { PropertyToggle } from "./property-toggle"; export { PropertyValue } from "./property-value"; export { RecordSection } from "../record-drawer/record-section"; export { Icon } from "../icon/icon"; export { Input } from "../input/input"; export { personOption, type OptionSection } from "../option/option";');
    const config = ts.readConfigFile(resolve("tsconfig.json"), ts.sys.readFile);
    const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, process.cwd());
    const options = { ...parsed.options, paths: { ...parsed.options.paths, "@revido-llc/kit": [entry] } };
    const host = ts.createCompilerHost(options);
    const originalExists = host.fileExists;
    host.fileExists = (file) => virtual.has(file) || originalExists(file);
    const originalSource = host.getSourceFile;
    host.getSourceFile = (file, languageVersion, onError, shouldCreateNewSourceFile) => virtual.has(file)
      ? ts.createSourceFile(file, virtual.get(file)!, languageVersion, true, ts.ScriptKind.TSX)
      : originalSource(file, languageVersion, onError, shouldCreateNewSourceFile);
    const program = ts.createProgram([...virtual.keys()], options, host);
    const failures = [...virtual.keys()].flatMap((file) => {
      const source = program.getSourceFile(file)!;
      return [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)];
    });
    expect(failures.map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"))).toEqual([]);
  }, 60000);
  it("covers the property kinds and grouped people with full controlled snippets", () => {
    expect(examples.map((example) => example.name)).toEqual([
      "Status icons", "Priority icons", "Assignee avatars and Unassigned", "Labels with colour swatches",
      "Custom icons and tones", "Project and company avatars", "Due date with plain text values",
      "Empty property and placeholder", "Disabled with reason", "Searchable people", "Rail field layout", "Record property bar", "Literal anatomy", "Grouped people with roles", "Compact icon controls",
    ]);
    for (const example of examples) {
      expect(example.code).toContain('from "@revido-llc/kit"');
      expect(example.code).toContain("useState");
      expect(example.code).toContain("options={");
      expect(example.code).toContain("onChange={");
      expect(example.code).not.toContain("<PropertySelect />");
      const { container, unmount } = render(example.render());
      expect(container.querySelector('[data-slot="property-select"]')).toBeInTheDocument();
      unmount();
    }
  });

  it("shows all status categories and priority levels in closed chips", () => {
    const { container, unmount } = render(examples.find((example) => example.name === "Status icons")!.render());
    expect(Array.from(container.querySelectorAll('[data-slot="status-icon"]'), (icon) => icon.getAttribute("data-category"))).toEqual(["backlog", "todo", "in-progress", "in-review", "done", "cancelled", "blocked"]);
    unmount();
    render(examples.find((example) => example.name === "Priority icons")!.render());
    expect(Array.from(document.querySelectorAll('[data-slot="priority-icon"]'), (icon) => icon.getAttribute("data-level"))).toEqual(["none", "low", "medium", "high", "urgent"]);
  });

  it("offers real kind, icon, empty, selection, layout, search and disabled controls with matching snippets", () => {
    expect(Object.keys(meta.controls!)).toEqual(["kind", "layout", "selectionMode", "empty", "allowNone", "noneLabel", "showPropertyIcon", "searchable", "optionCount", "disabled", "disabledReason"]);
    const code = meta.playgroundCode!({ ...defaults(), kind: "Custom icon", layout: "field", disabled: true, disabledReason: "Locked by owner" });
    expect(code).toContain('kind: "icon"');
    expect(code).toContain('tone: "danger"');
    expect(code).toContain('layout="field"');
    expect(code).toContain('disabledReason="Locked by owner"');
    for (const kind of meta.controls!.kind.options) {
      const values = { ...defaults(), kind };
      const { container, unmount } = render(meta.playground!(values, () => {}));
      expect(container.querySelector('[data-slot="property-select"]')).toBeInTheDocument();
      expect(meta.playgroundCode!(values)).toContain("const options:");
      unmount();
    }
  });

  it("crosses the seven-option search threshold and filters twenty avatar choices", () => {
    render(meta.playground!({ ...defaults(), kind: "Assignee", searchable: true, optionCount: 20 }, () => {}));
    open(screen.getByRole("button", { name: /Assignee:/ }));
    expect(screen.getAllByRole("option")).toHaveLength(20);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Teammate 20" } });
    const result = screen.getByRole("option", { name: "Teammate 20" });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(result.querySelector('[data-slot="avatar"]')).toBeInTheDocument();
    fireEvent.click(result);
    expect(screen.getByRole("button", { name: "Assignee: Teammate 20" }).querySelector('[data-slot="avatar"]')).toBeInTheDocument();
  });

  it("keeps the record bar's labels editable as multiple values", () => {
    render(examples.find((example) => example.name === "Record property bar")!.render());
    const chip = screen.getByRole("button", { name: /Labels:/ });
    expect(chip).toHaveTextContent("+2");
    open(chip);
    fireEvent.click(screen.getByRole("option", { name: "Design" }));
    expect(chip).toHaveTextContent("+1");
  });
  it("makes a two-person grouped picker searchable by project role", () => {
    render(examples.find((example) => example.name === "Grouped people with roles")!.render());
    open(screen.getByRole("button", { name: "Assignee: Ana Costa" }));
    expect(screen.getByRole("searchbox")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "In this project" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Other people" })).toBeInTheDocument();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "qa" } });
    expect(screen.getByRole("option", { name: "Ana Costa" })).toHaveAccessibleDescription("QA");
    expect(screen.getByRole("option", { name: "Ana Costa" })).toContainElement(screen.getByText("QA", { selector: '[data-slot="badge"]' }));
    expect(screen.queryByRole("option", { name: "Sam Lee" })).toBeNull();
  });
  it("shows icon-only status, priority and assignee controls with values in their accessible names", () => {
    const example = examples.find((item) => item.name === "Compact icon controls")!;
    const { container } = render(example.render());
    expect(container.querySelectorAll('[data-slot="property-select"][data-presentation="icon"]')).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Status: In progress" })).toHaveClass("size-control-height-sm");
    expect(screen.getByRole("button", { name: "Priority: High" }).querySelector('[data-slot="option-label"]')).toBeNull();
    expect(screen.getByRole("button", { name: "Assignee: Ana Costa" }).querySelector('[data-slot="avatar"]')).toHaveClass("size-(--size-step-5)");
    expect(example.code).toContain('presentation="icon" size="xs"');
  });
});

describe("Property family examples", () => {
  it.each([
    ["PropertyField", fieldMeta, fieldExamples], ["PropertyToggle", toggleMeta, toggleExamples],
    ["PropertyValue", valueMeta, valueExamples], ["PropertyNumber", numberMeta, numberExamples],
    ["PropertyGrid", gridMeta, gridExamples],
  ] as const)("gives %s a full playground snippet and renderable examples", (_name, metadata, familyExamples) => {
    expect(metadata.playgroundCode).toBeTypeOf("function");
    for (const example of familyExamples) {
      expect(example.code).toContain('from "@revido-llc/kit"');
      expect(example.code).toContain("export default function");
      const { container, unmount } = render(example.render());
      expect(container).not.toBeEmptyDOMElement();
      unmount();
    }
  });
});

describe("PropertySelect preview", () => {
  it("renders one compact sample inside the overview card", () => {
    expect(meta.preview).toBeTypeOf("function");
    const { container } = render(<div className="w-(--size-step-80) p-4">{meta.preview!()}</div>);
    expect(screen.getByRole("button", { name: "Status: In progress" })).toBeInTheDocument();
    expect(container.querySelectorAll('[data-slot="property-select"]')).toHaveLength(1);
    expect(container.querySelector("table, [role=table], .flex-wrap, .overflow-x-auto, .overflow-x-scroll")).not.toBeInTheDocument();
  });
});

describe("PropertySelect variant matrices", () => {
  it.each([
    ["Status icons", "PropertySelect Status values", 7],
    ["Priority icons", "PropertySelect Priority values", 5],
    ["Custom icons and tones", "PropertySelect Type values", 4],
    ["Project and company avatars", "PropertySelect Client values", 2],
    ["Assignee avatars and Unassigned", "PropertySelect Assignee states", 2],
    ["Due date with plain text values", "PropertySelect Due date states", 2],
  ] as const)("labels each choice in %s without a wrapping comparison", (name, label, count) => {
    const { container } = render(examples.find((example) => example.name === name)!.render());
    const matrix = screen.getByRole("table", { name: label });
    expect(within(matrix).getAllByRole("rowheader")).toHaveLength(count);
    expect(within(matrix).getAllByRole("cell")).toHaveLength(count);
    expect(matrix.querySelectorAll('[data-slot="property-select"]')).toHaveLength(count);
    expect(container.querySelector(".flex-wrap")).toBeNull();
  });
});
