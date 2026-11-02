import { defineAgentActions } from "../../agent/definitions";

export const recordDrawerActions = defineAgentActions("RecordDrawer", {
  "recordDrawer.open": {
    args: { type: "object", properties: {}, additionalProperties: false },
    kind: "view", risk: "low", reversible: true,
    describe: "Open the mounted record drawer. Opening a record is local navigation and does not save data.",
  },
  "recordDrawer.navigate": {
    args: { type: "object", properties: { direction: { type: "string", enum: ["previous", "next"] } }, required: ["direction"], additionalProperties: false },
    kind: "view", risk: "low", reversible: true,
    describe: "Navigate to the previous or next record in the mounted drawer. Its pending edit guard must finish before navigation.",
  },
  "recordDrawer.close": {
    args: { type: "object", properties: {}, additionalProperties: false },
    kind: "view", risk: "low", reversible: true,
    describe: "Close the mounted record drawer after its pending edit guard finishes. Unsaved drafts remain if leaving is blocked.",
  },
});
