import { defineAgentActions } from "../../agent/definitions";

export const commentsActions = defineAgentActions("RecordCommentStream", {
  "comments.add": {
    args: { type: "object", properties: { body: { type: "string" } }, required: ["body"], additionalProperties: false },
    kind: "data", risk: "medium", reversible: false,
    describe: "Add a plain-text comment to this record activity stream. The application authorizes its audience and persists the comment.",
  },
});
