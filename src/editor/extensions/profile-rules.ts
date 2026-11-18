import { InputRule, PasteRule, type AnyExtension } from "@tiptap/core";
import { profileRuleNames, resolveEditorProfile } from "../profiles";
import type { EditorProps } from "../types";

/** Gate each rule at invocation so changing a policy preserves the engine, selection and undo history. */
export function withProfileRules(extension: AnyExtension, getProps: () => EditorProps): AnyExtension {
  const enabled = (kind: "input" | "paste") => {
    const props = getProps();
    const profile = resolveEditorProfile(props.profile);
    const rules = kind === "input" ? props.inputRules ?? profile.inputRules ?? true : profile.pasteRules ?? props.inputRules ?? profile.inputRules ?? true;
    return rules && profileRuleNames(profile).includes(extension.name);
  };
  return extension.extend({
    addInputRules() {
      return (this.parent?.() ?? []).map((rule) => new InputRule({ ...rule, handler: (context) => enabled("input") ? rule.handler(context) : null }));
    },
    addPasteRules() {
      return (this.parent?.() ?? []).map((rule) => new PasteRule({ ...rule, handler: (context) => enabled("paste") ? rule.handler(context) : null }));
    },
  });
}
