import { describe, expect, it } from "vitest";
import { propertySelectActions } from "../components/property/property-select.actions";
import { propertyNumberActions } from "../components/property/property-number.actions";
import { recordDrawerActions } from "../components/record-drawer/record-drawer.actions";
import { commentsActions } from "../components/record-drawer/record-comments-layout.actions";
import { tabsActions } from "../components/tabs/tabs.actions";
import { disclosureActions } from "../components/disclosure/disclosure.actions";

describe("component action declarations", () => {
  it("declares one qualified name for each operation with strict argument schemas", () => {
    const declarations = [propertySelectActions, propertyNumberActions, recordDrawerActions, commentsActions, tabsActions, disclosureActions];
    const actions = declarations.flatMap((entry) => Object.entries(entry.actions));
    expect(actions.map(([name]) => name)).toEqual(["propertySelect.set", "propertyNumber.set", "recordDrawer.open", "recordDrawer.navigate", "recordDrawer.close", "comments.add", "tabs.select", "disclosure.toggle"]);
    for (const [, action] of actions) {
      expect(action.args.type).toBe("object");
      expect(action.args.additionalProperties).toBe(false);
      expect(action.describe.length).toBeGreaterThan(10);
    }
  });

  it("distinguishes data changes from local navigation", () => {
    expect(propertySelectActions.actions["propertySelect.set"]).toMatchObject({ kind: "data", risk: "medium", reversible: true });
    expect(propertyNumberActions.actions["propertyNumber.set"]).toMatchObject({ kind: "data", risk: "medium", reversible: true });
    expect(commentsActions.actions["comments.add"]).toMatchObject({ kind: "data", risk: "medium", reversible: false });
    for (const declaration of [recordDrawerActions, tabsActions, disclosureActions]) {
      for (const action of Object.values(declaration.actions)) expect(action).toMatchObject({ kind: "view", risk: "low", reversible: true });
    }
  });
});
