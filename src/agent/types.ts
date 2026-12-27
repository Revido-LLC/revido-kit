import type { ManifestAction, ManifestComponent } from "../manifest/types";
import type { AgentActionDeclaration } from "./definitions";

/** Portable command envelope. Applications authorize and persist its effects. */
export interface AgentCommand {
  id: string;
  idempotencyKey: string;
  target: { record: { type: string; id: string }; field?: string } | { view: string; instance?: string };
  action: string;
  args: unknown;
  actor: { kind: "agent" | "user"; id: string; name: string };
  baseVersion?: number;
  kitVersion?: string;
  schemaVersion?: number;
}

/** Explicit outcome; proposals have not persisted any application data. */
export interface AgentResult {
  status: "applied" | "proposed" | "rejected" | "failed";
  reason?: string;
  version?: number;
  proposalId?: string;
}

export type AgentDecision = "apply" | "propose" | "requireApproval" | "deny";
/** Project-level trust settings. Destructive actions always retain the approval floor. */
export interface AgentPolicy {
  actions?: Record<string, AgentDecision>;
  defaults?: Partial<Record<"data" | "view", AgentDecision>>;
}

export interface AgentValidationError { path: string; code: string; message: string; expected?: string }
/** `component` has the fields of the manifest it was checked against. */
export type AgentValidation<Component = ManifestComponent> = { ok: true; command: AgentCommand; action: ManifestAction; component: Component } | { ok: false; errors: AgentValidationError[]; version?: number };

/** Handler context is local delivery state, never an authorization grant. */
export interface AgentActionContext { command: AgentCommand; decision: AgentDecision; signal: AbortSignal }
export type AgentActionHandler<Args = unknown> = (args: Args, context: AgentActionContext) => AgentResult | void | Promise<AgentResult | void>;

type RequiredKeys<Schema> = Schema extends { required: readonly (infer Key)[] } ? Key : never;
/** The value a schema literal accepts, for the keywords action arguments use. Anything else, a widened schema included, is `unknown`. */
type SchemaValue<Schema> =
  Schema extends { const: infer Value } ? Value
  : Schema extends { enum: readonly (infer Value)[] } ? Value
  : Schema extends { anyOf: readonly (infer Branch)[] } | { oneOf: readonly (infer Branch)[] } ? SchemaValue<Branch>
  : Schema extends { type: "string" } ? string
  : Schema extends { type: "number" | "integer" } ? number
  : Schema extends { type: "boolean" } ? boolean
  : Schema extends { type: "null" } ? null
  : Schema extends { type: "array"; items: infer Item } ? SchemaValue<Item>[]
  : Schema extends { type: "object"; properties: infer Properties } ?
    & { [Key in keyof Properties as Key extends RequiredKeys<Schema> ? Key : never]: SchemaValue<Properties[Key]> }
    & { [Key in keyof Properties as Key extends RequiredKeys<Schema> ? never : Key]?: SchemaValue<Properties[Key]> }
  : unknown;

/** The arguments of one declared action, read from its schema. */
export type AgentActionArgs<Declaration extends AgentActionDeclaration, Name extends keyof Declaration["actions"]> = SchemaValue<Declaration["actions"][Name]["args"]>;
/** Handlers for the actions a declaration names. An adapter may leave out what its instance does not support. */
export type AgentActionHandlers<Declaration extends AgentActionDeclaration> = { [Name in keyof Declaration["actions"]]?: AgentActionHandler<AgentActionArgs<Declaration, Name>> };

export interface AgentTargetHandlers<Actions = Record<string, AgentActionHandler>> {
  target?: AgentCommand["target"];
  version?: number | (() => number);
  actions: Actions;
}
