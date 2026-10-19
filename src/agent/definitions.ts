import type { JSONSchema7, ManifestAction } from "../manifest/types";

export type AgentActionDefinition = Omit<ManifestAction, "name">;
export interface AgentActionDeclaration { component: string; actions: Record<string, AgentActionDefinition> }

/** Declare portable component actions without registering handlers or performing IO. */
export function defineAgentActions<const T extends Record<string, AgentActionDefinition>>(component: string, actions: T): { component: string; actions: T } {
  if (!component.trim()) throw new Error("An agent action needs a component name.");
  for (const [name, action] of Object.entries(actions)) {
    const schema = action.args as JSONSchema7 | undefined;
    if (!schema || typeof schema !== "object" || !(schema.type || schema.$ref || schema.anyOf?.length || schema.oneOf?.length || schema.enum?.length || Object.hasOwn(schema, "const"))) throw new Error(`${component}.${name}: action args need a constrained JSON schema.`);
    if (!["data", "view"].includes(action.kind) || !["low", "medium", "high", "destructive"].includes(action.risk) || typeof action.reversible !== "boolean" || !action.describe?.trim()) throw new Error(`${component}.${name}: incomplete action declaration.`);
  }
  return { component, actions };
}
