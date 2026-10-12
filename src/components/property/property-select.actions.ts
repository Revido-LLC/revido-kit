import { defineAgentActions } from "../../agent/definitions";

export const propertySelectActions = defineAgentActions("PropertySelect", {
  "propertySelect.set": {
    args: { type: "object", properties: { value: { anyOf: [{ type: "string" }, { type: "null" }, { type: "array", items: { type: "string" } }] } }, required: ["value"], additionalProperties: false },
    kind: "data", risk: "medium", reversible: true,
    describe: "Set the record property to an available option id, null, or option ids for multiple selection. The application validates availability and saves the value.",
  },
});
