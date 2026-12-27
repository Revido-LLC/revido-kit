import type { AgentManifest, JSONSchema7 } from "../manifest/types";
import type { AgentCommand, AgentValidation } from "./types";
import { jsonSafetyErrors, validateSchema } from "./validate-schema";

const text: JSONSchema7 = { type: "string", minLength: 1 } as JSONSchema7;
const recordTarget: JSONSchema7 = { type: "object", properties: { record: { type: "object", properties: { type: text, id: text }, required: ["type", "id"], additionalProperties: false }, field: text }, required: ["record"], additionalProperties: false };
const viewTarget: JSONSchema7 = { type: "object", properties: { view: text, instance: text }, required: ["view"], additionalProperties: false };

/** Full command schema also used by the optional WebMCP adapter. */
export const agentCommandSchema: JSONSchema7 = {
  type: "object", properties: {
    id: text, idempotencyKey: text, target: { oneOf: [recordTarget, viewTarget] }, action: text,
    args: {}, actor: { type: "object", properties: { kind: { enum: ["agent", "user"] }, id: text, name: text }, required: ["kind", "id", "name"], additionalProperties: false },
    baseVersion: { type: "integer", minimum: 0 } as JSONSchema7, kitVersion: text, schemaVersion: { type: "integer" },
  }, required: ["id", "idempotencyKey", "target", "action", "args", "actor"], additionalProperties: false,
};

/** Validate shape only. Apps supply current versions, authorize and persist separately. */
export function validateCommand<M extends AgentManifest>(manifest: M, input: unknown, currentVersion?: number): AgentValidation<M["components"][number]> {
  const unsafe = jsonSafetyErrors(input);
  if (unsafe.length) return { ok: false, errors: unsafe };
  const envelopeErrors = validateSchema(agentCommandSchema, input, "command");
  if (envelopeErrors.length) return { ok: false, errors: envelopeErrors };
  const command = input as AgentCommand;
  if (command.kitVersion !== undefined && command.kitVersion !== manifest.kitVersion) return { ok: false, errors: [{ path: "kitVersion", code: "kit_version", message: `Command targets Kit ${command.kitVersion}; this manifest is Kit ${manifest.kitVersion}.` }] };
  if (command.schemaVersion !== undefined && command.schemaVersion !== manifest.schemaVersion) return { ok: false, errors: [{ path: "schemaVersion", code: "schema_version", message: `Command requires schema ${command.schemaVersion}; this manifest uses ${manifest.schemaVersion}.` }] };
  const matches = manifest.components.flatMap((component: M["components"][number]) => component.actions.filter((action) => action.name === command.action).map((action) => ({ component, action })));
  if (matches.length !== 1) return { ok: false, errors: [{ path: "action", code: "unknown_action", message: `${matches.length ? "Ambiguous" : "Unknown"} action ${command.action}. Read kit.describe_component for declared actions.` }] };
  const { component, action } = matches[0]!;
  const targetErrors = validateSchema(action.kind === "data" ? recordTarget : viewTarget, command.target, "target");
  if (targetErrors.length) return { ok: false, errors: targetErrors };
  const argsErrors = validateSchema(action.args, command.args);
  if (argsErrors.length) return { ok: false, errors: argsErrors };
  if (currentVersion !== undefined && command.baseVersion !== undefined && command.baseVersion !== currentVersion) return { ok: false, errors: [{ path: "baseVersion", code: "stale", message: `Stale baseVersion ${command.baseVersion}; current version is ${currentVersion}.` }], version: currentVersion };
  return { ok: true, command, component, action };
}
