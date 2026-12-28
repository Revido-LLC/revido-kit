import { describe, expectTypeOf, it } from "vitest";
import { dataTableActions } from "../components/data-table/data-table.actions";
import { disclosureActions } from "../components/disclosure/disclosure.actions";
import { propertySelectActions } from "../components/property/property-select.actions";
import { recordDrawerActions } from "../components/record-drawer/record-drawer.actions";
import { stepDotsActions } from "../components/step-dots/step-dots.actions";
import { tabsActions } from "../components/tabs/tabs.actions";
import type { KitManifest, ManifestComponent } from "../manifest/types";
import type { useAgentTarget } from "./bridge";
import { defineAgentActions, type AgentActionDeclaration } from "./definitions";
import type { AgentActionArgs, AgentActionHandler } from "./types";
import { validateCommand } from "./validate-command";

/** Never called: `pnpm typecheck` checks these calls, and an unused `@ts-expect-error` fails it. */
const typed = (target: typeof useAgentTarget, loose: Record<string, AgentActionHandler>, manifest: KitManifest) => {
  target(tabsActions, "tabs", { actions: { "tabs.select": ({ key }) => { expectTypeOf(key).toEqualTypeOf<string | number>(); } } });
  target(recordDrawerActions, "drawer", { version: 1, target: { view: "drawer" }, actions: { "recordDrawer.close": () => ({ status: "applied" }) } });

  // @ts-expect-error a misspelt action name
  target(tabsActions, "tabs", { actions: { "tabs.selct": () => undefined } });
  // @ts-expect-error an argument the action does not declare
  target(tabsActions, "tabs", { actions: { "tabs.select": ({ id }) => id } });
  // @ts-expect-error an argument of another type than declared
  target(stepDotsActions, "steps", { actions: { "stepDots.goTo": ({ step }: { step: string }) => { step.trim(); } } });

  // What apps already write keeps compiling: a component name, loose handlers, declarations of their own.
  target("Tabs", "tabs", { actions: { "anything.goes": (args) => { expectTypeOf(args).toBeUnknown(); } } });
  target("Tabs", "tabs", { actions: loose });
  target(tabsActions, "tabs", { actions: loose });
  target(tabsActions, "tabs", { actions: { "tabs.select": (args: unknown) => { void args; } } });
  const widened: AgentActionDeclaration = tabsActions;
  target(widened, "tabs", { actions: { "app.action": (args) => { expectTypeOf(args).toBeUnknown(); } } });
  const own = defineAgentActions("Widget", { "widget.set": { kind: "data", risk: "low", reversible: true, describe: "Set it.", args: { type: "object", properties: { mode: { const: "fast" }, note: { $ref: "#/definitions/note" } }, required: ["mode"], additionalProperties: false } } });
  target(own, "widget", { actions: { "widget.set": ({ mode, note }) => { expectTypeOf(mode).toEqualTypeOf<"fast">(); expectTypeOf(note).toBeUnknown(); } } });

  const checked = validateCommand(manifest, {});
  if (checked.ok) expectTypeOf(checked.component).toEqualTypeOf<ManifestComponent>();
};

describe("agent target types", () => {
  it("reads action arguments from the declaration", () => {
    expectTypeOf(typed).toBeFunction();
    expectTypeOf<AgentActionArgs<typeof propertySelectActions, "propertySelect.set">["value"]>().toEqualTypeOf<string | null | string[]>();
    expectTypeOf<AgentActionArgs<typeof dataTableActions, "dataTable.sort">["direction"]>().toEqualTypeOf<"asc" | "desc">();
    expectTypeOf<AgentActionArgs<typeof disclosureActions, "disclosure.toggle">["expanded"]>().toEqualTypeOf<boolean | undefined>();
  });
});
