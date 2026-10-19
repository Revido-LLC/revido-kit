import { defineAgentActions } from "../agent/definitions";
import type { JSONSchema7 } from "../manifest/types";
import { richDocSchema } from "./codec/schema";

const string: JSONSchema7 = { type: "string", minLength: 1 };
const strict = (properties: Record<string, JSONSchema7>, required: string[]): JSONSchema7 => ({ type: "object", properties, required, additionalProperties: false });
const content: JSONSchema7 = { oneOf: [
  strict({ markdown: { type: "string", "x-kit-codec": "markdown" } }, ["markdown"]),
  strict({ json: richDocSchema }, ["json"]),
] };
const anchor: JSONSchema7 = { oneOf: [
  strict({ type: { const: "end" } }, ["type"]),
  strict({ type: { const: "selection" } }, ["type"]),
  strict({ type: { const: "block" }, blockId: string, quote: string, placement: { enum: ["before", "after"] } }, ["type", "blockId"]),
] };
/** Shape only: the app authorizes and persists; the editor validates both payload formats. */
export const editorActions = defineAgentActions("Editor", {
  "editor.insert": { args: strict({ at: anchor, content, stream: strict({ id: string, complete: { type: "boolean" } }, ["id"]) }, ["at", "content"]), kind: "data", risk: "medium", reversible: true, describe: "Insert Markdown or canonical JSON at a block ID (optional quote), selection or end. Stream IDs collect Markdown chunks until complete; typing collisions become proposals." },
  "editor.replaceRange": { args: strict({ blockId: string, quote: string, content }, ["blockId", "quote", "content"]), kind: "data", risk: "high", reversible: true, describe: "Replace the quoted text in an identified block. Missing anchors append a proposal; typing collisions preserve human text." },
  "editor.appendSection": { args: strict({ content }, ["content"]), kind: "data", risk: "medium", reversible: true, describe: "Append a section from Markdown or canonical JSON at the document end." },
  "editor.commentOnRange": { args: strict({ blockId: string, quote: string, comment: string }, ["blockId", "quote", "comment"]), kind: "data", risk: "low", reversible: true, describe: "Send an anchored comment to the application's comment callback after policy or human review." },
});
