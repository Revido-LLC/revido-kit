import { describe, expect, it } from "vitest";
import { ariaValueMatches, blockedPropReason } from "./prop-policy";

describe("ariaValueMatches", () => {
  it("accepts standard string, boolean, mixed-state and numeric values", () => {
    for (const [name, value] of [["aria-label", "Save"], ["aria-pressed", "mixed"], ["aria-hidden", true], ["aria-level", 2], ["aria-current", "page"], ["aria-haspopup", "menu"]]) expect(ariaValueMatches(name as string, value)).toBe(true);
  });

  it("rejects incorrect types, unknown attributes and invalid state values", () => {
    for (const [name, value] of [["aria-label", 2], ["aria-label", null], ["aria-hidden", "maybe"], ["aria-level", "2"], ["aria-level", Infinity], ["aria-unknown", "text"], ["aria-current", "bogus"], ["aria-haspopup", "bogus"], ["aria-invalid", "bogus"], ["aria-pressed", { toString: () => "mixed" }]]) expect(ariaValueMatches(name as string, value), `${name}`).toBe(false);
  });

  it("enforces standard ARIA enumerations while accepting their valid values", () => {
    for (const [name, value] of [["aria-autocomplete", "list"], ["aria-live", "polite"], ["aria-orientation", "horizontal"], ["aria-sort", "ascending"], ["aria-relevant", "additions text"], ["aria-dropeffect", "copy"]]) {
      expect(ariaValueMatches(name!, value), name).toBe(true);
      expect(ariaValueMatches(name!, "bogus"), name).toBe(false);
    }
  });
});

describe("blockedPropReason", () => {
  it("blocks handlers and DOM escape hatches while accepting Kit data props", () => {
    for (const name of ["onPress", "onClick", "onclick", "dangerouslySetInnerHTML", "ref", "key", "nonce", "is", "suppressHydrationWarning", "suppressContentEditableWarning"]) expect(blockedPropReason(name), name).toBeTruthy();
    for (const name of ["variant", "children", "aria-label", "value"]) expect(blockedPropReason(name), name).toBeUndefined();
  });
});
