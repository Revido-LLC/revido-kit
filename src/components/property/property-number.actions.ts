import { defineAgentActions } from "../../agent/definitions";

export const propertyNumberActions = defineAgentActions("PropertyNumber", {
  "propertyNumber.set": {
    args: { type: "object", properties: { value: { anyOf: [{ type: "number" }, { type: "null" }] } }, required: ["value"], additionalProperties: false },
    kind: "data", risk: "medium", reversible: true,
    describe: "Set the record's numeric property or clear it with null. The mounted control checks its bounds; the application saves the value.",
  },
});
