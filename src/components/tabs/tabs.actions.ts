import { defineAgentActions } from "../../agent/definitions";

export const tabsActions = defineAgentActions("Tabs", {
  "tabs.select": {
    args: { type: "object", properties: { key: { anyOf: [{ type: "string" }, { type: "number" }] } }, required: ["key"], additionalProperties: false },
    kind: "view", risk: "low", reversible: true,
    describe: "Select an enabled tab by its key in this mounted tab group. This changes the local view only.",
  },
});
