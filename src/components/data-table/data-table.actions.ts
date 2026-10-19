import { defineAgentActions } from "../../agent/definitions";

/** Optional view commands; they only change the local presentation, never row data. */
export const dataTableActions = defineAgentActions("DataTable", {
  "dataTable.filter": {
    kind: "view", risk: "low", reversible: true,
    describe: "Filter visible rows by case-insensitive text; an empty query clears the filter.",
    args: { type: "object", properties: { query: { type: "string", maxLength: 1000 } }, required: ["query"], additionalProperties: false },
  },
  "dataTable.sort": {
    kind: "view", risk: "low", reversible: true,
    describe: "Sort visible rows by an available sortable column ID.",
    args: { type: "object", properties: { column: { type: "string", minLength: 1 }, direction: { type: "string", enum: ["asc", "desc"] } }, required: ["column", "direction"], additionalProperties: false },
  },
  "dataTable.select": {
    kind: "view", risk: "low", reversible: true,
    describe: "Select available row IDs; an empty list clears selection. Selection must be enabled.",
    args: { type: "object", properties: { ids: { type: "array", items: { type: "string", minLength: 1 }, maxItems: 10000 } }, required: ["ids"], additionalProperties: false },
  },
});
