import { defineAgentActions } from "../../agent/definitions";

export const disclosureActions = defineAgentActions("Disclosure", {
  "disclosure.toggle": {
    args: { type: "object", properties: { expanded: { type: "boolean" } }, additionalProperties: false },
    kind: "view", risk: "low", reversible: true,
    describe: "Expand or collapse this record section. Supply expanded for an explicit state, or omit it to toggle the current state.",
  },
});
