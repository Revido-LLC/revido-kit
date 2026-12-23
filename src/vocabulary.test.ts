import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import registry from "./generated/registry.json" with { type: "json" };

/**
 * One name per idea. Agents copy whichever spelling they meet first, so the
 * Kit never keeps a deprecated alias next to the canonical name (Button
 * `default` = `primary`, `destructive` = `danger`, Badge shadcn variants…).
 */
const SOURCES = ["components", "map"];

function componentSources(): Array<{ file: string; source: string }> {
  return SOURCES.flatMap((dir) => readdirSync(join(__dirname, dir), { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".tsx") && !/\.(test|examples|demo)\.tsx$/.test(file))
    .map((file) => ({ file: `${dir}/${file}`, source: readFileSync(join(__dirname, dir, file), "utf8") })));
}

/**
 * Boolean state props follow React Aria: `isDisabled`, `isPending`, `isExpanded`. These components shipped the plain
 * spelling first and renaming them would break every consumer. The list may only shrink.
 */
const PLAIN_STATE_PROPS: Record<string, string[]> = {
  disabled: ["Checkbox", "EditableTitle", "ModelPicker", "Radio", "RadioCardGroup", "RadioGroup", "RadioGroupItem", "Slider", "Switch"],
  loading: ["Button", "CommandTrigger", "ContextMeter", "DataGrid", "DataTable", "DialogClose", "HoldToConfirmButton", "KanbanCardMenuButton", "ListRowButton", "ModelPicker", "PeekClose", "RecordChip", "RecordPreview", "ReviewSummaryButton", "SheetClose"],
  pending: ["Button", "CommandTrigger", "DialogClose", "HoldToConfirmButton", "KanbanCardMenuButton", "ListRowButton", "PeekClose", "ReviewSummaryButton", "SheetClose"],
  expanded: ["Peek", "RecordDrawer", "SidebarSection"],
  readOnly: ["Editor", "EditorComposer"],
  required: ["Checkbox", "Label", "RadioCardGroup", "RadioGroup"],
  selected: ["ChatBubble", "ListRowButton", "ReviewRow"],
};

describe("Kit vocabulary", () => {
  it("keeps no deprecated aliases in component APIs", () => {
    const offenders = componentSources()
      .filter(({ source }) => source.includes("@deprecated"))
      .map(({ file }) => file);
    expect(offenders, "Remove the alias and migrate its callers instead of deprecating").toEqual([]);
  });

  it('says "danger", never "destructive", for the red intent', () => {
    const offenders = componentSources()
      .filter(({ source }) => /["']destructive["']/.test(source))
      .map(({ file }) => file);
    expect(offenders).toEqual([]);
  });

  it("names boolean state props isDisabled, isPending, isExpanded… in every new component", () => {
    for (const [name, allowed] of Object.entries<readonly string[]>({ invalid: [], open: [], ...PLAIN_STATE_PROPS })) {
      const actual = registry.components.filter(({ props }) => props.some((prop) => prop.source === "kit" && prop.name === name)).map(({ component }) => component).sort();
      expect(actual.filter((component) => !allowed.includes(component)), `Use "is${name[0]!.toUpperCase()}${name.slice(1)}"`).toEqual([]);
      expect(allowed.filter((component) => !actual.includes(component)), `Remove from PLAIN_STATE_PROPS.${name}`).toEqual([]);
    }
  });
});
